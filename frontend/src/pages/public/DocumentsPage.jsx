import React, { useEffect, useState } from 'react';
import { Search, FileText, Download, Sparkles, Filter, Calendar, Layers } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, EmptyState, Pagination } from '../../components/common/Feedback';
import { DOC_TYPE_STYLES, DOC_TYPES } from '../../utils/constants';
import { formatDate } from '../../utils/format';
import DocumentPreview from '../../components/public/DocumentPreview';

export default function DocumentsPage() {
  const [rows, setRows] = useState([]);
  const [preview, setPreview] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [docType, setDocType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(false);
    api.get('/public/documents', { params: { page, limit: 10, search, docType }, signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) { setRows(data.data); setTotal(data.pagination.total); }
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [page, search, docType, retry]);

  return (
    <div className="container-page min-h-[400px] min-h-screen bg-slate-100/70 p-0">
      {/* Banner Sang Trọng với hiệu ứng Glow */}{' '}
      <section className="relative h-auto min-h-[336px] overflow-hidden bg-sky-600 py-4 text-white md:h-[336px]">
        {/* LỚP 1: Ảnh công ty gốc nằm ở dưới cùng bên phải (rõ nét 100%, không bị đổi màu) */}
        <div className="pointer-events-none absolute bottom-0 right-0 top-0 w-[50%] select-none">
          <img
            src="/daihoi2025-1.JPG"
            alt="Logo Billion VN"
            className="h-full w-full object-cover object-center"
          />
        </div>
        {/* LỚP 2: Nền màu xanh đè lên trên, nhưng MỜ DẦN VỀ BÊN PHẢI để làm lộ bức ảnh ở Lớp 1 */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600"
          style={{
            maskImage: 'linear-gradient(to right, black 0%, black 35%, transparent 85%)',
            WebkitMaskImage: 'linear-gradient(to right, black 0%, black 50%, transparent 90%)',
          }}
        />
        <div className="container-page relative z-10 py-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-yellow-300/60 bg-yellow-400/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-yellow-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Lưu trữ tài liệu văn bản</span>
          </div>
          {/* Dải Ruy-băng Vàng Kim mang tinh thần Đại hội */}
          <div className="relative my-2">
            <div className="inline-block max-w-full rounded-r-2xl border-l-8 border-[#801B24] bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 px-8 py-4 shadow-2xl">
              <h1 className="font-display text-3xl font-black uppercase tracking-wide text-[#801B24] drop-shadow-sm sm:text-3xl">
                Văn Bản
              </h1>
            </div>
          </div>
          <p className="mt-2.5 hidden max-w-2xl text-xs leading-relaxed text-sky-100/90 sm:text-base md:block">
            Tra cứu toàn bộ công văn và tài liệu chính thức từ Công đoàn.
          </p>
          <div className="mt-2 inline-flex items-center gap-6 rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-white backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-400/20 p-2 text-amber-300">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-sky-200">Tổng số văn bản</div>
                <div className="text-lg font-bold">{total} tài liệu</div>
              </div>
            </div>
          </div>{' '}
          <div className="grid w-fit grid-cols-2 gap-3 pt-0 pt-4 sm:grid-cols-3">
            <div className="rounded-xl border border-white/20 bg-white/15 p-3 text-center shadow-lg backdrop-blur-md">
              <div className="text-xl font-extrabold text-yellow-300 sm:text-2xl">100%</div>
              <div className="text-xs text-sky-100">Bảo vệ quyền, lợi ích hợp pháp</div>
            </div>
            <div className="rounded-xl border border-white/20 bg-white/15 p-3 text-center shadow-lg backdrop-blur-md">
              <div className="text-xl font-extrabold text-yellow-300 sm:text-2xl">24/7</div>
              <div className="text-xs text-sky-100">Lắng nghe & Hỗ trợ</div>
            </div>
            <div className="col-span-2 rounded-xl border border-white/20 bg-white/15 p-3 text-center shadow-lg backdrop-blur-md sm:col-span-1">
              <div className="text-xl font-extrabold text-yellow-300 sm:text-2xl">Đoàn kết</div>
              <div className="text-xs text-sky-100">Phát triển bền vững</div>
            </div>
          </div>
        </div>
      </section>
      {/* Thân trang */}
      <div className="container-page relative z-10 mt-2 p-0">
        {/* Bộ Lọc & Search nâng cấp */}
        <div className="mb-2 rounded-2xl border border-slate-200/80 bg-white/90 p-5 shadow-xl backdrop-blur-md">
          <div className="flex flex-col gap-4">
            {/* Thanh Tìm Kiếm Đẹp Mắt */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-3 pl-11 pr-4 text-sm text-slate-800 shadow-inner transition-all placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10"
                placeholder="Tìm kiếm nhanh tên văn bản, số hiệu (Ví dụ: 15/NQ-CĐ)..."
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
              />
            </div>

            {/* Bộ Lọc Dạng Pill Tab (Thay thế Select mặc định) */}
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 pt-1">
              <span className="mr-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Filter className="h-3.5 w-3.5" /> Loại:
              </span>
              <button
                onClick={() => {
                  setDocType('');
                  setPage(1);
                }}
                className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                  docType === ''
                    ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                Tất cả
              </button>
              {Object.entries(DOC_TYPES).map(([key, label]) => {
                const style = DOC_TYPE_STYLES[key] ?? DOC_TYPE_STYLES.khac;
                const isActive = docType === key;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setDocType(key);
                      setPage(1);
                    }}
                    className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      isActive ? style.active : style.inactive
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 gap-4 p-2 sm:grid-cols-2 lg:grid-cols-4">
              {/* 1. Cổng thông tin Chính phủ - Tông đỏ trang trọng */}
              <a
                href="https://chinhphu.vn"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center rounded-xl bg-amber-600 p-2 text-center text-white shadow-md transition-all duration-200 hover:-translate-y-1 hover:bg-amber-700 hover:shadow-lg active:scale-95"
              >
                <span className="text-base font-bold">Cổng TTĐT Chính phủ</span>
                <span className="mt-1 text-xs text-red-100">chinhphu.vn</span>
              </a>

              {/* 2. Tổng Liên đoàn Lao động Việt Nam - Tông xanh dương */}
              <a
                href="https://congdoanvietnam.vn/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center rounded-xl bg-sky-600 p-2 text-center text-white shadow-md transition-all duration-200 hover:-translate-y-1 hover:bg-sky-700 hover:shadow-lg active:scale-95"
              >
                <span className="text-base font-bold">Tổng Liên đoàn Lao động VN</span>
                <span className="mt-1 text-xs text-blue-100">congdoan.vn</span>
              </a>

              {/* 3. Liên đoàn Lao động tỉnh - Tông xanh ngọc (Teal/Emerald) */}
              <a
                href="https://congdoanlongan.org.vn/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center rounded-xl bg-blue-600 p-2 text-center text-white shadow-md transition-all duration-200 hover:-translate-y-1 hover:bg-blue-700 hover:shadow-lg active:scale-95"
              >
                <span className="text-base font-bold">Liên đoàn Lao động tỉnh</span>
                <span className="mt-1 text-xs text-emerald-100">Truy cập trang tỉnh</span>
              </a>

              {/* 4. Thư viện Pháp luật - Tông cam/vàng hổ phách */}
              <a
                href="https://thuvienphapluat.vn"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center rounded-xl bg-emerald-600 p-2 text-center text-white shadow-md transition-all duration-200 hover:-translate-y-1 hover:bg-emerald-700 hover:shadow-lg active:scale-95"
              >
                <span className="text-base font-bold">Thư viện Pháp luật</span>
                <span className="mt-1 text-xs text-amber-100">thuvienphapluat.vn</span>
              </a>
            </div>
          </div>
        </div>

        {/* Danh Sách Hiển Thị Dạng Card Nổi */}
        {loading ? (
          <div className="py-20">
            <LoadingSpinner />
          </div>
        ) : error ? (
          <div role="alert" className="rounded-lg bg-white p-6 text-center">Không thể tải văn bản. <button className="underline" onClick={() => setRetry(n => n + 1)}>Thử lại</button></div>
        ) : rows.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-sm">
            <EmptyState title="Không tìm thấy văn bản nào phù hợp" />
          </div>
        ) : (
          <div className="grid gap-2">
            {rows.map((item) => {
              const typeKey = item.type || item.docType || 'khac';
              const typeLabel = DOC_TYPES[typeKey] || DOC_TYPES.khac;
              const typeStyle = DOC_TYPE_STYLES[typeKey] || DOC_TYPE_STYLES.khac;

              return (
                <div
                  key={item._id}
                  className="group relative flex flex-col justify-between gap-4 rounded-xl border border-slate-200/80 bg-white p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-lg sm:flex-row sm:items-center"
                >
                  {/* Dải màu trang trí viền trái tùy theo loại */}
                  <div
                    className={`absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-gradient-to-b ${typeStyle.accentBar} transition-transform group-hover:scale-y-110`}
                  />

                  <div className="flex items-start gap-2 pl-2">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-sm transition-colors duration-300 ${typeStyle.iconBox}`}
                    >
                      <FileText className="h-5 w-5" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Tag phân biệt chữ giống DOC_TYPES + màu khớp DOC_TYPE_STYLES */}
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${typeStyle.badge}`}
                        >
                          {typeLabel}
                        </span>

                        {/* Tag số hiệu phụ (nếu có) */}
                        {item.docNumber && (
                          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                            {item.docNumber}
                          </span>
                        )}

                        <span className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                          <Calendar className="h-3 w-3" /> {item.issuedDate ? formatDate(item.issuedDate) : 'Mới cập nhật'}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold leading-snug text-slate-800 transition-colors group-hover:text-sky-600">
                        <button
                          type="button"
                          onClick={() => setPreview(item)}
                          aria-haspopup="dialog"
                          className="text-left after:absolute after:inset-0 after:rounded-xl"
                        >
                          {item.title}
                        </button>
                      </h3>
                    </div>
                  </div>

                  {/* Nút Tải về */}
                  {item.fileUrl && (
                    <div className="relative flex shrink-0 items-center justify-end border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
                      <a
                        href={item.fileUrl}
                        download={item.fileName || true}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition-all hover:border-transparent hover:bg-sky-600 hover:text-white hover:shadow-md hover:shadow-sky-600/20 active:scale-95"
                      >
                        <Download className="h-4 w-4" />
                        <span>Tải xuống</span>
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Phân trang */}
        {preview && (
          <DocumentPreview key={preview._id} item={preview} onClose={() => setPreview(null)} />
        )}
        <div className="mt-0">
          <Pagination
            page={page}
            totalPages={Math.max(1, Math.ceil(total / 10))}
            onChange={setPage}
          />
        </div>
      </div>
    </div>
  );
}
