import React from 'react';

export const defaultLayout = { fit: 'contain', x: 50, y: 50, zoom: 100, showInArticle: true };

export default function NewsThumbnail({ src, layout, wide = false, alt = '', onMove }) {
  const { fit, x, y, zoom } = { ...defaultLayout, ...layout };
  const crop = fit === 'cover';
  const position = `${x}% ${y}%`;

  // Both CSS operations use the same anchor. The overflow equals the scaled
  // photo dimension minus the frame dimension, also when zoom exceeds 100%.
  const startDrag = (event) => {
    if (!crop || !onMove || event.button !== 0) return;
    const img = event.currentTarget;
    if (!img.naturalWidth) return;
    const { clientWidth: w, clientHeight: h, naturalWidth: iw, naturalHeight: ih } = img;
    const scale = (Math.max(w / iw, h / ih) * zoom) / 100;
    const { clientX, clientY, pointerId } = event;
    const offset = (point, delta, overflow) =>
      overflow < 1
        ? point
        : Math.min(100, Math.max(0, Math.round(point - (delta * 100) / overflow)));
    img.setPointerCapture(pointerId);
    img.onpointermove = (e) => {
      if (e.pointerId === pointerId)
        onMove({
          x: offset(x, e.clientX - clientX, iw * scale - w),
          y: offset(y, e.clientY - clientY, ih * scale - h),
        });
    };
    img.onlostpointercapture = () => {
      img.onpointermove = null;
    };
  };

  return (
    <div
      className={`w-full shrink-0 overflow-hidden bg-slate-100 ${wide ? 'aspect-video' : 'aspect-[4/3]'}`}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          draggable={false}
          onPointerDown={onMove ? startDrag : undefined}
          className={`block h-full w-full ${crop && onMove ? 'cursor-grab touch-none active:cursor-grabbing' : ''}`}
          style={
            crop
              ? {
                  objectFit: 'cover',
                  objectPosition: position,
                  transformOrigin: position,
                  transform: `scale(${zoom / 100})`,
                }
              : { objectFit: 'contain' }
          }
        />
      ) : (
        <div className="flex h-full items-center justify-center text-ink-400">Công đoàn</div>
      )}
    </div>
  );
}
