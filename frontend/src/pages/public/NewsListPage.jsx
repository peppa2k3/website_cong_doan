import React, { useEffect, useState } from 'react';
import { useLocation, useSearchParams, Link } from 'react-router-dom';
import NewsCard from '../../components/public/NewsCard';
import FacebookPost from '../../components/public/FacebookPost';
import { LoadingSpinner, EmptyState, Pagination } from '../../components/common/Feedback';
import api from '../../services/api';
import { NEWS_CATEGORIES } from '../../utils/constants';

export default function NewsListPage({ fixedCategory, pageTitle, pageSubtitle }) {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const requestedPage = Number(params.get('page'));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const category = fixedCategory || params.get('category') || '';
  const [rows, setRows] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(false);

    async function load() {
      try {
        const { data } = await api.get('/public/news', {
          params: { page, limit: 9, category },
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setRows(data.data);
        setTotalPages(data.pagination.totalPages);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [pathname, page, category]);

  const setPage = (nextPage) => {
    const next = new URLSearchParams(params);
    next.set('page', nextPage);
    setParams(next);
  };

  const setCategory = (nextCategory) => {
    const next = new URLSearchParams(params);
    if (nextCategory) next.set('category', nextCategory);
    else next.delete('category');
    next.delete('page');
    setParams(next);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      {/* Banner đồng bộ bộ nhận diện Công đoàn */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#00529C] via-[#0075D3] to-[#00A3FF] text-white shadow-lg">
        {/* Quầng sáng & Họa tiết */}
        <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-amber-400/25 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-20 h-56 w-56 rounded-full bg-sky-300/30 blur-2xl pointer-events-none" />
        <div className="absolute right-0 top-0 h-full w-1/2 opacity-10 pointer-events-none">
          <svg viewBox="0 0 400 400" fill="none" className="h-full w-full">
            <circle cx="200" cy="200" r="180" stroke="white" strokeWidth="2" strokeDasharray="6 6" />
            <circle cx="200" cy="200" r="130" stroke="white" strokeWidth="1.5" />
            <circle cx="200" cy="200" r="80" stroke="white" strokeWidth="2" />
          </svg>
        </div>
        <div className="container-page relative py-12">
          {/* Dải Ruy-băng Vàng Kim mang tinh thần Đại hội */}
          <div className="relative my-2">
            <div className="bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 px-8 py-4 rounded-r-2xl border-l-8 border-[#801B24] shadow-2xl inline-block max-w-full">
              <h1 className="font-display text-3xl sm:text-3xl font-black text-[#801B24] uppercase tracking-wide drop-shadow-sm">
              {pageTitle}
              </h1>
            </div>
          </div>         
          {/* <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#801B24] sm:text-4xl filter drop-shadow-[0_1px_8px_rgba(255,255,255,0.8)]">
            {pageTitle}
          </h1> */}
          {pageSubtitle && (
            <p className="mt-2 max-w-2xl text-sm text-sky-100 sm:text-base">
              {pageSubtitle}
            </p>
          )}
          {fixedCategory === 'hoat_dong' && (
            <Link
              to="/thu-vien"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-slate-900 shadow-md transition-all hover:bg-amber-300"
            >
              Xem thư viện ảnh &amp; video →
            </Link>
          )}
        </div>
      </div>

      {/* Thân trang chứa bộ lọc & bài viết */}
      <div className="container-page pt-8">
        {!fixedCategory && (
          <div className="mb-8 flex flex-wrap gap-2">
            <button
              onClick={() => setCategory('')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                category === ''
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-sky-50 hover:text-sky-600 border border-slate-200'
              }`}
            >
              Tất cả
            </button>
            {Object.entries(NEWS_CATEGORIES).map(([key, v]) => (
              <button
                key={key}
                onClick={() => setCategory(key)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  category === key
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-white text-slate-600 hover:bg-sky-50 hover:text-sky-600 border border-slate-200'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="py-20"><LoadingSpinner /></div>
        ) : error ? (
          <EmptyState title="Kh?ng t?i ???c danh s?ch b?i vi?t" />
        ) : rows.length === 0 ? (
          <EmptyState title="Chưa có bài viết nào" />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((n) => (
              n.facebookEmbed ? (
                <article key={n._id} className="min-w-0 overflow-hidden rounded-lg border border-line bg-white shadow-card">
                  <FacebookPost markup={n.facebookEmbed} title={n.title} />
                  <Link to={`/tin-tuc/${n.slug}`} className="block p-4 font-display font-bold text-ink-800 hover:text-union-600">{n.title}</Link>
                  {n.summary && <p className="line-clamp-2 px-4 pb-4 text-sm text-ink-500">{n.summary}</p>}
                </article>
              ) : <NewsCard key={n._id} item={n} />
            ))}
          </div>
        )}

        <div className="mt-10">
          {!loading && !error && <Pagination page={page} totalPages={totalPages} onChange={setPage} />}
        </div>
      </div>
    </div>
  );
}
