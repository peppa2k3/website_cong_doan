import React, { useMemo, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import FacebookPost from './FacebookPost';
import { formatDate } from '../../utils/format';

export default function NewsArticleBody({ item }) {
  const dialog = useRef(null);
  const [photo, setPhoto] = useState(null);
  const content = useMemo(() => {
    const body = DOMPurify.sanitize(item.content || '', {
      USE_PROFILES: { html: true },
      RETURN_DOM: true,
    });
    for (const img of body.querySelectorAll('img[src]')) {
      if (
        img.closest('a') ||
        img.src.includes('/emoji.php') ||
        ['16', '20', '24', '32'].includes(img.getAttribute('width'))
      )
        continue;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Phóng to ảnh ' + (img.alt || img.dataset.caption || ''));
      img.tabIndex = 0;
    }
    return body.innerHTML;
  }, [item.content]);
  function openPhoto(event) {
    const img = event.target;
    if (!img.matches('img[role="button"]')) return;
    if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    setPhoto({ src: img.src, alt: img.alt, caption: img.dataset.caption });
    dialog.current.showModal();
  }
  let source;
  try {
    const url = new URL(item.sourceUrl);
    if (['https:', 'http:'].includes(url.protocol)) source = url;
  } catch {
    /* The source link is optional and may be incomplete while editing. */
  }

  return (
    <>
      {item.thumbnail && item.thumbnailLayout?.showInArticle !== false && (
        <img
          role="button"
          tabIndex={0}
          onClick={openPhoto}
          onKeyDown={openPhoto}
          src={item.thumbnail}
          alt={item.title}
          className="mx-auto mt-4 block h-auto max-h-[70vh] w-auto max-w-full rounded-lg object-contain"
        />
      )}
      {item.summary && (
        <p className="mt-4 whitespace-pre-line font-medium text-ink-700">{item.summary}</p>
      )}

      {item.content && (
        <div
          className="prose-doc mt-6 break-words"
          onClick={openPhoto}
          onKeyDown={openPhoto}
          dangerouslySetInnerHTML={{ __html: content }}
        />
      )}
      <dialog
        ref={dialog}
        aria-label="Xem ảnh lớn"
        className="m-auto max-h-[95dvh] max-w-[96vw] rounded-lg bg-slate-950 text-white backdrop:bg-black/80"
        onClick={() => dialog.current.close()}
        onClose={() => setPhoto(null)}
      >
        <button
          type="button"
          className="absolute right-2 top-2 rounded-md bg-black/70 px-3 py-2 text-sm"
        >
          Đóng
        </button>
        {photo && (
          <figure>
            <img
              src={photo.src}
              alt={photo.alt}
              className="max-h-[84dvh] max-w-full object-contain"
            />
            {photo.caption && <figcaption className="p-3 text-center">{photo.caption}</figcaption>}
          </figure>
        )}
      </dialog>
      {item.facebookEmbed && (
        <div className="mt-4">
          <FacebookPost markup={item.facebookEmbed} title={item.title} />
        </div>
      )}
      {source && (
        <div className="mt-6 border-t border-line pt-4 text-sm text-ink-600">
          <a
            className="font-semibold text-union-600 underline"
            href={source.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            Đọc bài gốc tại {item.sourceName || source.hostname}
          </a>
          {item.sourcePublishedAt && (
            <p className="mt-1">
              Ngày đăng gốc {formatDate(item.sourcePublishedAt, { timeZone: 'UTC' })}
            </p>
          )}
        </div>
      )}
    </>
  );
}
