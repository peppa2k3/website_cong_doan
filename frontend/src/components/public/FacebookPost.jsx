import React from 'react';

export function parseFacebookPost(markup) {
  const template = document.createElement('template');
  template.innerHTML = (markup || '').trim();
  const frame = template.content.firstChild;
  if (template.content.childNodes.length !== 1 || frame?.localName !== 'iframe') return null;
  let url;
  try { url = new URL(frame.getAttribute('src')); } catch { return null; }
  if (url.origin !== 'https://www.facebook.com' || url.pathname !== '/plugins/post.php' || !url.searchParams.get('href')) return null;
  const dimension = (name, fallback) => {
    const value = Number(frame.getAttribute(name));
    return Number.isSafeInteger(value) && value > 0 ? value : fallback;
  };
  return { src: url.href, width: dimension('width', 500), height: dimension('height', 723) };
}

export default function FacebookPost({ markup, title }) {
  const post = parseFacebookPost(markup);
  return post && <iframe {...post} title={`Bài viết Facebook – ${title}`} className="mx-auto block max-w-full border-0"
    loading="lazy" scrolling="no" allowFullScreen allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" />;
}
