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
  FileText,
  AlertCircle,
  Sparkles,
  MessageSquarePlus,
} from 'lucide-react';
import api from '../../services/api';
import { FEEDBACK_TYPES } from '../../utils/constants';
import BillionMap from '../../components/public/BillionMap';

const EMPTY_FORM = {
  type: 'gop_y',
  title: '',
  content: '',
  submitterName: '',
  submitterEmployeeCode: '',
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

    if (!form.submitterName.trim() || !form.submitterEmployeeCode.trim()) {
      setError('Vui lòng nhập họ tên và mã nhân viên.');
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
    <div className="container-page min-h-screen bg-slate-100/70 p-0">
      {/* Hero Banner Liên Hệ - Full Width Tràn Viền */}{' '}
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
        <div className="container-page relative z-10 py-2 md:py-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-yellow-300/60 bg-yellow-400/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-yellow-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Kênh Tiếp Nhận Trực Tuyến</span>
          </div>
          {/* Dải Ruy-băng Vàng Kim mang tinh thần Đại hội */}
          <div className="relative my-2">
            <div className="inline-block max-w-full rounded-r-2xl border-l-8 border-[#801B24] bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 px-8 py-4 shadow-2xl">
              <h1 className="font-display text-2xl font-black uppercase tracking-wide text-[#801B24] drop-shadow-sm sm:text-3xl">
                Liên Hệ &amp; Góp Ý
              </h1>
            </div>
          </div>
          {/* <h1 className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl drop-shadow-md">
            Liên Hệ &amp; Góp Ý
          </h1> */}
          <p className="mt-2.5 hidden max-w-2xl text-sm leading-relaxed text-sky-100/90 sm:hidden sm:text-base md:block">
            Thông tin liên hệ và kênh tiếp nhận góp ý, phản ánh của Công đoàn. Mọi ý kiến của bạn
            đều được bảo mật và lắng nghe.
          </p>{' '}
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
          {/* <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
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
          </div> */}
        </div>
      </section>
      {/* Thân trang: Bố cục 2 Cột */}
      <div className="container-page relative z-10 mt-2 p-0">
        <div className="grid grid-cols-1 gap-2 lg:grid-cols-3">
          {/* Cột trái (1/3): Thông tin liên hệ & Cam kết bảo mật */}
          <div className="space-y-2 lg:col-span-1">
            {/* Thông tin văn phòng */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <h3 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-slate-800">
                <MapPin className="h-5 w-5 text-sky-600" />
                Thông tin văn phòng
              </h3>
              <ul className="space-y-3.5 text-xs leading-relaxed text-slate-600">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                  <span>
                    Lô 43-16 đường N14, KCN Phước Đông, Phường Gia Lộc, Tỉnh Tây Ninh, Việt Nam
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-sky-600" />
                  <span className="font-semibold text-slate-800">0902 993 488 - 0908 816 546</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-sky-600" />
                  <span>info-cdcs@billion.com.vn</span>
                </li>
              </ul>
            </div>

            {/* Thẻ cam kết bảo mật */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 to-sky-950 p-4 text-white shadow-md">
              <div className="absolute bottom-[-20px] right-[-20px] opacity-10">
                <ShieldCheck className="h-36 w-36" />
              </div>
              <div className="relative z-10">
                <div className="mb-2 flex items-center gap-2.5 text-sm font-bold text-sky-400">
                  <Lock className="h-4 w-4" />
                  <span>Cam kết bảo mật thông tin</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  Thông tin góp ý, phản ánh được bảo mật và chỉ cán bộ Công đoàn có thẩm quyền mới
                  được tiếp cận. Hãy giữ riêng mã tra cứu của bạn.
                </p>
              </div>
            </div>
          </div>

          {/* Cột phải (2/3): Form gửi ý kiến */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xl sm:p-6">
              {/* Trường hợp gửi thành công */}
              {result ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 animate-bounce items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="h-10 w-10" />
                  </div>
                  <h3 className="text-xl font-black text-emerald-900">Gửi thành công!</h3>
                  <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-emerald-700 sm:text-sm">
                    Nội dung của bạn đã được chuyển đến Ban Chấp hành Công đoàn. Vui lòng lưu lại{' '}
                    <strong>Mã tra cứu</strong> bên dưới để theo dõi tiến độ xử lý.
                  </p>

                  <div className="mx-auto my-6 flex w-fit max-w-full items-center gap-3 rounded-xl border border-emerald-200 bg-white px-5 py-3 shadow-md">
                    <span className="min-w-0 break-all font-mono text-base font-extrabold text-sky-700">
                      {result.trackingCode}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        navigator.clipboard.writeText(result.trackingCode || result.code)
                      }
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
                <form onSubmit={submit} className="space-y-2">
                  <div className="border-b border-slate-100 pb-2">
                    <h3 className="font-display text-lg font-bold text-slate-800">
                      Gửi góp ý, phản ánh
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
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
                  {/* <div>
                    <label className="mb-2 block text-xs font-bold text-slate-700">
                      Hình thức gửi
                    </label>
                    <div className="flex w-fit items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/60 px-4 py-2.5 text-xs font-bold text-sky-800">
                      <MessageSquarePlus className="h-4 w-4 text-sky-600" />
                      <span>{FEEDBACK_TYPES.gop_y?.label || 'Góp ý, phản ánh'}</span>
                    </div>
                  </div> */}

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
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-3 text-xs text-slate-800 transition-all placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-sky-500/10"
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

                  <div>
                    <label className="label" htmlFor="lookup-pin">PIN tra cứu (6–12 chữ số) *</label>
                    <input id="lookup-pin" type="password" inputMode="numeric" autoComplete="new-password" required pattern="[0-9]{6,12}" maxLength={12} className="input" value={form.lookupPin}
                      onChange={e => setForm({ ...form, lookupPin: e.target.value })} />
                    <p className="text-xs text-slate-500">Hãy nhớ PIN và giữ bí mật để tra cứu phản hồi sau này.</p>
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
                            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200/80 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700"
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

                  <div className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200/80 bg-slate-50 p-2 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Họ và tên <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          required
                          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
                          placeholder="Nguyễn Văn A"
                          value={form.submitterName}
                          onChange={(e) => setForm({ ...form, submitterName: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Mã nhân viên <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          required
                          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
                          placeholder="Ví dụ: NV00123"
                          value={form.submitterEmployeeCode}
                          onChange={(e) =>
                            setForm({ ...form, submitterEmployeeCode: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Số điện thoại (không bắt buộc)
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                          type="tel"
                          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
                          placeholder="0901234567"
                          value={form.submitterPhone}
                          onChange={(e) => setForm({ ...form, submitterPhone: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-bold text-slate-700">
                        Phòng ban / Đơn vị (không bắt buộc)
                      </label>
                      <div className="relative">
                        <Building className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
                          placeholder="Xưởng A / Phòng Kế toán..."
                          value={form.submitterDepartment}
                          onChange={(e) =>
                            setForm({ ...form, submitterDepartment: e.target.value })
                          }
                        />
                      </div>
                    </div>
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
      <div className="mt-2 rounded-2xl bg-green-200 p-2">
        <BillionMap />
      </div>
    </div>
  );
}
