import React from 'react';
import {
  HeartHandshake,
  Scale,
  Users,
  Trophy,
  Target,
  History,
  ShieldCheck,
  Award,
  Sparkles,
  CheckCircle2,
  Landmark,
  MessagesSquare,
  HandHeart,
  Megaphone,
  UserPlus,
  HardHat,
  ClipboardCheck,
  Wallet,
} from 'lucide-react';
import UnionSeal from '../../components/common/UnionSeal';
import BannerSlider from '../../components/public/BannerSlider';

// const FUNCTIONS = [
//   {
//     icon: HeartHandshake,
//     title: 'Chăm lo đời sống',
//     desc: 'Chăm lo đời sống vật chất, tinh thần, tổ chức thăm hỏi, hỗ trợ đoàn viên khó khăn.',
//     color: 'from-amber-500 to-orange-500',
//   },
//   {
//     icon: Scale,
//     title: 'Bảo vệ quyền lợi',
//     desc: 'Đại diện thương lượng thỏa ước lao động, bảo vệ quyền lợi hợp pháp, chính đáng.',
//     color: 'from-sky-500 to-blue-600',
//   },
//   {
//     icon: Users,
//     title: 'Xây dựng đoàn kết',
//     desc: 'Tuyên truyền, vận động, tổ chức các phong trào thi đua lao động giỏi, lao động sáng tạo.',
//     color: 'from-emerald-400 to-teal-500',
//   },
//   {
//     icon: Trophy,
//     title: 'Giám sát, phản biện',
//     desc: 'Tham gia quản lý, giám sát thực hiện chế độ chính sách, an toàn vệ sinh lao động.',
//     color: 'from-indigo-500 to-sky-600',
//   },
// ];

const FUNCTIONS = [
  {
    icon: Users,
    title: 'Đại diện người lao động',
    desc: 'Đại diện tiếng nói của đoàn viên, người lao động trong quan hệ lao động và các vấn đề liên quan.',
    color: 'from-sky-500 to-blue-600',
  },
  {
    icon: HeartHandshake,
    title: 'Chăm lo đời sống',
    desc: 'Quan tâm đời sống vật chất, tinh thần, phúc lợi và hỗ trợ đoàn viên, người lao động.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: ShieldCheck,
    title: 'Bảo vệ quyền lợi',
    desc: 'Bảo vệ quyền và lợi ích hợp pháp, chính đáng của đoàn viên và người lao động.',
    color: 'from-emerald-400 to-teal-500',
  },
  {
    icon: Landmark,
    title: 'Tham gia quản lý',
    desc: 'Tham gia xây dựng quan hệ lao động hài hòa, ổn định và tiến bộ tại doanh nghiệp.',
    color: 'from-indigo-500 to-violet-600',
  },
];

const DUTIES = [
  {
    icon: MessagesSquare,
    title: 'Đối thoại, thương lượng',
    desc: 'Tham gia đối thoại với người sử dụng lao động, thương lượng và giám sát thực hiện thỏa ước lao động tập thể.',
    color: 'from-rose-500 to-pink-600',
  },
  {
    icon: HandHeart,
    title: 'Chăm lo đoàn viên',
    desc: 'Tổ chức thăm hỏi, hỗ trợ đoàn viên có hoàn cảnh khó khăn, chăm lo đời sống và các hoạt động phúc lợi.',
    color: 'from-yellow-400 to-amber-500',
  },
  {
    icon: Megaphone,
    title: 'Tuyên truyền, giáo dục',
    desc: 'Tuyên truyền chủ trương của Đảng, chính sách pháp luật của Nhà nước và nâng cao nhận thức cho người lao động.',
    color: 'from-lime-500 to-green-600',
  },
  {
    icon: Trophy,
    title: 'Tổ chức phong trào thi đua',
    desc: 'Phát động phong trào lao động giỏi, lao động sáng tạo, khuyến khích sáng kiến và nâng cao năng suất lao động.',
    color: 'from-cyan-400 to-sky-500',
  },
  {
    icon: UserPlus,
    title: 'Phát triển đoàn viên',
    desc: 'Tuyên truyền, vận động người lao động gia nhập Công đoàn, xây dựng tổ chức Công đoàn cơ sở vững mạnh.',
    color: 'from-fuchsia-500 to-pink-600',
  },
  {
    icon: HardHat,
    title: 'An toàn, vệ sinh lao động',
    desc: 'Tham gia giám sát việc thực hiện quy định về an toàn, vệ sinh lao động, góp phần bảo vệ sức khỏe người lao động.',
    color: 'from-red-500 to-orange-600',
  },
  {
    icon: ClipboardCheck,
    title: 'Kiểm tra, giám sát',
    desc: 'Giám sát việc thực hiện chế độ, chính sách về tiền lương, bảo hiểm, thời giờ làm việc và quyền lợi người lao động.',
    color: 'from-teal-400 to-emerald-600',
  },
  {
    icon: Wallet,
    title: 'Quản lý tài chính',
    desc: 'Quản lý và sử dụng tài chính, tài sản Công đoàn đúng quy định, công khai và minh bạch.',
    color: 'from-purple-400 to-fuchsia-600',
  },
];

const HIGHLIGHTS = [
  'Đại diện & Bảo vệ quyền, lợi ích hợp pháp',
  'Môi trường làm việc an toàn, văn minh',
  'Hoạt động văn hóa, thể thao sôi nổi',
  'Hỗ trợ & Đồng hành cùng người lao động',
];
const banners = [
  {
    _id: 'nguoi-cong-doan',
    imageUrl: '/daihoi2025.jpg',
    title: '',
  },
];

export default function AboutPage() {
  return (
    <div className="container-page bg-sky-50/60 p-0 font-sans text-slate-800">
      {/* 1. HERO BANNER: Tone Xanh Da Trời Tươi Sáng + Kính Mờ 
     container-page text-blue mt-2 block rounded-xl border-2 bg-orange-100 p-2 pb-2 */}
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

        <div className="container-page relative mx-auto px-4">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Cột trái: Văn bản & Thẻ chỉ số Kính Mờ */}
            <div className="space-y-5 pl-4 text-center lg:col-span-7 lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-yellow-300/60 bg-yellow-400/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-yellow-200 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Cổng thông tin chính thức</span>
              </div>

              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {/* Dải Ruy-băng Vàng Kim mang tinh thần Đại hội */}
                <div className="relative my-2">
                  <div className="inline-block max-w-full rounded-r-2xl border-l-8 border-[#801B24] bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 px-8 py-4 shadow-2xl">
                    <h1 className="font-display text-2xl font-black uppercase tracking-wide text-[#801B24] drop-shadow-sm sm:text-2xl">
                      CÔNG ĐOÀN CƠ SỞ <br></br>
                      CÔNG TY TNHH BILLION INDUSTRIAL VIỆt NAM
                    </h1>
                  </div>
                </div>
                {/* Chữ màu Đỏ Đô + Hiệu ứng bóng sáng mịn làm đệm nền */}
                {/* <span className="text-[#801B24] filter drop-shadow-[0_1px_8px_rgba(255,255,255,0.8)]">
                  CÔNG ĐOÀN CƠ SỞ
                </span>  */}

                {/* <span className="text-amber-300 drop-shadow-md">
                  CÔNG TY BILLION VN
                </span> */}
              </h1>

              <p className="hidden max-w-2xl text-sm leading-relaxed text-sky-100 sm:text-base md:block">
                Mái nhà chung ấm áp của người lao động — Nơi kết nối, bảo vệ quyền, lợi ích chính
                đáng và đồng hành cùng sự phát triển bền vững của doanh nghiệp.
              </p>

              {/* Thẻ Kính Mờ */}
              <div className="grid grid-cols-2 gap-3 pt-0 sm:grid-cols-3">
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
          </div>
        </div>
      </section>
      {/* container-page text-blue mt-2 block rounded-xl border-2 bg-orange-100 p-2 pb-2 */}
      <div className="container-page mt-2 block p-1 pb-4 sm:hidden">
        <BannerSlider banners={banners} />
      </div>
      {/* 2. KHỐI QUÁ TRÌNH HÌNH THÀNH & TẦM NHÌN */}
      <section className="container-page relative z-10 mx-auto mt-0 p-1">
        <div className="grid grid-cols-1 gap-3 p-0 md:grid-cols-2">
          <div className="group rounded-xl border border-sky-100 bg-white p-7 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
            <div className="flex items-center gap-3 border-b border-sky-50 pb-0">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500 text-white shadow-md shadow-sky-500/20">
                <History className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Quá trình hình thành
                </h2>
                <p className="text-xs font-medium text-sky-600">Lịch sử & Phát triển</p>
              </div>
            </div>
            <p className="mt-2 text-justify text-sm leading-relaxed text-slate-600">
              Công đoàn cơ sở công ty TNHH Billion Industrial Việt Nam thành lập ngày 08/04/2019
              nhằm tập hợp, đoàn kết đội ngũ người lao động; đóng vai trò làm cầu nối vững chắc giữa
              người lao động và Ban Giám đốc, đảm bảo mối quan hệ lao động hài hòa, tiến bộ và ổn
              định.
            </p>
          </div>

          <div className="group rounded-xl border border-sky-100 bg-white p-7 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
            <div className="flex items-center gap-3 border-b border-sky-50 pb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500 text-white shadow-md shadow-red-500/20">
                <Target className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Tầm nhìn & Sứ mệnh
                </h2>
                <p className="text-xs font-medium text-red-500">Mục tiêu chiến lược</p>
              </div>
            </div>
            <p className="mt-0 text-justify text-sm leading-relaxed text-slate-600">
              Xây dựng tổ chức Công đoàn hiện đại, vững mạnh, lấy đoàn viên làm trung tâm. Không
              ngừng đổi mới phương thức hoạt động để đại diện, chăm lo thiết thực và bảo vệ quyền,
              lợi ích chính đáng cho toàn thể công nhân viên.
            </p>
          </div>
        </div>
      </section>

      {/* 3. KHỐI BANNER CHIẾN LƯỢC: Tone Xanh Da Trời Đậm */}
      <section className="container-page mx-auto mt-1 p-1">
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 p-4 text-white shadow-xl sm:p-6">
          <div className="absolute -bottom-10 -right-10 h-64 w-64 rounded-full bg-yellow-400/20 blur-3xl"></div>

          <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow">
                <ShieldCheck className="h-4 w-4" /> Cam kết hành động
              </div>
              <h3 className="font-display text-2xl font-bold sm:text-3xl">
                Vì lợi ích hợp pháp & Đời sống tốt đẹp cho Đoàn viên
              </h3>
              <p className="text-sm leading-relaxed text-sky-100">
                Chúng tôi luôn sẵn sàng tiếp nhận, lắng nghe ý kiến phản ánh và đồng hành cùng bạn
                trong mọi tình huống tại doanh nghiệp.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-5">
              {HIGHLIGHTS.map((text, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 rounded-xl border border-white/20 bg-white/15 p-3 text-xs font-medium text-white backdrop-blur-md"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-yellow-300" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. KHỐI CHỨC NĂNG & NHIỆM VỤ */}
      <section className="container-page mx-auto mt-2 p-1 pb-2">
        <div className="space-y-2 text-center">
          <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">Chức năng</h2>
          <div className="mx-auto h-1.5 w-20 rounded-full bg-gradient-to-r from-sky-400 to-blue-600"></div>
        </div>

        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {FUNCTIONS.map((f) => (
            <div
              key={f.title}
              className="group relative overflow-hidden rounded-xl border border-sky-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-transparent hover:shadow-xl"
            >
              <div
                className={`absolute left-0 right-0 top-0 h-1.5 bg-gradient-to-r ${f.color}`}
              ></div>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${f.color} text-white shadow-md`}
              >
                <f.icon className="h-6 w-6" />
              </div>

              <h3 className="mt-5 font-display text-base font-bold text-slate-900 transition-colors group-hover:text-sky-600">
                {f.title}
              </h3>

              <p className="mt-2 text-xs font-medium leading-relaxed text-slate-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
      {/* 4. KHỐI CHỨC NĂNG & NHIỆM VỤ */}
      <section className="container-page mx-auto mt-0 p-1 pb-2">
        <div className="space-y-2 text-center">
          <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Nhiệm vụ chính
          </h2>
          <div className="mx-auto h-1.5 w-20 rounded-full bg-gradient-to-r from-sky-400 to-blue-600"></div>
        </div>

        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {DUTIES.map((f) => (
            <div
              key={f.title}
              className="group relative overflow-hidden rounded-xl border border-sky-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-transparent hover:shadow-xl"
            >
              <div
                className={`absolute left-0 right-0 top-0 h-1.5 bg-gradient-to-r ${f.color}`}
              ></div>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${f.color} text-white shadow-md`}
              >
                <f.icon className="h-6 w-6" />
              </div>

              <h3 className="mt-5 font-display text-base font-bold text-slate-900 transition-colors group-hover:text-sky-600">
                {f.title}
              </h3>

              <p className="mt-2 text-xs font-medium leading-relaxed text-slate-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

//đoạn code sửa

//-------------------------------------------------------------------------------------------------------------------------------------------------------------------
//CODE GỐC
// const FUNCTIONS = [
//   { icon: HeartHandshake, title: 'Chăm lo đời sống', desc: 'Chăm lo đời sống vật chất, tinh thần cho đoàn viên, người lao động.' },
//   { icon: Scale, title: 'Bảo vệ quyền lợi', desc: 'Đại diện, bảo vệ quyền và lợi ích hợp pháp, chính đáng của người lao động.' },
//   { icon: Users, title: 'Xây dựng đoàn kết', desc: 'Tuyên truyền, vận động đoàn viên xây dựng khối đoàn kết, thi đua lao động sản xuất.' },
//   { icon: Trophy, title: 'Giám sát, phản biện', desc: 'Tham gia quản lý, giám sát thực hiện chế độ chính sách với người lao động.' },
// ];

// export default function AboutPage() {
//   return (
//     <div>
//       <section className="bg-sky-500 py-14">
//         <div className="container-page flex flex-col items-center gap-6 text-center lg:flex-row lg:text-left">
//           {/* <UnionSeal size={120} spin={false} className="shrink-0 text-brass-400" /> */}
//           <img src="/hhcd.svg" alt="My SVG Logo" width="225" height="150"></img>
//           <div>
//             <span className="eyebrow !text-brass-800">Giới thiệu</span>
//             <h1 className="mt-2 font-display text-3xl font-extrabold text-black">Công đoàn cơ sở</h1>
//             <p className="mt-3 max-w-2xl text-ink-700">
//               Tổ chức đại diện cho đoàn viên và người lao động, hoạt động vì mục tiêu chăm lo, bảo vệ quyền và lợi ích hợp pháp, chính đáng, xây dựng mối quan hệ lao động hài hoà, ổn định và tiến bộ.
//             </p>
//           </div>
//         </div>
//       </section>

//       <section className="container-page py-12">
//         <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
//           <div>
//             <h2 className="font-display text-xl font-bold text-ink-800">Quá trình hình thành</h2>
//             <p className="mt-3 leading-relaxed text-ink-600">
//               Công đoàn cơ sở được thành lập nhằm tập hợp, đoàn kết đội ngũ cán bộ, nhân viên, người lao động trong đơn vị; là cầu nối giữa người lao động với Ban Lãnh đạo, góp phần xây dựng mối quan hệ lao động hài hoà và phát triển bền vững.
//             </p>
//           </div>
//           <div>
//             <h2 className="font-display text-xl font-bold text-ink-800">Tầm nhìn & Sứ mệnh</h2>
//             <p className="mt-3 leading-relaxed text-ink-600">
//               Trở thành tổ chức đại diện tin cậy, gần gũi và hiệu quả của người lao động; không ngừng đổi mới nội dung, phương thức hoạt động để đáp ứng tốt hơn nhu cầu, nguyện vọng chính đáng của đoàn viên.
//             </p>
//           </div>
//         </div>

//         <h2 className="mt-14 mb-6 text-center font-display text-xl font-bold text-ink-800">Chức năng, nhiệm vụ</h2>
//         <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
//           {FUNCTIONS.map((f) => (
//             <div key={f.title} className="card p-5 text-center">
//               <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-union-50 text-union-600">
//                 <f.icon className="h-6 w-6" />
//               </div>
//               <h3 className="mt-3 font-display font-semibold text-ink-800">{f.title}</h3>
//               <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{f.desc}</p>
//             </div>
//           ))}
//         </div>
//       </section>
//     </div>
//   );
// }
