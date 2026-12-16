import React, { useEffect, useState, useCallback } from 'react';
import {
  ChevronDown,
  Send,
  HelpCircle,
  CheckCircle2,
  MessageSquare,
  User,
  Mail,
  Sparkles,
  MessageCircleQuestion,
} from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, EmptyState, Pagination } from '../../components/common/Feedback';

// Component Thẻ Accordion Hỏi Đáp
function AccordionItem({ item }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
        open
          ? 'border-sky-400 shadow-md ring-2 ring-sky-500/10'
          : 'border-slate-200/80 hover:border-sky-300 hover:shadow-sm'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-4 p-4 text-left transition-colors sm:p-5"
      >
        <div className="flex items-start gap-3.5">
          <div
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors ${
              open ? 'bg-sky-600 text-white' : 'bg-sky-50 text-sky-600'
            }`}
          >
            <HelpCircle className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold leading-snug text-slate-800 sm:text-base">
            {item.question}
          </span>
        </div>
        <div
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-transform duration-300 ${
            open ? 'rotate-180 bg-sky-100 text-sky-600' : ''
          }`}
        >
          <ChevronDown className="h-4 w-4" />
        </div>
      </button>

      <div
        className={`grid transition-all duration-300 ease-in-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-slate-100 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-600 sm:p-5">
            <div className="flex gap-3">
              <span className="inline-block shrink-0 font-bold text-sky-600">Trả lời:</span>
              <div className="space-y-2 whitespace-pre-line">{item.answer}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FaqPage() {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({ question: '', askerName: '', askerEmail: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/public/faqs', { params: { page, limit: 10 } });
      setRows(data.data);
      setTotal(data.pagination.total);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/public/faqs', form);
      setSubmitted(true);
      setForm({ question: '', askerName: '', askerEmail: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Gửi câu hỏi thất bại, vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page min-h-scree block bg-slate-100/70 p-0">
      {/* Hero Banner Hỏi Đáp - Full Width Tràn Viền  container-page text-blue mt-2 block rounded-3xl border-2 bg-orange-100 p-2 pb-2*/}
      <section className="relative h-[336px] overflow-hidden bg-sky-600 py-4 text-white">
        {/* LỚP 1: Ảnh công ty gốc nằm ở dưới cùng bên phải (rõ nét 100%, không bị đổi màu) */}
        <div className="pointer-events-none absolute right-0 top-0 h-full w-[50%] select-none">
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
        <div className="container-page relative z-10 py-12">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3.5 py-1 text-xs font-bold text-amber-300 shadow-sm backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 animate-pulse text-amber-300" />
            <span>Tư vấn &amp; Giải đáp trực tuyến</span>
          </div>
          {/* Dải Ruy-băng Vàng Kim mang tinh thần Đại hội */}
          <div className="relative my-2">
            <div className="inline-block max-w-full rounded-r-2xl border-l-8 border-[#801B24] bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 px-8 py-4 shadow-2xl">
              <h1 className="font-display text-3xl font-black uppercase tracking-wide text-[#801B24] drop-shadow-sm sm:text-3xl">
                Hỏi Đáp &amp; Tư Vấn
              </h1>
            </div>
          </div>
          {/* <h1 className="font-display text-3xl font-black tracking-tight text-[#801B24] filter drop-shadow-[0_1px_8px_rgba(255,255,255,0.8)] sm:text-4xl ">
            Hỏi Đáp &amp; Tư Vấn
          </h1> */}
          <p className="mt-2.5 hidden max-w-2xl text-sm leading-relaxed text-sky-100/90 sm:text-base md:block">
            Tổng hợp các câu hỏi thường gặp về chế độ, chính sách lao động, bảo hiểm và hoạt động
            Công đoàn cơ sở.
          </p>
        </div>
      </section>
      {/* <div className="relative h-[336px] overflow-hidden bg-gradient-to-r from-[#00529C] via-[#0075D3] to-[#00A3FF] text-white shadow-lg">
        Quầng sáng & Họa tiết
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-amber-400/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-sky-300/30 blur-2xl" />
        <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-10">
          <svg viewBox="0 0 400 400" fill="none" className="h-full w-full">
            <circle
              cx="200"
              cy="200"
              r="180"
              stroke="white"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <circle cx="200" cy="200" r="130" stroke="white" strokeWidth="1.5" />
            <circle cx="200" cy="200" r="80" stroke="white" strokeWidth="2" />
          </svg>
        </div>

        <div className="container-page relative z-10 py-12">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3.5 py-1 text-xs font-bold text-amber-300 shadow-sm backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 animate-pulse text-amber-300" />
            <span>Tư vấn &amp; Giải đáp trực tuyến</span>
          </div>
          Dải Ruy-băng Vàng Kim mang tinh thần Đại hội
          <div className="relative my-2">
            <div className="inline-block max-w-full rounded-r-2xl border-l-8 border-[#801B24] bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 px-8 py-4 shadow-2xl">
              <h1 className="font-display text-3xl font-black uppercase tracking-wide text-[#801B24] drop-shadow-sm sm:text-3xl">
                Hỏi Đáp &amp; Tư Vấn
              </h1>
            </div>
          </div>
        
          <p className="mt-2.5 hidden max-w-2xl text-sm leading-relaxed text-sky-100/90 sm:text-base md:block">
            Tổng hợp các câu hỏi thường gặp về chế độ, chính sách lao động, bảo hiểm và hoạt động
            Công đoàn cơ sở.
          </p>
        </div>
      </div> */}

      {/* Thân trang: Bố cục 2 Cột */}
      <div className="container-page relative z-10 mt-2 p-0">
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-3">
          {/* Cột Trái (2/3): Danh sách Accordion Hỏi Đáp */}
          <div className="lg:col-span-2">
            <div className="mb-2 flex items-center justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <MessageCircleQuestion className="h-4 w-4 text-sky-600" />
                Câu hỏi phổ biến
              </span>
              <span className="rounded-md border border-sky-100 bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-700">
                {total} câu hỏi
              </span>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-slate-200/80 bg-white py-8 shadow-sm">
                <LoadingSpinner />
              </div>
            ) : rows.length === 0 ? (
              <div className="mt-2 rounded-2xl border border-slate-200 bg-white py-8 shadow-sm">
                <EmptyState title="Chưa có câu hỏi nào được công khai" icon={HelpCircle} />
              </div>
            ) : (
              <div className="space-y-3.5">
                {rows.map((f) => (
                  <AccordionItem key={f.id || f._id} item={f} />
                ))}
              </div>
            )}

            {/* Phân trang */}
            <div className="mt-1">
              <Pagination
                page={page}
                totalPages={Math.max(1, Math.ceil(total / 10))}
                onChange={setPage}
              />
            </div>
          </div>

          {/* Cột Phải (1/3): Form Đặt Câu Hỏi */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xl">
              <div className="mb-2 flex items-center gap-3 border-b border-slate-100 pb-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-white shadow-md shadow-sky-600/30">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-800">
                    Gửi câu hỏi mới
                  </h3>
                  <p className="text-sm text-slate-400">Công đoàn sẵn sàng hỗ trợ bạn</p>
                </div>
              </div>

              {submitted ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="mb-3 flex h-14 w-14 animate-bounce items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h4 className="text-base font-bold text-slate-800">Gửi thành công!</h4>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
                    Cảm ơn bạn. Câu hỏi đã được gửi tới Ban Chấp hành và sẽ được phản hồi trong thời
                    gian sớm nhất.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 transition-all hover:bg-slate-100"
                  >
                    Gửi câu hỏi khác
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-2">
                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-700">
                      Nội dung câu hỏi <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={4}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-800 transition-all placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10"
                      placeholder="Nhập chi tiết thắc mắc của bạn..."
                      value={form.question}
                      onChange={(e) => setForm({ ...form, question: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-700">Họ và tên</label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs text-slate-800 transition-all placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10"
                        placeholder="Nguyễn Văn A (Không bắt buộc)"
                        value={form.askerName}
                        onChange={(e) => setForm({ ...form, askerName: e.target.value })}
                      />
                    </div>
                  </div>
                  {/* 
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Email nhận phản hồi
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs text-slate-800 transition-all placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10"
                        placeholder="email@example.com (Không bắt buộc)"
                        value={form.askerEmail}
                        onChange={(e) => setForm({ ...form, askerEmail: e.target.value })}
                      />
                    </div>
                  </div> */}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 px-2 py-3 text-xs font-bold text-white shadow-md shadow-sky-600/25 transition-all hover:from-sky-500 hover:to-blue-500 active:scale-95 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? 'Đang gửi...' : 'Gửi câu hỏi ngay'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// import React, { useEffect, useState, useCallback } from 'react';
// import { ChevronDown, Send, HelpCircle, CheckCircle2 } from 'lucide-react';
// import api from '../../services/api';
// import { LoadingSpinner, EmptyState, Pagination } from '../../components/common/Feedback';

// function AccordionItem({ item }) {
//   const [open, setOpen] = useState(false);
//   return (
//     <div className="card overflow-hidden">
//       <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 p-4 text-left">
//         <span className="font-medium text-ink-800">{item.question}</span>
//         <ChevronDown className={`h-4 w-4 shrink-0 text-ink-400 transition-transform ${open ? 'rotate-180' : ''}`} />
//       </button>
//       {open && <div className="border-t border-line bg-ink-50 p-4 text-sm leading-relaxed text-ink-600">{item.answer}</div>}
//     </div>
//   );
// }

// export default function FaqPage() {
//   const [rows, setRows] = useState([]);
//   const [total, setTotal] = useState(0);
//   const [page, setPage] = useState(1);
//   const [loading, setLoading] = useState(true);
//   const [form, setForm] = useState({ question: '', askerName: '', askerEmail: '' });
//   const [submitting, setSubmitting] = useState(false);
//   const [submitted, setSubmitted] = useState(false);

//   const load = useCallback(async () => {
//     setLoading(true);
//     try {
//       const { data } = await api.get('/public/faqs', { params: { page, limit: 10 } });
//       setRows(data.data);
//       setTotal(data.pagination.total);
//     } finally { setLoading(false); }
//   }, [page]);

//   useEffect(() => { load(); }, [load]);

//   const submit = async (e) => {
//     e.preventDefault();
//     setSubmitting(true);
//     try {
//       await api.post('/public/faqs', form);
//       setSubmitted(true);
//       setForm({ question: '', askerName: '', askerEmail: '' });
//     } catch (err) {
//       // eslint-disable-next-line no-alert
//       alert(err.response?.data?.message || 'Gửi câu hỏi thất bại, vui lòng thử lại.');
//     } finally { setSubmitting(false); }
//   };

//   return (
//     <div className="container-page py-10">
//       <div className="mb-10">
//         <h1 className="font-display text-3xl font-extrabold text-ink-800">Hỏi đáp</h1>
//         <p className="mt-2 max-w-2xl text-ink-500">Những câu hỏi thường gặp về chế độ, chính sách và hoạt động Công đoàn.</p>
//       </div>

//       <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
//         <div className="lg:col-span-2">
//           {loading ? <LoadingSpinner /> : rows.length === 0 ? <EmptyState title="Chưa có câu hỏi nào được công khai" icon={HelpCircle} /> : (
//             <div className="space-y-3">
//               {rows.map((f) => <AccordionItem key={f._id} item={f} />)}
//             </div>
//           )}
//           <Pagination page={page} totalPages={Math.max(1, Math.ceil(total / 10))} onChange={setPage} />
//         </div>

//         <div>
//           <div className="card p-5">
//             <h3 className="font-display font-semibold text-ink-800">Gửi câu hỏi cho Công đoàn</h3>
//             {submitted ? (
//               <div className="mt-4 flex flex-col items-center gap-2 py-6 text-center">
//                 <CheckCircle2 className="h-9 w-9 text-green-500" />
//                 <p className="text-sm text-ink-600">Cảm ơn bạn. Câu hỏi đã được gửi và sẽ được trả lời sớm nhất.</p>
//                 <button onClick={() => setSubmitted(false)} className="btn-outline mt-2 text-xs">Gửi câu hỏi khác</button>
//               </div>
//             ) : (
//               <form onSubmit={submit} className="mt-4 space-y-3">
//                 <div>
//                   <label className="label">Câu hỏi của bạn</label>
//                   <textarea required className="textarea !min-h-[100px]" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
//                 </div>
//                 <div>
//                   <label className="label">Họ tên (không bắt buộc)</label>
//                   <input className="input" value={form.askerName} onChange={(e) => setForm({ ...form, askerName: e.target.value })} />
//                 </div>
//                 <div>
//                   <label className="label">Email nhận phản hồi (không bắt buộc)</label>
//                   <input type="email" className="input" value={form.askerEmail} onChange={(e) => setForm({ ...form, askerEmail: e.target.value })} />
//                 </div>
//                 <button disabled={submitting} className="btn-primary w-full">
//                   <Send className="h-4 w-4" /> {submitting ? 'Đang gửi...' : 'Gửi câu hỏi'}
//                 </button>
//               </form>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
