import React, { useEffect, useState, useCallback } from 'react';
import { Search, FileText, Download, Sparkles, Filter, Calendar, Layers } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, EmptyState, Pagination } from '../../components/common/Feedback';
import { DOC_TYPES } from '../../utils/constants';
import DocumentPreview from '../../components/public/DocumentPreview';

export default function DocumentsPage() {
  const [rows, setRows] = useState([]);
  const [preview, setPreview] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [docType, setDocType] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/public/documents', { params: { page, limit: 10, search, docType } });
      setRows(data.data);
      setTotal(data.pagination.total);
    } finally { setLoading(false); }
  }, [page, search, docType]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="min-h-screen bg-slate-100/70 pb-20">
      {/* Banner Sang Trọng với hiệu ứng Glow */}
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

        <div className="container-page relative py-14">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-sky-200 backdrop-blur-md border border-white/15 mb-3 shadow-inner">
            <Sparkles className="h-3.5 w-3.5 text-amber-300 animate-pulse" />
            <span>Hệ thống lưu trữ điện tử</span>
          </div>
          {/* Dải Ruy-băng Vàng Kim mang tinh thần Đại hội */}
          <div className="relative my-2">
            <div className="bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 px-8 py-4 rounded-r-2xl border-l-8 border-[#801B24] shadow-2xl inline-block max-w-full">
              <h1 className="font-display text-3xl sm:text-3xl font-black text-[#801B24] uppercase tracking-wide drop-shadow-sm">
              Văn Bản &amp; Chỉ Đạo
              </h1>
            </div>
          </div> 
          {/* <h1 className="font-display text-3xl font-black tracking-tight text-[#801B24] filter drop-shadow-[0_1px_8px_rgba(255,255,255,0.8)] sm:text-4xl ">
            Văn Bản &amp; Chỉ Đạo
          </h1> */}
          <p className="mt-2.5 max-w-2xl text-sm text-sky-100/90 sm:text-base leading-relaxed">
            Tra cứu toàn bộ hệ thống nghị quyết, quyết định, công văn và tài liệu hướng dẫn chính thức từ Công đoàn cơ sở.
          </p>

          {/* Card Thống Kê Nhanh */}
          <div className="mt-6 inline-flex items-center gap-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-5 py-3 text-white">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-400/20 p-2 text-amber-300">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-sky-200">Tổng số văn bản</div>
                <div className="text-lg font-bold">{total} tài liệu</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Thân trang */}
      <div className="container-page -mt-6 relative z-10">
        {/* Bộ Lọc & Search nâng cấp */}
        <div className="rounded-2xl bg-white/90 p-5 shadow-xl backdrop-blur-md border border-slate-200/80 mb-8">
          <div className="flex flex-col gap-4">
            {/* Thanh Tìm Kiếm Đẹp Mắt */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-11 pr-4 py-3 text-sm text-slate-800 transition-all placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10 shadow-inner"
                placeholder="Tìm kiếm nhanh tên văn bản, số hiệu (Ví dụ: 15/NQ-CĐ)..."
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
              />
            </div>

            {/* Bộ Lọc Dạng Pill Tab (Thay thế Select mặc định) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
                <Filter className="h-3.5 w-3.5" /> Loại:
              </span>
              <button
                onClick={() => { setDocType(''); setPage(1); }}
                className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                  docType === ''
                    ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                Tất cả
              </button>
              {Object.entries(DOC_TYPES).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => { setDocType(key); setPage(1); }}
                  className={`whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    docType === key
                      ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Danh Sách Hiển Thị Dạng Card Nổi */}
        {loading ? (
          <div className="py-20"><LoadingSpinner /></div>
        ) : rows.length === 0 ? (
          <div className="rounded-2xl bg-white py-16 text-center shadow-sm border border-slate-200">
            <EmptyState title="Không tìm thấy văn bản nào phù hợp" />
          </div>
        ) : (
          <div className="grid gap-3.5">
            {rows.map((item) => (
              <div
                key={item._id}
                className="group relative flex flex-col justify-between rounded-xl bg-white p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg border border-slate-200/80 hover:border-sky-300 sm:flex-row sm:items-center gap-4"
              >
                {/* Dải màu trang trí viền trái tùy theo loại */}
                <div className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-gradient-to-b from-sky-500 to-blue-600 group-hover:scale-y-110 transition-transform" />

                <div className="flex items-start gap-3.5 pl-2">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white transition-colors duration-300 shadow-sm">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700 border border-slate-200">
                        {item.codeNumber || 'Văn bản'}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {item.issuedDate || 'Mới cập nhật'}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-800 transition-colors group-hover:text-sky-600 leading-snug">
                      <button type="button" onClick={() => setPreview(item)} aria-haspopup="dialog" className="text-left after:absolute after:inset-0 after:rounded-xl">
                        {item.title}
                      </button>
                    </h3>
                  </div>
                </div>

                {/* Nút Tải về được Stylist bắt mắt */}
                {item.fileUrl && <div className="relative flex shrink-0 items-center justify-end border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
                  <a
                    href={item.fileUrl}
                    download={item.fileName || true}
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition-all hover:bg-sky-600 hover:text-white hover:shadow-md hover:shadow-sky-600/20 border border-slate-200 hover:border-transparent active:scale-95"
                  >
                    <Download className="h-4 w-4" />
                    <span>Tải xuống</span>
                  </a>
                </div>}
              </div>
            ))}
          </div>
        )}

        {/* Phân trang */}
        {preview && <DocumentPreview key={preview._id} item={preview} onClose={() => setPreview(null)} />}
        <div className="mt-10">
          <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / 10))} onChange={setPage} />
        </div>
      </div>
    </div>
  );
}

//-----------------------------------CODE GỐC ------------------------------------------------------------
// import React, { useEffect, useState, useCallback } from 'react';
// import { Search } from 'lucide-react';
// import api from '../../services/api';
// import DocumentRow from '../../components/public/DocumentRow';
// import { LoadingSpinner, EmptyState, Pagination } from '../../components/common/Feedback';
// import { DOC_TYPES } from '../../utils/constants';

// export default function DocumentsPage() {
//   const [rows, setRows] = useState([]);
//   const [total, setTotal] = useState(0);
//   const [page, setPage] = useState(1);
//   const [search, setSearch] = useState('');
//   const [docType, setDocType] = useState('');
//   const [loading, setLoading] = useState(true);

//   const load = useCallback(async () => {
//     setLoading(true);
//     try {
//       const { data } = await api.get('/public/documents', { params: { page, limit: 10, search, docType } });
//       setRows(data.data);
//       setTotal(data.pagination.total);
//     } finally { setLoading(false); }
//   }, [page, search, docType]);

//   useEffect(() => { load(); }, [load]);

//   return (
//     <div className="container-page py-10">
//       <div className="mb-8">
//         <h1 className="font-display text-3xl font-extrabold text-ink-800">Văn bản</h1>
//         <p className="mt-2 max-w-2xl text-ink-500">Tra cứu nghị quyết, quyết định, công văn, kế hoạch và các văn bản khác của Công đoàn.</p>
//       </div>

//       <div className="mb-6 flex flex-col gap-3 sm:flex-row">
//         <div className="relative flex-1">
//           <input className="input pl-9" placeholder="Tìm theo tiêu đề, số hiệu văn bản..." value={search} onChange={(e) => { setPage(1); setSearch(e.target.value); }} />
//           <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-ink-400" />
//         </div>
//         <select className="select w-full sm:w-56" value={docType} onChange={(e) => { setPage(1); setDocType(e.target.value); }}>
//           <option value="">Tất cả loại văn bản</option>
//           {Object.entries(DOC_TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
//         </select>
//       </div>

//       {loading ? <LoadingSpinner /> : rows.length === 0 ? <EmptyState title="Không tìm thấy văn bản phù hợp" /> : (
//         <div className="space-y-3">
//           {rows.map((d) => <DocumentRow key={d._id} item={d} />)}
//         </div>
//       )}

//       <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / 10))} onChange={setPage} />
//     </div>
//   );
// }
