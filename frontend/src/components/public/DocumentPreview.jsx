import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

const officeTypes = ['docx', 'xlsx', 'pptx'];
const imageTypes = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

async function officeText(buffer, type) {
  const { unzipSync, strFromU8 } = await import('fflate');
  const paths = {
    docx: /^word\/document\.xml$/,
    pptx: /^ppt\/slides\/slide\d+\.xml$/,
    xlsx: /^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/,
  };
  let total = 0;
  const files = unzipSync(new Uint8Array(buffer), {
    filter(entry) {
      if (!paths[type].test(entry.name)) return false;
      total += entry.originalSize;
      if (total > 24 * 1024 * 1024) throw new Error('too large');
      return true;
    },
  });
  const xml = (path) => {
    const doc = new DOMParser().parseFromString(strFromU8(files[path]), 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('invalid XML');
    return doc;
  };
  const elements = (node, tag) => Array.from(node.getElementsByTagNameNS('*', tag));
  const textRuns = (node) =>
    elements(node, 't')
      .map((t) => t.textContent)
      .join('');
  const sharedPath = 'xl/sharedStrings.xml';
  const strings = files[sharedPath] ? elements(xml(sharedPath), 'si').map(textRuns) : [];
  const parts = Object.keys(files)
    .filter((path) => path !== sharedPath)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  return parts
    .map((path) => {
      const doc = xml(path);
      if (type === 'xlsx') {
        return elements(doc, 'row')
          .map((row) =>
            elements(row, 'c')
              .map((cell) => {
                const value = elements(cell, 'v')[0]?.textContent;
                const content =
                  cell.getAttribute('t') === 's'
                    ? strings[Number(value)]
                    : (value ?? textRuns(cell));
                return `${cell.getAttribute('r')}: ${content ?? ''}`;
              })
              .join('\t'),
          )
          .join('\n');
      }
      return elements(doc, 'p').map(textRuns).join('\n');
    })
    .join('\n\n')
    .trim();
}

export default function DocumentPreview({ item, onClose }) {
  const dialog = useRef(null);
  const [content, setContent] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState('');
  const url = item.fileUrl;
  const type = (item.fileName || url || '').split(/[?#]/)[0].split('.').pop().toLowerCase();
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  useEffect(() => {
    if (!url || !(officeTypes.includes(type) || imageTypes.includes(type) || type === 'pdf')) return;
    const controller = new AbortController();
    let objectUrl;
    setContent(null); setError(''); setPreviewUrl(null);
    async function load() {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error('unavailable');
        const bytes = await response.arrayBuffer();
        if (controller.signal.aborted) return;
        if (officeTypes.includes(type)) {
          const text = await officeText(bytes, type);
          if (!controller.signal.aborted) setContent(text || 'Tệp không có nội dung văn bản để xem trước.');
        } else {
          const mime = type === 'pdf' ? 'application/pdf' : 'image/' + (type === 'jpg' ? 'jpeg' : type);
          objectUrl = URL.createObjectURL(new Blob([bytes], { type: mime }));
          setPreviewUrl(objectUrl);
        }
      } catch {
        if (!controller.signal.aborted)
          setError('Không thể đọc bản xem trước. Bạn có thể tải tệp gốc bên dưới.');
      }
    }
    load();
    return () => { controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [url, type]);

  let body = <p>Định dạng này chưa hỗ trợ xem trước. Bạn có thể tải tệp gốc bên dưới.</p>;
  if (!url) body = <p>Văn bản chưa có tệp đính kèm.</p>;
  else if (error) body = <p role="alert">{error}</p>;
  else if (type === 'pdf')
    body = !previewUrl ? <p>Đang tải bản xem trước…</p> : (
      <object data={previewUrl} type="application/pdf" aria-label={item.title} className="h-[65vh] w-full">
        <p>Trình duyệt chưa hỗ trợ xem PDF. Bạn có thể tải tệp gốc bên dưới.</p>
      </object>
    );
  else if (imageTypes.includes(type))
    body = !previewUrl ? <p>Đang tải bản xem trước…</p> : (
      <img
        src={previewUrl}
        alt={item.title}
        className="mx-auto max-h-[65vh] object-contain"
        onError={() => setError('Không tải được ảnh.')}
      />
    );
  else if (officeTypes.includes(type))
    body = (
      <pre className="whitespace-pre-wrap break-words font-sans">
        {content ?? 'Đang đọc nội dung…'}
      </pre>
    );
  return (
    <dialog
      ref={dialog}
      aria-labelledby="document-preview-title"
      onCancel={onClose}
      className="w-11/12 rounded-xl p-0 shadow-xl backdrop:bg-slate-900/60"
    >
      <header className="flex items-center justify-between gap-3 border-b p-4">
        <h2 id="document-preview-title" className="font-bold">
          {item.title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng bản xem trước"
          className="btn-ghost"
        >
          <X size={20} />
        </button>
      </header>
      <div className="max-h-[68vh] overflow-auto p-4">{body}</div>
      {url && (
        <footer className="border-t p-3 text-right">
          <a className="btn-outline" href={url} download={item.fileName || true}>
            Tải tệp gốc
          </a>
        </footer>
      )}
    </dialog>
  );
}
