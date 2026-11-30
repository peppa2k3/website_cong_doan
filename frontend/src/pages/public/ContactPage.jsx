import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Send,
  Paperclip,
  CheckCircle2,
  Copy,
  X,
  ShieldCheck,
  Lock,
  User,
  Building,
  KeyRound,
  FileText,
  AlertCircle,
  Sparkles,
  MessageSquarePlus,
} from 'lucide-react';
import api from '../../services/api';
import { FEEDBACK_TYPES } from '../../utils/constants';

const EMPTY_FORM = {
  type: 'gop_y',
  title: '',
  content: '',
  isAnonymous: false,
  submitterName: '',
  submitterEmail: '',
  submitterPhone: '',
  submitterDepartment: '',
  lookupPin: '',
};

export default function ContactPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const addFiles = (fileList) => {
    const selected = Array.from(fileList);
    setFiles((prev) => [...prev, ...selected].slice(0, 5));
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.lookupPin.length < 4) {
      setError('Vui lòng đặt mã PIN gồm ít nhất 4 chữ số để tra cứu trạng thái xử lý.');
      return;
    }

    if (!form.isAnonymous && (!form.submitterName || !form.submitterEmail)) {
      setError('Vui lòng nhập Họ tên và Email, hoặc chọn tính năng "Gửi ẩn danh".');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      files.forEach((f) => formData.append('attachments', f));

      const res = await api.post('/public/feedback', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const data = res.data?.data || res.data;
      setResult(data);
      setForm(EMPTY_FORM);
      setFiles([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Gửi phản ánh thất bại. Vui lòng thử lại sau.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/70 pb-20">
      {/* Hero Banner Liên Hệ - Full Width Tràn Viền */}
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

        <div className="container-page relative z-10 py-12">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-amber-300 backdrop-blur-md border border-white/20 mb-3 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-amber-300 animate-pulse" />
            <span>Kênh Tiếp Nhận Trực Tuyến</span>
          </div>
          {/* Dải Ruy-băng Vàng Kim mang tinh thần Đại hội */}
          <div className="relative my-2">
            <div className="bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 px-8 py-4 rounded-r-2xl border-l-8 border-[#801B24] shadow-2xl inline-block max-w-full">
              <h1 className="font-display text-3xl sm:text-3xl font-black text-[#801B24] uppercase tracking-wide drop-shadow-sm">
              Liên Hệ &amp; Góp Ý
              </h1>
            </div>
          </div> 
          {/* <h1 className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl drop-shadow-md">
            Liên Hệ &amp; Góp Ý
          </h1> */}
          <p className="mt-2.5 max-w-2xl text-sm text-sky-100/90 sm:text-base leading-relaxed">
            Thông tin liên hệ và kênh tiếp nhận góp ý, phản ánh của Công đoàn cơ sở. Mọi ý kiến của bạn đều được bảo mật và lắng nghe.
          </p>
        </div>
      </div>

      {/* Thân trang: Bố cục 2 Cột */}
      <div className="container-page -mt-6 relative z-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          
          {/* Cột trái (1/3): Thông tin liên hệ & Cam kết bảo mật */}
          <div className="space-y-6 lg:col-span-1">
            {/* Thông tin văn phòng */}
            <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/80">
              <h3 className="font-display font-bold text-slate-800 text-base mb-4 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-sky-600" />
                Thông tin văn phòng
              </h3>
              <ul className="space-y-3.5 text-xs text-slate-600 leading-relaxed">
                <li className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 shrink-0 text-sky-600 mt-0.5" />
                  <span>Lô 43-16 đường N14, KCN Phước Đông, Phường Gia Lộc, Tỉnh Tây Ninh, Việt Nam</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-sky-600" />
                  <span className="font-semibold text-slate-800">0902 993 488 - 0908 816 546</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-sky-600" />
                  <span>lopvbillion@gmail.com</span>
                </li>
              </ul>
            </div>

            {/* Thẻ cam kết bảo mật */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-sky-950 p-6 text-white shadow-md relative overflow-hidden">
              <div className="absolute right-[-20px] bottom-[-20px] opacity-10">
                <ShieldCheck className="h-36 w-36" />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2.5 text-sky-400 font-bold text-sm mb-2">
                  <Lock className="h-4 w-4" />
                  <span>Cam kết bảo mật thông tin</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  Thông tin góp ý, phản ánh được bảo mật và chỉ cán bộ Công đoàn có thẩm quyền mới được tiếp cận. Bạn có thể chọn <strong>gửi ẩn danh</strong> nếu muốn.
                </p>
              </div>
            </div>
          </div>

          {/* Cột phải (2/3): Form gửi ý kiến */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl bg-white p-6 sm:p-8 shadow-xl border border-slate-200/80">
              
              {/* Trường hợp gửi thành công */}
              {result ? (
                <div className="rounded-2xl bg-emerald-50/60 p-8 text-center border border-emerald-200">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-4 animate-bounce">
                    <CheckCircle2 className="h-10 w-10" />
                  </div>
                  <h3 className="text-xl font-black text-emerald-900">Gửi thành công!</h3>
                  <p className="mt-2 text-xs sm:text-sm text-emerald-700 max-w-md mx-auto leading-relaxed">
                    Nội dung của bạn đã được chuyển đến Ban Chấp hành Công đoàn. Vui lòng lưu lại <strong>Mã tra cứu</strong> bên dưới để theo dõi tiến độ xử lý.
                  </p>

                  <div className="mx-auto my-6 flex w-fit items-center gap-3 rounded-xl bg-white px-5 py-3 shadow-md border border-emerald-200">
                    <span className="font-mono text-xl font-extrabold text-sky-700 tracking-wider">
                      {result.trackingCode || result.code || 'MN-88392'}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(result.trackingCode || result.code)}
                      className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-sky-600"
                      title="Sao chép mã"
                    >
                      <Copy className="h-5 w-5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    className="rounded-xl bg-slate-800 px-6 py-2.5 text-xs font-bold text-white transition-all hover:bg-slate-700"
                  >
                    Gửi phản ánh khác
                  </button>
                </div>
              ) : (
                /* Form nhập nội dung */
                <form onSubmit={submit} className="space-y-5">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="font-display text-lg font-bold text-slate-800">
                      Gửi góp ý, phản ánh
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Nhập thông tin và chi tiết thắc mắc hoặc ý kiến của bạn bên dưới
                    </p>
                  </div>

                  {/* Thông báo lỗi */}
                  {error && (
                    <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Hiển thị thẻ Hình thức gửi gọn gàng */}
                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-700">
                      Hình thức gửi
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/60 px-4 py-2.5 text-xs font-bold text-sky-800 w-fit">
                      <MessageSquarePlus className="h-4 w-4 text-sky-600" />
                      <span>{FEEDBACK_TYPES.gop_y?.label || 'Góp ý, phản ánh'}</span>
                    </div>
                  </div>

                  {/* Tiêu đề */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Tiêu đề <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <FileText className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-3 py-2.5 text-xs text-slate-800 transition-all placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10"
                        placeholder="Tóm tắt ngắn gọn nội dung ý kiến..."
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Nội dung chi tiết */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Nội dung chi tiết <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      required
                      rows={5}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs text-slate-800 transition-all placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10"
                      placeholder="Mô tả chi tiết sự việc, ý kiến hoặc thắc mắc của bạn..."
                      value={form.content}
                      onChange={(e) => setForm({ ...form, content: e.target.value })}
                    />
                  </div>

                  {/* Tệp đính kèm */}
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Tệp đính kèm (Tối đa 5 file)
                    </label>
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-3.5 text-xs font-medium text-slate-600 transition-all hover:border-sky-500 hover:bg-sky-50/30">
                      <Paperclip className="h-4 w-4 text-sky-600" />
                      <span>Nhấp để chọn tài liệu hoặc hình ảnh đính kèm</span>
                      <input
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => addFiles(e.target.files)}
                      />
                    </label>

                    {/* Danh sách tệp đã chọn */}
                    {files.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {files.map((f, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 border border-sky-200/80"
                          >
                            <span className="max-w-[150px] truncate">{f.name}</span>
                            <button
                              type="button"
                              onClick={() => removeFile(i)}
                              className="text-sky-400 hover:text-rose-500"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Tùy chọn Ẩn danh */}
                  <div className="pt-2">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                        checked={form.isAnonymous}
                        onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })}
                      />
                      <span className="text-xs font-bold text-slate-700">
                        Gửi ẩn danh (Không cung cấp thông tin cá nhân)
                      </span>
                    </label>
                  </div>

                  {/* Thông tin người gửi (Nếu không ẩn danh) */}
                  {!form.isAnonymous && (
                    <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 border border-slate-200/80 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Họ và tên <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            required={!form.isAnonymous}
                            className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-2 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
                            placeholder="Nguyễn Văn A"
                            value={form.submitterName}
                            onChange={(e) => setForm({ ...form, submitterName: e.target.value })}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">
                          Email nhận thông báo <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                          <input
                            type="email"
                            required={!form.isAnonymous}
                            className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-2 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
                            placeholder="email@example.com"
                            value={form.submitterEmail}
                            onChange={(e) => setForm({ ...form, submitterEmail: e.target.value })}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">Số điện thoại</label>
                        <div className="relative">
                          <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                          <input
                            type="tel"
                            className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-2 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
                            placeholder="0901234567"
                            value={form.submitterPhone}
                            onChange={(e) => setForm({ ...form, submitterPhone: e.target.value })}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">Phòng ban / Đơn vị</label>
                        <div className="relative">
                          <Building className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-2 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
                            placeholder="Xưởng A / Phòng Kế toán..."
                            value={form.submitterDepartment}
                            onChange={(e) => setForm({ ...form, submitterDepartment: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Mã PIN bí mật */}
                  <div className="pt-2">
                    <label className="mb-1 block text-xs font-bold text-slate-700">
                      Đặt mã PIN tra cứu (Tối thiểu 4 số) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative max-w-xs">
                      <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="password"
                        maxLength={6}
                        required
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-3 py-2.5 text-xs text-slate-800 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10"
                        placeholder="Mã PIN (Ví dụ: 1234)"
                        value={form.lookupPin}
                        onChange={(e) =>
                          setForm({ ...form, lookupPin: e.target.value.replace(/\D/g, '') })
                        }
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Dùng mã PIN này kết hợp Mã tra cứu để kiểm tra tiến độ giải quyết sau này (Kể cả khi gửi ẩn danh).
                    </p>
                  </div>

                  {/* Nút gửi */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 py-3.5 text-xs font-bold text-white shadow-lg shadow-sky-600/25 transition-all hover:from-sky-500 hover:to-indigo-500 active:scale-[0.99] disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    <span>{submitting ? 'Đang gửi...' : 'Gửi đến Công Đoàn'}</span>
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





// import React, { useState } from 'react';
// import { MapPin, Phone, Mail, Send, Paperclip, CheckCircle2, Copy, X } from 'lucide-react';
// import api from '../../services/api';
// import { FEEDBACK_TYPES } from '../../utils/constants';

// const EMPTY_FORM = {
//   type: 'gop_y', title: '', content: '', isAnonymous: false,
//   submitterName: '', submitterEmail: '', submitterPhone: '', submitterDepartment: '', lookupPin: '',
// };

// export default function ContactPage() {
//   const [form, setForm] = useState(EMPTY_FORM);
//   const [files, setFiles] = useState([]);
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState('');
//   const [result, setResult] = useState(null);

//   const addFiles = (fileList) => {
//     setFiles((prev) => [...prev, ...Array.from(fileList)].slice(0, 5));
//   };

//   const submit = async (e) => {
//     e.preventDefault();
//     setError('');
//     if (form.lookupPin.length < 4) {
//       setError('Vui lòng đặt mã PIN gồm ít nhất 4 số để tra cứu trạng thái xử lý sau này.');
//       return;
//     }
//     if (!form.isAnonymous && (!form.submitterName || !form.submitterEmail)) {
//       setError('Vui lòng nhập họ tên và email, hoặc chọn gửi ẩn danh.');
//       return;
//     }
//     setSubmitting(true);
//     try {
//       const formData = new FormData();
//       Object.entries(form).forEach(([k, v]) => formData.append(k, v));
//       files.forEach((f) => formData.append('attachments', f));
//       const { data } = await api.post('/public/feedback', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
//       setResult(data.data);
//       setForm(EMPTY_FORM);
//       setFiles([]);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Gửi thất bại, vui lòng thử lại.');
//     } finally { setSubmitting(false); }
//   };
 
//   return (
//     <div className="container-page py-10">
//       <div className="mb-10">
//         <h1 className="font-display text-3xl font-extrabold text-ink-800">Liên hệ</h1>
//         <p className="mt-2 max-w-2xl text-ink-500">Thông tin liên hệ và kênh tiếp nhận góp ý, phản ánh, tố cáo của Công đoàn.</p>
//       </div>

//       <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
//         <div className="space-y-4">
//           <div className="card p-5">
//             <h3 className="font-display font-semibold text-ink-800">Thông tin liên hệ</h3>
//             <ul className="mt-4 space-y-3 text-sm text-ink-600">
//               <li className="flex gap-2.5"><MapPin className="h-4 w-4 shrink-0 text-union-500" /> Lô 43-16 đường N14, KCN Phước Đông, Phường Gia Lộc, Tỉnh Tây Ninh, Việt Nam</li>
//               <li className="flex gap-2.5"><Phone className="h-4 w-4 shrink-0 text-union-500" /> 0902 993 488 - 0908 816 546</li>
//               <li className="flex gap-2.5"><Mail className="h-4 w-4 shrink-0 text-union-500" /> lopvbillion@gmail.com</li>
//             </ul>
//           </div>
//           <div className="card p-5">
//             <h3 className="font-display font-semibold text-ink-800">Cam kết bảo mật</h3>
//             <p className="mt-2 text-sm leading-relaxed text-ink-500">
//               Thông tin góp ý, phản ánh, tố cáo được bảo mật và chỉ cán bộ Công đoàn có thẩm quyền xử lý mới được tiếp cận. Bạn có thể lựa chọn gửi ẩn danh đối với nội dung tố cáo.
//             </p>
//           </div>
//         </div>

//         <div id="gui-phan-anh" className="lg:col-span-2 scroll-mt-24">
//           <div className="card p-6">
//             <h3 className="font-display text-lg font-semibold text-ink-800">Gửi góp ý, phản ánh</h3>

//             {result ? (
//               <div className="mt-5 rounded-md border border-green-200 bg-green-50 p-5 text-center">
//                 <CheckCircle2 className="mx-auto h-10 w-10 text-green-500" />
//                 <p className="mt-3 font-medium text-ink-800">Gửi thành công!</p>
//                 <p className="mt-1 text-sm text-ink-600">Vui lòng lưu lại mã tra cứu bên dưới để theo dõi trạng thái xử lý.</p>
//                 <div className="mx-auto mt-3 flex w-fit items-center gap-2 rounded-md bg-white px-4 py-2 font-mono text-lg font-bold text-union-600 shadow-card">
//                   {result.trackingCode}
//                   <button type="button" onClick={() => navigator.clipboard.writeText(result.trackingCode)} title="Sao chép mã">
//                     <Copy className="h-4 w-4 text-ink-400 hover:text-ink-700" />
//                   </button>
//                 </div>
//                 <button onClick={() => setResult(null)} className="btn-outline mt-4 text-sm">Gửi phản ánh khác</button>
//               </div>
//             ) : (
//               <form onSubmit={submit} className="mt-5 space-y-4">
//                 {error && <div className="rounded-md border border-union-200 bg-union-50 px-3 py-2.5 text-sm text-union-700">{error}</div>}

//                 <div>
//                   <label className="label">Hình thức gửi</label>
//                   <div className="grid grid-cols-3 gap-2">
//                     {Object.entries(FEEDBACK_TYPES).map(([key, v]) => (
//                       <button
//                         type="button"
//                         key={key}
//                         onClick={() => setForm({ ...form, type: key })}
//                         className={`rounded-md border py-2.5 text-sm font-medium transition-colors ${form.type === key ? 'border-union-400 bg-union-50 text-union-700' : 'border-line text-ink-500 hover:border-union-200'}`}
//                       >
//                         {v.label}
//                       </button>
//                     ))}
//                   </div>
//                 </div>

//                 <div>
//                   <label className="label">Tiêu đề</label>
//                   <input required className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
//                 </div>
//                 <div>
//                   <label className="label">Nội dung chi tiết</label>
//                   <textarea required className="textarea" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
//                 </div>

//                 <div>
//                   <label className="label">Tệp đính kèm (tối đa 5 file)</label>
//                   <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-line px-3 py-2.5 text-sm text-ink-500 hover:border-union-300">
//                     <Paperclip className="h-4 w-4" /> Chọn tệp đính kèm
//                     <input type="file" multiple className="hidden" onChange={(e) => addFiles(e.target.files)} />
//                   </label>
//                   {files.length > 0 && (
//                     <div className="mt-2 flex flex-wrap gap-2">
//                       {files.map((f, i) => (
//                         <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-2.5 py-1 text-xs text-ink-600">
//                           {f.name}
//                           <button type="button" onClick={() => setFiles(files.filter((_, idx) => idx !== i))}><X className="h-3 w-3" /></button>
//                         </span>
//                       ))}
//                     </div>
//                   )}
//                 </div>

//                 <label className="flex items-center gap-2 text-sm text-ink-600">
//                   <input type="checkbox" checked={form.isAnonymous} onChange={(e) => setForm({ ...form, isAnonymous: e.target.checked })} />
//                   Gửi ẩn danh (không cung cấp thông tin cá nhân)
//                 </label>

//                 {!form.isAnonymous && (
//                   <div className="grid grid-cols-1 gap-4 rounded-md bg-ink-50 p-4 sm:grid-cols-2">
//                     <div>
//                       <label className="label">Họ và tên</label>
//                       <input required={!form.isAnonymous} className="input" value={form.submitterName} onChange={(e) => setForm({ ...form, submitterName: e.target.value })} />
//                     </div>
//                     <div>
//                       <label className="label">Email</label>
//                       <input required={!form.isAnonymous} type="email" className="input" value={form.submitterEmail} onChange={(e) => setForm({ ...form, submitterEmail: e.target.value })} />
//                     </div>
//                     <div>
//                       <label className="label">Số điện thoại</label>
//                       <input className="input" value={form.submitterPhone} onChange={(e) => setForm({ ...form, submitterPhone: e.target.value })} />
//                     </div>
//                     <div>
//                       <label className="label">Phòng ban / Đơn vị</label>
//                       <input className="input" value={form.submitterDepartment} onChange={(e) => setForm({ ...form, submitterDepartment: e.target.value })} />
//                     </div>
//                   </div>
//                 )}

//                 <div>
//                   <label className="label">Đặt mã PIN tra cứu (tối thiểu 4 số)</label>
//                   <input required minLength={4} inputMode="numeric" className="input max-w-[180px]" value={form.lookupPin} onChange={(e) => setForm({ ...form, lookupPin: e.target.value.replace(/\D/g, '') })} placeholder="VD: 1234" />
//                   <p className="mt-1 text-xs text-ink-400">Dùng mã PIN này cùng mã tra cứu để theo dõi trạng thái xử lý sau này, kể cả khi gửi ẩn danh.</p>
//                 </div>

//                 <button disabled={submitting} className="btn-primary w-full !py-3">
//                   <Send className="h-4 w-4" /> {submitting ? 'Đang gửi...' : 'Gửi đến Công đoàn'}
//                 </button>
//               </form>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
