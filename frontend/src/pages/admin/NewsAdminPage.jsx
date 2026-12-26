import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Pencil, Trash2, Pin, Star } from 'lucide-react';
import api from '../../services/api';
import DataTable from '../../components/admin/DataTable';
import AdminToolbar from '../../components/admin/AdminToolbar';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Feedback';
import RichTextEditor from '../../components/admin/RichTextEditor';
import ImagePickerField from '../../components/admin/ImagePickerField';
import NewsImageSettings from '../../components/admin/NewsImageSettings';
import { defaultLayout } from '../../components/public/NewsThumbnail';
import NewsArticleBody from '../../components/public/NewsArticleBody';
import { parseFacebookPost } from '../../components/public/FacebookPost';
import { useToast } from '../../context/ToastContext';
import { NEWS_CATEGORIES, NEWS_STATUS } from '../../utils/constants';
import { formatDate } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { PERMISSIONS } from '../../utils/permissions';

const EMPTY_FORM = {
  title: '', summary: '', content: '', category: 'tin_tuc', status: 'draft', isPinned: false, isFeatured: false,
  sourceName: '', sourceUrl: '', sourcePublishedAt: '',
  displayOrder: '', thumbnailLayout: defaultLayout,
};

export default function NewsAdminPage() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.NEWS_MANAGE);
  const toast = useToast();

  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [linkStep, setLinkStep] = useState('');
  const [linkInput, setLinkInput] = useState('');
  const [fetching, setFetching] = useState(false);
  const requestRef = useRef(null);
  useEffect(() => () => requestRef.current?.abort(), []);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [thumbFile, setThumbFile] = useState(null);
  const [localPreview, setLocalPreview] = useState('');
  useEffect(() => {
    if (!(thumbFile instanceof File)) return;
    const url = URL.createObjectURL(thumbFile);
    setLocalPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [thumbFile]);
  const previewSrc = thumbFile instanceof File ? localPreview : thumbFile?.preview;
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/news', { params: { page, limit: 10, search, category } });
      setRows(data.data);
      setTotal(data.pagination.total);
    } finally {
      setLoading(false);
    }
  }, [page, search, category]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setLinkStep('');
    setEditingId(null);
    setForm(EMPTY_FORM);
    setThumbFile(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    requestRef.current?.abort();
    requestRef.current = null;
    setFetching(false);
    setModalOpen(false);
  };

  const getLinkInfo = async (e) => {
    e.preventDefault();
    if (requestRef.current) return;
    const request = new AbortController();
    requestRef.current = request;
    setFetching(true);
    try {
      const { data } = await api.post('/news/link-preview', { url: linkInput.trim() }, { signal: request.signal });
      if (request.signal.aborted) return;
      const { thumbnail, ...metadata } = data.data;
      setForm({ ...EMPTY_FORM, ...metadata });
      setThumbFile({ preview: thumbnail });
      setLinkStep('review');
    } catch (err) {
      if (!request.signal.aborted) toast.error(err.response?.data?.message || 'Không thể lấy thông tin từ liên kết.');
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setFetching(false);
      }
    }
  };

  const openEdit = async (row) => {
    const { data } = await api.get(`/news/${row._id}`);
    const item = data.data;
    setLinkStep(item.sourceUrl ? 'review' : '');
    setEditingId(item._id);
    setForm({
      thumbnailLayout: item.thumbnailLayout || defaultLayout,
      title: item.title, summary: item.summary || '', content: item.content, category: item.category,
      status: item.status, isPinned: item.isPinned, isFeatured: item.isFeatured,
      sourceName: item.sourceName || '', sourceUrl: item.sourceUrl || '',
      facebookEmbed: item.facebookEmbed || '',
      displayOrder: item.displayOrder ?? '',
      sourcePublishedAt: item.sourcePublishedAt?.slice(0, 10) || '',
    });
    setThumbFile({ preview: item.thumbnail });
    setModalOpen(true);
  };

  const uploadThumbIfNeeded = async () => {
    if (thumbFile instanceof File) {
      const formData = new FormData();
      formData.append('image', thumbFile);
      const { data } = await api.post('/uploads/image', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      return data.data.url;
    }
    return thumbFile?.preview || '';
  };

  const submit = async (e) => {
    e.preventDefault();
    const status = e.nativeEvent.submitter?.value || form.status;
    if (form.facebookEmbed?.trim() && !parseFacebookPost(form.facebookEmbed)) {
      toast.error('Vui lòng dán mã iframe của bài viết Facebook.');
      return;
    }
    setSaving(true);
    try {
      const thumbnail = await uploadThumbIfNeeded();
      const payload = {
        ...form,
        status,
        thumbnail,
        sourcePublishedAt: form.sourcePublishedAt || null,
        displayOrder: form.displayOrder === '' ? null : Number(form.displayOrder),
      };
      if (editingId) {
        await api.put(`/news/${editingId}`, payload);
        toast.success('Cập nhật tin thành công.');
      } else {
        await api.post('/news', payload);
        toast.success('Tạo tin thành công.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/news/${deleteTarget._id}`);
      toast.success('Đã xoá tin.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xoá thất bại.');
    }
  };

  return (
    <div>
      <AdminToolbar
        search={search}
        onSearchChange={(v) => { setPage(1); setSearch(v); }}
        placeholder="Tìm theo tiêu đề..."
        onAdd={canManage ? openCreate : undefined}
        addLabel="Đăng tin mới"
        filters={
          <select className="select w-full sm:w-52" value={category} onChange={(e) => { setPage(1); setCategory(e.target.value); }}>
            <option value="">Tất cả chuyên mục</option>
            {Object.entries(NEWS_CATEGORIES).map(([key, v]) => <option key={key} value={key}>{v.label}</option>)}
          </select>
        }
      >
        {canManage && (
          <button className="btn-outline" onClick={() => { openCreate(); setLinkInput(''); setLinkStep('url'); }}>
            Thêm tin từ liên kết
          </button>
        )}
      </AdminToolbar>

      <DataTable
        loading={loading}
        rows={rows}
        columns={[
          {
            key: 'title', header: 'Tiêu đề', render: (r) => (
              <div className="flex items-start gap-1.5 max-w-md">
                <div>
                  <p className="font-medium text-ink-800">{r.title}</p>
                  <p className="mt-0.5 text-xs text-ink-400">{NEWS_CATEGORIES[r.category]?.label}</p>
                </div>
                {r.isPinned && <Pin className="mt-1 h-3.5 w-3.5 shrink-0 text-brass-500" />}
                {r.isFeatured && <Star className="mt-1 h-3.5 w-3.5 shrink-0 text-union-500" />}
              </div>
            ),
          },
          { key: 'status', header: 'Trạng thái', render: (r) => <span className={`badge ${NEWS_STATUS[r.status].color}`}>{NEWS_STATUS[r.status].label}</span> },
          { key: 'displayOrder', header: 'Thứ tự', render: (r) => r.displayOrder ?? '—' },
          { key: 'views', header: 'Lượt xem' },
          { key: 'createdAt', header: 'Ngày tạo', render: (r) => formatDate(r.createdAt) },
        ]}
        actions={canManage ? (row) => (
          <>
            <button onClick={() => openEdit(row)} className="btn-ghost !p-2" title="Sửa"><Pencil className="h-4 w-4" /></button>
            <button onClick={() => setDeleteTarget(row)} className="btn-ghost !p-2 text-union-600 hover:bg-union-50" title="Xoá"><Trash2 className="h-4 w-4" /></button>
          </>
        ) : undefined}
      />

      <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / 10))} onChange={setPage} />

      <Modal open={modalOpen} onClose={closeModal} title={editingId ? 'Chỉnh sửa tin' : linkStep ? 'Thêm tin từ liên kết' : 'Đăng tin mới'} width="max-w-3xl">
        {linkStep === 'url' ? (
          <form onSubmit={getLinkInfo} className="space-y-4">
            <label className="label">Liên kết bài viết
              <input className="input mt-1" type="url" required autoFocus placeholder="https://…" value={linkInput}
                disabled={fetching} onChange={e => setLinkInput(e.target.value)} />
            </label>
            <button className="btn-primary" disabled={fetching}>{fetching ? 'Đang lấy thông tin…' : 'Lấy thông tin'}</button>
          </form>
        ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Tiêu đề</label>
            <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Chuyên mục</label>
              <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {Object.entries(NEWS_CATEGORIES).map(([key, v]) => <option key={key} value={key}>{v.label}</option>)}
              </select>
            </div>
            {!linkStep && <div>
              <label className="label">Trạng thái</label>
              <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="draft">Bản nháp</option>
                <option value="published">Đăng ngay</option>
              </select>
            </div>}
          </div>
          <label className="label">
            Thứ tự hiển thị
            <input
              className="input mt-1"
              type="number"
              min={1}
              max={Number.MAX_SAFE_INTEGER}
              step={1}
              value={form.displayOrder}
              onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
              aria-describedby="news-display-order-help"
            />
            <span id="news-display-order-help" className="mt-1 block text-xs font-normal text-ink-500">
              Số lớn hơn hiển thị trước trong danh sách tin. Có thể để trống để sắp theo ngày đăng.
            </span>
          </label>
          <div>
            <label className="label">Tóm tắt</label>
            <textarea className="textarea !min-h-[70px]" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} maxLength={500} />
          </div>
          <ImagePickerField
            label="Ảnh đại diện"
            currentUrl={thumbFile?.preview}
            file={thumbFile instanceof File ? thumbFile : null}
            onChange={(f) => {
              setThumbFile(f);
              setForm(prev => ({ ...prev, thumbnailLayout: defaultLayout }));
            }}
          />
          {previewSrc && (
            <NewsImageSettings src={previewSrc} layout={form.thumbnailLayout}
              onChange={thumbnailLayout => setForm(prev => ({ ...prev, thumbnailLayout }))} />
          )}
          {linkStep === 'review' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="label">Tên nguồn
                <input className="input mt-1" value={form.sourceName} onChange={e => setForm({ ...form, sourceName: e.target.value })} />
              </label>
              <label className="label">Ngày đăng gốc
                <input className="input mt-1" type="date" value={form.sourcePublishedAt} onChange={e => setForm({ ...form, sourcePublishedAt: e.target.value })} />
              </label>
              <label className="label sm:col-span-2">Liên kết gốc
                <input className="input mt-1" type="url" pattern="https?://.+" required value={form.sourceUrl} onChange={e => setForm({ ...form, sourceUrl: e.target.value })} />
              </label>
            </div>
          )}
          <div>
            <label className="label">Nội dung</label>
            <RichTextEditor resizeImages value={form.content} onChange={(v) => setForm({ ...form, content: v })} placeholder="Soạn nội dung tin..." />
          </div>
          <label className="label">Mã nhúng bài viết Facebook
            <textarea className="input mt-1" rows={3} maxLength={8192} placeholder="Dán mã iframe của bài viết Facebook" value={form.facebookEmbed || ''} onChange={e => setForm({ ...form, facebookEmbed: e.target.value })} />
          </label>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm text-ink-600">
              <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} />
              Ghim ở trang chủ (thông báo mới)
            </label>
            <label className="flex items-center gap-2 text-sm text-ink-600">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
              Tin nổi bật
            </label>
          </div>
          <details className="rounded-lg border border-line p-4">
            <summary className="cursor-pointer font-semibold">Xem trước bài viết</summary>
            <h2 className="mt-4 font-display text-2xl font-bold">{form.title}</h2>
            <NewsArticleBody item={{ ...form, thumbnail: previewSrc }} />
          </details>
          <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
            <button type="button" className="btn-outline" onClick={closeModal}>Huỷ</button>
            {linkStep === 'review' ? <>
              <button disabled={saving} value="draft" className="btn-outline">Lưu nháp</button>
              <button disabled={saving} value="published" className="btn-primary">Đăng tin</button>
            </> : <button disabled={saving} className="btn-primary">{saving ? 'Đang lưu...' : 'Lưu tin'}</button>}
          </div>
        </form>)}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Xoá tin tức"
        description={`Bạn có chắc muốn xoá tin "${deleteTarget?.title}"? Hành động này không thể hoàn tác.`}
        confirmLabel="Xoá tin"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
