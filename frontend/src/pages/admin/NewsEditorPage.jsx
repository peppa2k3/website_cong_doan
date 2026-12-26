import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Monitor, Smartphone, PanelRight, PenLine, Check } from 'lucide-react';
import api from '../../services/api';
import NewsArticleBody from '../../components/public/NewsArticleBody';
import NewsImageSettings from '../../components/admin/NewsImageSettings';
import ImagePickerField from '../../components/admin/ImagePickerField';
import { defaultLayout } from '../../components/public/NewsThumbnail';
import { parseFacebookPost } from '../../components/public/FacebookPost';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { NEWS_CATEGORIES } from '../../utils/constants';
import { LoadingSpinner } from '../../components/common/Feedback';

const RichTextEditor = React.lazy(() => import('../../components/admin/RichTextEditor'));

function fields(item = {}) {
  return {
    title: item.title || '',
    summary: item.summary || '',
    content: item.content || '',
    thumbnail: item.thumbnail || '',
    thumbnailLayout: item.thumbnailLayout || defaultLayout,
    category: item.category || 'tin_tuc',
    isPinned: !!item.isPinned,
    isFeatured: !!item.isFeatured,
    displayOrder: item.displayOrder ?? '',
    sourceName: item.sourceName || '',
    sourcePublishedAt: item.sourcePublishedAt?.slice(0, 10) || '',
    sourceUrl: item.sourceUrl || '',
    facebookEmbed: item.facebookEmbed || '',
  };
}
export default function NewsEditorPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (id === 'new') return;
    const c = new AbortController();
    api
      .get('/news/' + id, { signal: c.signal })
      .then(({ data }) => setItem(data.data))
      .catch(() => {
        if (!c.signal.aborted) setError(true);
      });
    return () => c.abort();
  }, [id]);
  if (error)
    return (
      <button className="btn-outline m-6" onClick={() => navigate('/admin/news')}>
        Không tải được bài. Về danh sách
      </button>
    );
  if (id !== 'new' && item?._id !== id) return <LoadingSpinner />;
  return <Composer key={id} id={id} item={id === 'new' ? state?.source || {} : item} />;
}

function Composer({ id, item }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const key =
    'news-v2:' + user._id + ':' + id + (item.sourceUrl && id === 'new' ? ':' + item.sourceUrl : '');
  const [form, setForm] = useState(() => fields(item));
  const [dirty, setDirty] = useState(false);
  const [mode, setMode] = useState('write');
  const [sidebar, setSidebar] = useState(true);
  const [saving, setSaving] = useState(false);
  const [coverBusy, setCoverBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [backup, setBackup] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(key));
    } catch {
      return null;
    }
  });
  const [savedAt, setSavedAt] = useState('');
  const [version, setVersion] = useState(0);
  const busy = saving || coverBusy || uploading;
  const published = item.status === 'published';
  const update = (patch) => {
    setDirty(true);
    setForm((prev) => ({ ...prev, ...patch }));
  };
  const clearBackup = () => {
    try {
      sessionStorage.removeItem(key);
    } catch {
      /* unavailable */
    }
  };
  const timer = useRef(null);
  useEffect(() => {
    if (!dirty || backup) return;
    const write = () => {
      try {
        sessionStorage.setItem(key, JSON.stringify({ form, at: Date.now(), base: item.updatedAt }));
        setSavedAt('Đã lưu tạm trong tab · ' + new Date().toLocaleTimeString('vi-VN'));
      } catch {
        setSavedAt('Không lưu được bản tạm. Hãy lưu lên máy chủ.');
      }
    };
    timer.current = setTimeout(write, 500);
    const warn = (e) => {
      write();
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    window.addEventListener('popstate', write);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener('beforeunload', warn);
      window.removeEventListener('popstate', write);
    };
  }, [form, dirty, backup, key, item.updatedAt]);
  useEffect(() => {
    const shortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!published) save('draft');
        else toast.success('Bản tạm lưu trong tab. Chọn Cập nhật để thay đổi bài công khai.');
      }
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  });
  const back = () => {
    if (busy) return;
    if (dirty && !window.confirm('Bỏ các thay đổi chưa lưu và quay lại danh sách?')) return;
    if (dirty) {
      clearTimeout(timer.current);
      clearBackup();
    }
    navigate('/admin/news', { replace: true });
  };
  const cover = async (file) => {
    if (!file) {
      update({ thumbnail: '', thumbnailLayout: defaultLayout });
      return;
    }
    setCoverBusy(true);
    try {
      const body = new FormData();
      body.append('image', file);
      const { data } = await api.post('/uploads/image', body);
      update({ thumbnail: data.data.url, thumbnailLayout: defaultLayout });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Tải ảnh đại diện thất bại.');
    } finally {
      setCoverBusy(false);
    }
  };
  async function save(status) {
    if (busy || backup) return;
    if (!form.title.trim()) return toast.error('Vui lòng nhập tiêu đề.');
    if (!form.content && !form.sourceUrl && !form.facebookEmbed)
      return toast.error('Hãy nhập nội dung hoặc liên kết nguồn.');
    if (form.facebookEmbed.trim() && !parseFacebookPost(form.facebookEmbed))
      return toast.error('Mã nhúng Facebook không hợp lệ.');
    if (form.sourceUrl && !/^https?:\/\//i.test(form.sourceUrl))
      return toast.error('Kiểm tra đường dẫn bài gốc.');
    if (
      form.displayOrder !== '' &&
      (!Number.isSafeInteger(+form.displayOrder) || +form.displayOrder < 1)
    )
      return toast.error('Thứ tự phải là số nguyên dương.');
    if (
      published &&
      status === 'draft' &&
      !window.confirm('Chuyển về nháp sẽ ẩn bài đang đăng. Tiếp tục?')
    )
      return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        status,
        displayOrder: form.displayOrder === '' ? null : Number(form.displayOrder),
        sourcePublishedAt: form.sourcePublishedAt || null,
      };
      if (id === 'new') await api.post('/news', payload);
      else await api.put('/news/' + id, payload);
      clearTimeout(timer.current);
      clearBackup();
      toast.success(status === 'draft' ? 'Đã lưu bản nháp.' : 'Đã cập nhật bài viết.');
      navigate('/admin/news', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể lưu bài viết.');
      setSaving(false);
    }
  }
  const preview = mode !== 'write';
  const tab = (name, label, Icon) => (
    <button
      type="button"
      aria-pressed={mode === name}
      className={
        'flex items-center gap-1 rounded-md px-3 py-2 text-sm font-semibold ' +
        (mode === name ? 'bg-white text-blue-800 shadow-sm' : 'text-slate-600')
      }
      onClick={() => setMode(name)}
    >
      <Icon size={16} />
      {label}
    </button>
  );
  return (
    <main className="min-h-screen bg-slate-100 pb-12 text-ink-800">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-2 p-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              className="btn-ghost !p-2"
              disabled={busy}
              aria-label="Về danh sách"
              onClick={back}
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="font-display font-bold">
                {id === 'new' ? 'Soạn tin mới' : 'Chỉnh sửa tin'}
              </h1>
              <p className="text-xs text-ink-500" role="status">
                {busy ? 'Đang xử lý…' : savedAt || (published ? 'Đang công khai' : 'Bản nháp')}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              disabled={busy || !!backup}
              className="btn-outline"
              onClick={() => save('draft')}
            >
              {published ? 'Chuyển về nháp' : 'Lưu nháp'}
            </button>
            <button
              disabled={busy || !!backup}
              className="btn-primary"
              onClick={() => save('published')}
            >
              <Check size={16} />
              {published ? 'Cập nhật' : 'Đăng tin'}
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1500px] px-3 sm:px-6">
        {backup && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm"
          >
            <strong>
              Bản tạm lúc {new Date(backup.at).toLocaleString('vi-VN')} ·{' '}
              {backup.form.title || 'Chưa đặt tiêu đề'}
            </strong>
            {backup.base !== item.updatedAt &&
              'Bài trên máy chủ đã thay đổi. Hãy kiểm tra trước khi lưu.'}
            <button
              className="btn-outline"
              onClick={() => {
                setForm(fields(backup.form));
                setVersion((v) => v + 1);
                setDirty(true);
                setBackup(null);
              }}
            >
              Khôi phục
            </button>
            <button
              className="underline"
              onClick={() => {
                clearBackup();
                setBackup(null);
              }}
            >
              Bỏ bản tạm
            </button>
          </div>
        )}
        <div className="my-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap rounded-lg bg-slate-200/70 p-1">
            {tab('write', 'Soạn tin', PenLine)}
            {tab('desktop', 'Máy tính', Monitor)}
            {tab('phone', 'Điện thoại', Smartphone)}
          </div>
          {!preview && (
            <button
              className="flex items-center gap-2 text-sm font-medium"
              onClick={() => setSidebar(!sidebar)}
            >
              <PanelRight size={16} />
              {sidebar ? 'Ẩn thiết lập' : 'Hiện thiết lập'}
            </button>
          )}
        </div>
        {preview && (
          <article
            className={
              'mx-auto overflow-hidden rounded-xl border border-line bg-white px-4 py-6 shadow-sm ' +
              (mode === 'phone' ? 'max-w-[390px]' : 'max-w-4xl')
            }
          >
            <span className="eyebrow">{NEWS_CATEGORIES[form.category]?.label}</span>
            <h1
              className={
                'mt-2 break-words font-display font-extrabold ' +
                (mode === 'phone' ? 'text-2xl' : 'text-3xl')
              }
            >
              {form.title || 'Chưa đặt tiêu đề'}
            </h1>
            <NewsArticleBody item={form} />
          </article>
        )}
        <div hidden={preview} inert={saving || backup ? '' : undefined}>
          <div
            className={
              'grid items-start gap-5 ' +
              (sidebar ? 'xl:grid-cols-[minmax(0,1fr)_370px]' : 'mx-auto max-w-5xl')
            }
          >
            <section className="min-w-0 rounded-xl border border-line bg-white shadow-sm">
              <div className="space-y-3 px-4 py-5 sm:px-7">
                <textarea
                  aria-label="Tiêu đề"
                  placeholder="Tiêu đề bài viết"
                  rows={2}
                  value={form.title}
                  onChange={(e) => update({ title: e.target.value })}
                  className="block w-full resize-y font-display text-2xl font-bold leading-tight outline-none placeholder:text-slate-400 focus:ring-1 focus:ring-blue-200 sm:text-3xl"
                />
                <textarea
                  aria-label="Tóm tắt"
                  maxLength={500}
                  value={form.summary}
                  onChange={(e) => update({ summary: e.target.value })}
                  placeholder="Tóm tắt ngắn gọn nội dung tin…"
                  className="block w-full resize-y text-base text-ink-600 outline-none focus:ring-1 focus:ring-blue-200"
                />
              </div>
              <React.Suspense fallback={<LoadingSpinner label="Đang tải trình soạn thảo…" />}>
                <RichTextEditor
                  key={version}
                  value={form.content}
                  onChange={(content) => update({ content })}
                  onBusy={setUploading}
                />
              </React.Suspense>
            </section>
            <aside hidden={!sidebar} className="min-w-0 space-y-4">
              <section className="card space-y-4 p-4">
                <h2 className="font-bold">Thiết lập bài viết</h2>
                <label className="label">
                  Chuyên mục
                  <select
                    className="select mt-1"
                    value={form.category}
                    onChange={(e) => update({ category: e.target.value })}
                  >
                    {Object.entries(NEWS_CATEGORIES).map(([key, v]) => (
                      <option key={key} value={key}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="label">
                  Thứ tự hiển thị
                  <input
                    type="number"
                    min={1}
                    className="input mt-1"
                    placeholder="Mặc định theo ngày đăng"
                    value={form.displayOrder}
                    onChange={(e) => update({ displayOrder: e.target.value })}
                  />
                </label>
                {[
                  ['isPinned', 'Ghim lên trang chủ'],
                  ['isFeatured', 'Tin nổi bật'],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form[key]}
                      onChange={(e) => update({ [key]: e.target.checked })}
                    />
                    {label}
                  </label>
                ))}
              </section>
              <section className="card space-y-3 p-4">
                {coverBusy ? (
                  <LoadingSpinner />
                ) : (
                  <ImagePickerField
                    label="Ảnh đại diện"
                    currentUrl={form.thumbnail}
                    onChange={cover}
                  />
                )}
                {form.thumbnail && (
                  <NewsImageSettings
                    src={form.thumbnail}
                    layout={form.thumbnailLayout}
                    onChange={(thumbnailLayout) => update({ thumbnailLayout })}
                  />
                )}
              </section>
              <details
                className="card space-y-3 p-4"
                open={!!item.sourceUrl || !!item.facebookEmbed}
              >
                <summary className="cursor-pointer font-semibold">Nguồn và Facebook</summary>
                {[
                  ['sourceUrl', 'Liên kết gốc', 'url'],
                  ['sourceName', 'Tên nguồn', 'text'],
                  ['sourcePublishedAt', 'Ngày đăng gốc', 'date'],
                ].map(([key, label, type]) => (
                  <label className="label" key={key}>
                    {label}
                    <input
                      className="input mt-1"
                      type={type}
                      value={form[key]}
                      onChange={(e) => update({ [key]: e.target.value })}
                    />
                  </label>
                ))}
                <label className="label">
                  Mã nhúng bài viết Facebook
                  <textarea
                    className="textarea mt-1"
                    maxLength={8192}
                    value={form.facebookEmbed}
                    onChange={(e) => update({ facebookEmbed: e.target.value })}
                  />
                </label>
              </details>
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
}
