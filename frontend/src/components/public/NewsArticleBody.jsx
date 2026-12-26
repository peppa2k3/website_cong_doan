import React from 'react';
import DOMPurify from 'dompurify';
import FacebookPost from './FacebookPost';
import { formatDate } from '../../utils/format';

export default function NewsArticleBody({ item }) {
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
          src={item.thumbnail}
          alt={item.title}
          className="mx-auto mt-4 block h-auto max-h-[70vh] w-auto max-w-full rounded-lg object-contain"
        />
      )}
      {source && item.summary && (
        <p className="mt-4 whitespace-pre-line font-medium text-ink-700">{item.summary}</p>
      )}

      {item.content && (
        <div
          className="prose-doc mt-6 break-words"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item.content, { USE_PROFILES: { html: true } }) }}
        />
      )}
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
