import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CalendarDays, Eye, ArrowLeft } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, EmptyState } from '../../components/common/Feedback';
import NewsCard from '../../components/public/NewsCard';
import NewsArticleBody from '../../components/public/NewsArticleBody';
import { NEWS_CATEGORIES } from '../../utils/constants';
import { formatDate } from '../../utils/format';

export default function NewsDetailPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(false); setData(null);
    api.get(`/public/news/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then((res) => { if (!controller.signal.aborted) setData(res.data.data); })
      .catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    window.scrollTo(0, 0);
    return () => controller.abort();
  }, [slug]);
  useEffect(() => {
    if (!data?.item) return;
    const { item } = data;
    const previousTitle = document.title;
    const meta = document.querySelector('meta[name="description"]');
    const previous = meta?.content;
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = new URL('/tin-tuc/' + encodeURIComponent(item.slug), window.location.origin).href;
    document.head.appendChild(canonical);
    document.title = item.title + ' | Cổng thông tin Công đoàn';
    if (meta) meta.content = item.summary || item.title;
    return () => { document.title = previousTitle; if (meta) meta.content = previous; canonical.remove(); };
  }, [data]);

  if (loading)
    return (
      <div className="container-page py-16">
        <LoadingSpinner />
      </div>
    );
  if (error || !data)
    return (
      <div className="container-page py-16">
        <EmptyState title="Không tìm thấy bài viết" />
      </div>
    );

  const { item, related } = data;

  return (
    <div className="container-page p-0">
      <Link
        to="/tin-tuc"
        className="my-2 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-union-600"
      >
        <ArrowLeft className="h-4 w-4" /> Quay lại danh sách
      </Link>

      <div className="mx-auto w-full max-w-4xl px-3 sm:px-5">
        <span className="eyebrow">{NEWS_CATEGORIES[item.category]?.label}</span>
        <h1 className="mt-2 font-display text-2xl font-extrabold leading-tight text-ink-800 sm:text-3xl">
          {item.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-ink-400">
          <span className="flex items-center gap-1">
            <CalendarDays className="h-4 w-4" /> {formatDate(item.publishedAt)}
          </span>
          <span className="flex items-center gap-1">
            <Eye className="h-4 w-4" /> {item.views} lượt xem
          </span>
          {item.author?.fullName && <span>Đăng bởi {item.author.fullName}</span>}
        </div>

        <NewsArticleBody item={item} />

        {item.galleryImages?.length > 0 && (
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {item.galleryImages.map((img, i) => (
              <img key={i} src={img} alt={item.title + ' - ảnh ' + (i + 1)} loading="lazy" className="mx-auto max-h-[70vh] w-auto max-w-full self-center rounded-md object-contain" />
            ))}
          </div>
        )}
      </div>

      {related?.length > 0 && (
        <div className="mx-auto mt-2 max-w-full">
          <h3 className="font-display text-xl font-bold text-ink-800">Bài viết liên quan</h3>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((n) => (
              <NewsCard key={n._id} item={n} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
