import React, { useEffect, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function BannerSlider({ banners = [] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const next = useCallback(() => setIndex((i) => (i + 1) % banners.length), [banners.length]);
  const prev = () => setIndex((i) => (i - 1 + banners.length) % banners.length);

  useEffect(() => {
    if (banners.length <= 1 || paused || hovered || focused) return undefined;
    const t = setInterval(next, 6000);
    return () => clearInterval(t);
  }, [next, banners.length, paused, hovered, focused]);

  useEffect(() => { setIndex(i => banners.length ? i % banners.length : 0); }, [banners.length]);
  if (!banners || banners.length === 0) return null;

  return (
    <div role="region" aria-label="Banner" className="relative overflow-hidden rounded-xl border border-line bg-white shadow-card" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      <figure className="m-0">
        <div className="relative aspect-[15/9] bg-ink-50 sm:aspect-[2/1]">
          {banners.map((b, i) => {
            if (!b.imageUrl) return null;

            const isActive = i === index;
            const layerClass = `absolute inset-0 motion-safe:transition-opacity motion-safe:duration-700 ${
              isActive ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`;

            const imgEl = (
              <img
                src={b.imageUrl}
                alt={b.title || b.figcaption || 'Banner'}
                className={
                  b.linkUrl
                    ? 'h-full w-full object-cover object-center'
                    : `${layerClass} h-full w-full object-cover object-center`
                }
              />
            );

            return b.linkUrl ? (
              <a key={b._id} href={b.linkUrl} className={layerClass} tabIndex={isActive ? 0 : -1} aria-hidden={!isActive}>
                {imgEl}
              </a>
            ) : (
              <div key={b._id} className="contents" aria-hidden={!isActive}>
                {imgEl}
              </div>
            );
          })}

          {banners.length > 1 && (
            <>
              <button
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 hover:bg-white"
                aria-label="Trước"
              >
                <ChevronLeft className="h-4 w-4 text-ink-700" />
              </button>
              <button
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 hover:bg-white"
                aria-label="Sau"
              >
                <ChevronRight className="h-4 w-4 text-ink-700" />
              </button>
              <button type="button" className="absolute right-3 top-3 rounded bg-white/90 px-3 py-2 text-xs" onClick={() => setPaused(p => !p)} aria-label={paused ? 'Phát tự động banner' : 'Tạm dừng banner'}>{paused ? 'Phát' : 'Dừng'}</button>
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                {banners.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setIndex(i)}
                    className={`h-6 w-6 rounded-full border-2 border-white transition-all ${i === index ? 'bg-white' : 'bg-white/40'}`} aria-pressed={i === index}
                    aria-label={`Banner ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
        {banners[index]?.figcaption && (
          <figcaption className="bg-blue-300 px-3 py-2 text-center text-xs font-bold italic text-ink-600 sm:text-sm dark:text-gray-400">
            {banners[index].figcaption}
          </figcaption>
        )}
      </figure>
    </div>
  );
}
