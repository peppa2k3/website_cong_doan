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
  const post = React.useMemo(() => parseFacebookPost(markup), [markup]);
  const container = React.useRef(null);
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    if (!container.current) return;
    const element = container.current;
    const measure = () => setWidth(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [post]);
  if (!post) return null;
  const src = new URL(post.src);
  src.searchParams.set('width', String(width));
  return <div ref={container} className="mx-auto w-full" style={{ maxWidth: post.width }}>
    {width > 0 && <iframe src={src.href} width={width} height={post.height} title={`Bài viết Facebook – ${title}`} className="block w-full border-0"
      loading="lazy" allowFullScreen allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" />}
  </div>;
}
