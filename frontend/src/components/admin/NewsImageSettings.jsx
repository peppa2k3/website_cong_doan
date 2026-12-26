import React from 'react';
import NewsThumbnail, { defaultLayout } from '../public/NewsThumbnail';

export default function NewsImageSettings({ src, layout, onChange }) {
  const settings = { ...defaultLayout, ...layout };
  const update = (patch) => onChange({ ...settings, ...patch });
  return (
    <fieldset className="min-w-0 space-y-3 rounded-lg border border-line p-3 text-sm text-ink-700">
      <legend className="px-1 font-semibold">Xem trước ảnh đại diện</legend>
      <div className="flex flex-wrap items-center gap-2">
        {['contain', 'cover'].map((fit) => (
          <button
            type="button"
            key={fit}
            aria-pressed={settings.fit === fit}
            className={settings.fit === fit ? 'btn-primary' : 'btn-outline'}
            onClick={() => update({ fit })}
          >
            {fit === 'contain' ? 'Hiện toàn ảnh' : 'Phủ kín khung'}
          </button>
        ))}
        <button
          type="button"
          className="ml-auto p-2 text-union-700 underline"
          onClick={() => update({ x: 50, y: 50, zoom: 100 })}
        >
          Đặt lại vị trí
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {['Danh sách · 4:3', 'Tin nổi bật · 16:9'].map((label, i) => (
          <figure key={label}>
            <NewsThumbnail src={src} layout={settings} wide={i === 1} onMove={update} />
            <figcaption className="mt-1 text-center text-xs">{label}</figcaption>
          </figure>
        ))}
      </div>
      {settings.fit === 'cover' ? (
        <>
          <p>Kéo ảnh trong khung để căn phần bị cắt hoặc dùng các thanh trượt.</p>
          {[
            ['zoom', 'Phóng to'],
            ['x', 'Trái – phải'],
            ['y', 'Trên – dưới'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <span className="w-24">{label}</span>
              <input
                className="min-w-0 flex-1"
                type="range"
                min={key === 'zoom' ? 100 : 0}
                max={key === 'zoom' ? 250 : 100}
                value={settings[key]}
                onChange={(e) => update({ [key]: Number(e.target.value) })}
              />
              <span className="w-12 text-right tabular-nums">{settings[key]}%</span>
            </label>
          ))}
        </>
      ) : (
        <p>Giữ trọn chữ và các góc ảnh. Khung có thể còn khoảng trống.</p>
      )}
      <label className="flex items-start gap-2 border-t border-line pt-3">
        <input
          type="checkbox"
          className="mt-1"
          checked={settings.showInArticle}
          onChange={(e) => update({ showInArticle: e.target.checked })}
        />
        Hiện ảnh gốc ở đầu bài viết
      </label>
    </fieldset>
  );
}
