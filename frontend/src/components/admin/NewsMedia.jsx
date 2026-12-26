import React, { useEffect, useState } from 'react';
import { AlignLeft, AlignCenter, AlignRight, Columns, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { Pagination } from '../common/Feedback';

export function Library({ pick }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  useEffect(() => {
    const abort = new AbortController();
    setResult(null);
    api
      .get('/public/media', { params: { type: 'image', limit: 12, page }, signal: abort.signal })
      .then(({ data }) => {
        if (!abort.signal.aborted) setResult(data);
      })
      .catch(() => {
        if (!abort.signal.aborted) setResult({ error: true });
      });
    return () => abort.abort();
  }, [page]);
  if (!result) return <p>Đang tải ảnh…</p>;
  if (result.error) return <p role="alert">Không tải được thư viện ảnh.</p>;
  if (!result.data.length) return <p>Thư viện ảnh công khai chưa có ảnh.</p>;
  return (
    <>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {result.data.map((m) => (
          <button
            type="button"
            key={m._id}
            onClick={() => pick(m)}
            className="overflow-hidden rounded-md border hover:border-union-500"
          >
            <img
              src={m.url}
              alt={m.title || m.album}
              className="aspect-[4/3] w-full object-cover"
            />
            <span className="block truncate p-1 text-xs">{m.title || m.album}</span>
          </button>
        ))}
      </div>
      <Pagination page={page} totalPages={result.pagination.totalPages} onChange={setPage} />
    </>
  );
}

export function changePhoto(editor, patch) {
  const { selection } = editor.state;
  if (selection.node?.type.name !== 'image') return;
  editor
    .chain()
    .command(({ tr }) => {
      tr.setNodeMarkup(selection.from, undefined, { ...selection.node.attrs, ...patch });
      return true;
    })
    .setNodeSelection(selection.from)
    .run();
}
export function PhotoTools({ editor }) {
  const attrs = editor.getAttributes('image');
  const change = (patch) => changePhoto(editor, patch);
  const size = String(attrs.width || '').endsWith('%') ? parseInt(attrs.width) : 100;
  return (
    <div className="space-y-2 rounded-md bg-blue-50 p-2">
      <div className="flex flex-wrap items-center gap-1">
        <img src={attrs.src} className="h-9 w-10 object-contain" alt="Ảnh đang chọn" />
        {[
          [AlignLeft, 'left', 'Ảnh bên trái'],
          [AlignCenter, 'center', 'Ảnh ở giữa'],
          [AlignRight, 'right', 'Ảnh bên phải'],
          [Columns, 'row', 'Xếp cùng hàng'],
        ].map(([Icon, mode, label]) => (
          <button
            key={mode}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={attrs['data-align'] === mode}
            onClick={() =>
              change({
                'data-align': mode,
                ...(mode === 'row' ? { width: '48%', height: null } : {}),
              })
            }
          >
            <Icon size={17} />
          </button>
        ))}
        <button type="button" onClick={() => change({ width: null, height: null })}>
          Gốc
        </button>
        {[25, 50, 75, 100].map((n) => (
          <button type="button" key={n} onClick={() => change({ width: n + '%', height: null })}>
            {n}%
          </button>
        ))}
        <input
          type="range"
          aria-label="Độ rộng ảnh"
          min="10"
          max="100"
          value={size}
          onChange={(e) => change({ width: e.target.value + '%', height: null })}
        />
        <button
          type="button"
          aria-label="Xóa ảnh trong bài"
          title="Xóa ảnh trong bài"
          onClick={() => editor.chain().focus().deleteSelection().run()}
        >
          <Trash2 size={16} />
        </button>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <input
          className="input"
          maxLength={300}
          aria-label="Chú thích ảnh"
          placeholder="Chú thích ảnh"
          value={attrs['data-caption'] || ''}
          onChange={(e) => change({ 'data-caption': e.target.value })}
        />
        <input
          className="input"
          maxLength={300}
          aria-label="Văn bản thay thế"
          placeholder="Mô tả ảnh cho trình đọc màn hình"
          value={attrs.alt || ''}
          onChange={(e) => change({ alt: e.target.value })}
        />
      </div>
    </div>
  );
}
