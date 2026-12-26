import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Pencil, Trash2, Pin, Star } from 'lucide-react';
import api from '../../services/api';
import DataTable from '../../components/admin/DataTable';
import AdminToolbar from '../../components/admin/AdminToolbar';
import { Modal, ConfirmDialog } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Feedback';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { NEWS_CATEGORIES, NEWS_STATUS } from '../../utils/constants';
import { formatDate } from '../../utils/format';
import { useAuth } from '../../context/AuthContext';
import { PERMISSIONS } from '../../utils/permissions';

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

  const [linkInput, setLinkInput] = useState('');
  const [fetching, setFetching] = useState(false);
  const requestRef = useRef(null);
  useEffect(() => () => requestRef.current?.abort(), []);
  const navigate = useNavigate();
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

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => navigate('/admin/news/new/edit');
  const openEdit = (row) => navigate('/admin/news/' + row._id + '/edit');

  const closeModal = () => {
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
      const { data } = await api.post(
        '/news/link-preview',
        { url: linkInput.trim() },
        { signal: request.signal },
      );
      if (request.signal.aborted) return;
      navigate('/admin/news/new/edit', { state: { source: data.data } });
    } catch (err) {
      if (!request.signal.aborted)
        toast.error(err.response?.data?.message || 'Không thể lấy thông tin từ liên kết.');
    } finally {
      if (requestRef.current === request) {
        requestRef.current = null;
        setFetching(false);
      }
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
        onSearchChange={(v) => {
          setPage(1);
          setSearch(v);
        }}
        placeholder="Tìm theo tiêu đề..."
        onAdd={canManage ? openCreate : undefined}
        addLabel="Đăng tin mới"
        filters={
          <select
            className="select w-full sm:w-52"
            value={category}
            onChange={(e) => {
              setPage(1);
              setCategory(e.target.value);
            }}
          >
            <option value="">Tất cả chuyên mục</option>
            {Object.entries(NEWS_CATEGORIES).map(([key, v]) => (
              <option key={key} value={key}>
                {v.label}
              </option>
            ))}
          </select>
        }
      >
        {canManage && (
          <button
            className="btn-outline"
            onClick={() => {
              setLinkInput('');
              setModalOpen(true);
            }}
          >
            Thêm tin từ liên kết
          </button>
        )}
      </AdminToolbar>

      <DataTable
        loading={loading}
        rows={rows}
        columns={[
          {
            key: 'title',
            header: 'Tiêu đề',
            render: (r) => (
              <div className="flex max-w-md items-start gap-1.5">
                <div>
                  <p className="font-medium text-ink-800">{r.title}</p>
                  <p className="mt-0.5 text-xs text-ink-400">
                    {NEWS_CATEGORIES[r.category]?.label}
                  </p>
                </div>
                {r.isPinned && <Pin className="mt-1 h-3.5 w-3.5 shrink-0 text-brass-500" />}
                {r.isFeatured && <Star className="mt-1 h-3.5 w-3.5 shrink-0 text-union-500" />}
              </div>
            ),
          },
          {
            key: 'status',
            header: 'Trạng thái',
            render: (r) => (
              <span className={`badge ${NEWS_STATUS[r.status].color}`}>
                {NEWS_STATUS[r.status].label}
              </span>
            ),
          },
          { key: 'displayOrder', header: 'Thứ tự', render: (r) => r.displayOrder ?? '—' },
          { key: 'views', header: 'Lượt xem' },
          { key: 'createdAt', header: 'Ngày tạo', render: (r) => formatDate(r.createdAt) },
        ]}
        actions={
          canManage
            ? (row) => (
                <>
                  <button onClick={() => openEdit(row)} className="btn-ghost !p-2" title="Sửa">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(row)}
                    className="btn-ghost !p-2 text-union-600 hover:bg-union-50"
                    title="Xoá"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </>
              )
            : undefined
        }
      />

      <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / 10))} onChange={setPage} />

      <Modal open={modalOpen} onClose={closeModal} title="Thêm tin từ liên kết">
        <form onSubmit={getLinkInfo} className="space-y-4">
          <label className="label">
            Liên kết bài viết
            <input
              className="input mt-1"
              type="url"
              required
              autoFocus
              placeholder="https://…"
              value={linkInput}
              disabled={fetching}
              onChange={(e) => setLinkInput(e.target.value)}
            />
          </label>
          <button className="btn-primary" disabled={fetching}>
            {fetching ? 'Đang lấy thông tin…' : 'Lấy thông tin'}
          </button>
        </form>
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
