import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Megaphone,
  FileText,
  MessageCircleHeart,
  ShieldAlert,
  Search,
  ArrowRight,
  CalendarDays,
  Sparkles,
} from 'lucide-react';
import api from '../../services/api';
import UnionSeal from '../../components/common/UnionSeal';
import BannerSlider from '../../components/public/BannerSlider';
import NewsCard from '../../components/public/NewsCard';
import SectionHeading from '../../components/public/SectionHeading';
import DocumentRow from '../../components/public/DocumentRow';
import { LoadingSpinner } from '../../components/common/Feedback';
import { formatDate } from '../../utils/format';
import HomeSlider from '../../components/public/HomeSlider';

const QUICK_ACCESS = [
  {
    icon: Megaphone,
    title: 'Gửi góp ý, phản ánh',
    desc: 'Phản ánh vấn đề cần Công đoàn hỗ trợ, bảo vệ quyền lợi',
    href: '/lien-he#gui-phan-anh',
    color: 'ink',
  },
  {
    icon: Search,
    title: 'Tra cứu trạng thái',
    desc: 'Theo dõi kết quả xử lý bằng mã tra cứu',
    href: '/tra-cuu',
    color: 'brass',
  },
];

const ACCENT = {
  union: 'bg-union-50 text-union-600',
  brass: 'bg-brass-50 text-brass-600',
  ink: 'bg-ink-100 text-ink-600',
};

export default function HomePage() {
  const [banners, setBanners] = useState([]);
  const [highlights, setHighlights] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/public/banners', { params: { position: 'home_slider' } }),
      api.get('/public/news/highlights'),
      api.get('/public/documents', { params: { limit: 5 } }),
    ])
      .then(([b, h, d]) => {
        setBanners(b.data.data);
        setHighlights(h.data.data);
        setDocuments(d.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Đang tải trang chủ..." />;

  const hoatDong = highlights?.byCategory?.find((c) => c.category === 'hoat_dong')?.items || [];
  const kgvhhcm = {
    title: '🌻 RA MẮT MÔ HÌNH “KHÔNG GIAN VĂN HÓA HỒ CHÍ MINH” NGÀY 29/10/2026 🌻',
    content: `Ngày 29/10/2026, CĐCS Công ty TNHH Billion Industrial Việt Nam long trọng tổ chức Lễ ra mắt mô hình “Không gian văn hóa Hồ Chí Minh”. Buổi lễ vinh dự đón tiếp đồng chí Nguyễn Trọng Danh - Phó Ban Công đoàn KCN tỉnh Tây Ninh, đại diện Ban Giám đốc Công ty cùng đông đảo công nhân, người lao động tham dự. Đây là nơi tham quan, tìm hiểu về cuộc đời, sự nghiệp của Bác Hồ, góp phần lan tỏa tư tưởng, đạo đức, phong cách Hồ Chí Minh đến đoàn viên, người lao động. 🇻🇳 Học tập và làm theo Bác từ những việc làm thiết thực mỗi ngày!`,
    viewHref: '/tin-tuc/ra-mat-mo-hinh-khong-gian-van-hoa-ho-chi-minh',
    banners: [
      {
        _id: 'nguoi-cong-doan',
        imageUrl: '/kgvhhcm/kgvhhcm2.jpg',
        title: '',
        figcaption:
          'Ông Nguyễn Trọng Danh - Phó Ban Công đoàn KCN tỉnh Tây Ninh đến tham dự buổi ra mắt Không gian văn hóa Hồ Chí Minh',
        linkUrl: '',
      },
    ],
  };
  const phongchongmatuy260805 = {
    title: 'TUYÊN TRUYỀN PHÒNG CHỐNG TÁC HẠI CỦA MA TÚY NGÀY 05/08/2026',
    content: `Chiều ngày 05/8/2026, Ban Chấp hành Công đoàn Công ty TNHH Billion Industrial Việt Nam phối hợp với Phòng Cảnh sát điều tra tội phạm về ma túy Công an tỉnh Tây Ninh tổ chức buổi tuyên truyền phòng, chống tác hại của ma túy cho người lao động trong Công ty.
Đại diện Phòng Cảnh sát điều tra tội phạm về ma túy Công an tỉnh Tây Ninh có Trung tá Vương Hoàng Nam, Phó Đội trưởng Đội Tham mưu tổng hợp và Đại úy Nguyễn Khắc Trọng, Cán bộ báo cáo viên. Đại diện Ban Chấp hành Công đoàn Công ty có ông Phạm Văn Lọ, Chủ tịch Công đoàn Công ty.
Tại buổi tuyên truyền, đại diện Phòng Cảnh sát điều tra tội phạm về ma túy đã phổ biến các quy định của pháp luật về phòng, chống ma túy; cung cấp kiến thức về tác hại của ma túy, các phương thức, thủ đoạn lôi kéo sử dụng trái phép chất ma túy và hướng dẫn người lao động cách nhận biết, phòng tránh.
Thông qua chương trình, người lao động được nâng cao nhận thức, ý thức chấp hành pháp luật, góp phần xây dựng môi trường làm việc an toàn, lành mạnh và không có ma túy.`,
    viewHref: '/tin-tuc/tuyen-truyen-phong-chong-ma-tuy',
    banners: [
      {
        _id: 'pcmatuy1',
        imageUrl: 'pcmatuy/pcmatuy1.jpg',
        title: '',
        linkUrl: '',
        figcaption:
          'Đại úy Nguyễn Khắc Trọng - Cán bộ báo cáo viên đang tuyên truyền về tác hại của ma túy cho công nhân, người lao động',
      },
      {
        _id: 'pcmatuy2',
        imageUrl: 'pcmatuy/pcmatuy2.jpg',
        title: '',
        figcaption:
          'Trung tá Vương Hoàng Nam - Phó Đội trưởng Đội Tham mưu tổng hợp tham dự buổi tuyên truyền về tác hại của ma túy cho công nhân, người lao động',
      },
      {
        _id: 'pcmatuy3',
        imageUrl: 'pcmatuy/pcmatuy3.jpg',
        title: '',
        figcaption:
          'Toàn thể công nhân, người lao động tham dự buổi tuyên truyền về tác hại của ma túy tại Công ty TNHH Billion Industrial Việt Nam',
      },
    ],
  };
  const pcmatuy = [
    {
      _id: 'pcmatuy1',
      imageUrl: 'pcmatuy/pcmatuy1.jpg',
      title: '',
      linkUrl: '/tin-tuc/tuyen-truyen-phong-chong-ma-tuy',
      figcaption:
        'Đại úy Nguyễn Khắc Trọng - Cán bộ báo cáo viên đang tuyên truyền về tác hại của ma túy cho công nhân, người lao động',
    },
    {
      _id: 'pcmatuy2',
      imageUrl: 'pcmatuy/pcmatuy2.jpg',
      title: '',
      figcaption:
        'Trung tá Vương Hoàng Nam - Phó Đội trưởng Đội Tham mưu tổng hợp tham dự buổi tuyên truyền về tác hại của ma túy cho công nhân, người lao động',
    },
    {
      _id: 'pcmatuy3',
      imageUrl: 'pcmatuy/pcmatuy3.jpg',
      title: '',
      figcaption:
        'Toàn thể công nhân, người lao động tham dự buổi tuyên truyền về tác hại của ma túy tại Công ty TNHH Billion Industrial Việt Nam',
    },

    ,
    {
      _id: 'pcmatuy4',
      imageUrl: 'pcmatuy/pcmatuy4.jpg',
      title: '',
    },
  ];

  return (
    <div>
      {/* HERO */}
      {/* đoạn code sửa */}
      <section className="container-page relative h-[336px] h-full overflow-hidden bg-sky-600 from-sky-600 via-sky-700 to-blue-600 py-2 text-white lg:py-2">
        {/* Họa tiết Logo Công đoàn chìm m�?phía xa làm nền 
        relative h-[336px] overflow-hidden bg-sky-600 py-4 text-white
        bg-gradient-to-r
        */}
        <div className="pointer-events-none absolute -right-20 -top-20 opacity-5">
          <img src="/hhcd.svg" alt="" className="h-[600px] w-[600px]" />
        </div>

        <div className="container-page relative z-10 mx-auto px-4">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* CỘT TRÁI: Nội dung chính & Nút hành động */}
            <div className="space-y-6 lg:col-span-7">
              {/* Badge nhận diện */}
              {/* <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-white backdrop-blur-md">
                <span className="h-2 w-2 animate-ping rounded-full bg-blue-600" />
                Cổng thông tin điện tử Công đoàn
              </div> */}
              <div className="inline-flex items-center gap-2 rounded-full border border-yellow-300/60 bg-yellow-400/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-yellow-200 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Cổng thông tin điện tử Công đoàn</span>
              </div>

              {/* Tiêu đề chính */}
              <h1 className="lg:text-4 xl text-2xl font-extrabold leading-tight text-yellow-300 sm:text-4xl">
                <span className="bg-gradient-to-r via-amber-200 to-white bg-clip-text text-transparent text-yellow-300 drop-shadow-md">
                  Đồng hành cùng đoàn viên,
                </span>{' '}
                <br className="hidden lg:block" />
                <span className="bg-gradient-to-r via-amber-200 to-white bg-clip-text text-transparent text-yellow-300 drop-shadow-md">
                  lan tỏa tiếng nói người lao động
                </span>
              </h1>

              {/* Mdescription */}
              <p className="max-w-2xl text-base leading-relaxed text-sky-100 sm:text-lg">
                Nơi cập nhật tin tức, văn bản và tiếp nhận ý kiến, phản ánh nhằm bảo vệ quyền, lợi
                ích hợp pháp của đoàn viên & người lao động.
              </p>

              {/* Nút bấm nổi bật */}
              {/* <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  to="/lien-he#gui-phan-anh"
                  className="inline-flex items-center justify-center rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-orange-600 focus:outline-none"
                >
                  <svg
                    className="mr-2 h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                  Gửi phản ánh ngay
                </Link>

                <Link
                  to="/van-ban"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-50 hover:text-blue-700 focus:outline-none"
                >
                  Tra cứu văn bản
                </Link>
              </div> */}
            </div>

            {/* CỘT PHẢI: Khung Banner Hình ảnh/Slider Hoạt động thực t�?*/}
            <div className="relative lg:col-span-5">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Khung trang trí viền xanh m�?*/}
                <div className="absolute -inset-2 rounded-xl bg-gradient-to-tr from-blue-600 to-sky-400 opacity-20 blur-lg" />

                {/* Card chứa hình ảnh hoạt động */}
                <div className="relative hidden overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 shadow-xl lg:block">
                  <img
                    src="/Nguoi-lao-dong.jpg"
                    alt="Hoạt động Công đoàn"
                    className="h-80 w-full rounded-xl object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* container-page text-blue mt-2 block rounded-xl border-2 bg-orange-100 p-2 pb-2 */}
      <div className="container-page mt-2 block p-0">
        <BannerSlider banners={banners} />
      </div>

      {/* THÔNG BÁO MỚI */}
      {highlights?.pinned?.length > 0 && (
        <section className="container-page mt-2 p-0">
          <div className="flex flex-col gap-4 rounded-lg border border-union-100 bg-union-50/60 p-4 sm:flex-row sm:items-center">
            <div className="flex shrink-0 items-center gap-2 font-display font-bold text-union-600">
              <Megaphone className="h-5 w-5" /> Thông báo mới
            </div>
            <div className="flex-1 divide-y divide-union-100 sm:flex sm:flex-wrap sm:gap-x-6 sm:divide-y-0">
              {highlights.pinned.slice(0, 4).map((n) => (
                <Link
                  key={n._id}
                  to={`/tin-tuc/${n.slug}`}
                  className="flex items-center justify-between gap-3 py-2 text-sm text-ink-700 hover:text-union-600 sm:py-1"
                >
                  <span className="truncate">{n.title}</span>
                  <span className="shrink-0 text-xs text-ink-400">{formatDate(n.publishedAt)}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Khong gian van hoa HCM */}
      <HomeSlider data={kgvhhcm} />
      <HomeSlider data={phongchongmatuy260805} />
      {/* Phong chong ma tuy*/}
      {/* <div className="container-page text-blue mt-2 block rounded-xl border-2 bg-yellow-100 p-4 pb-4">
        <SectionHeading title="TUYÊN TRUYỀN PHÒNG CHỐNG TÁC HẠI CỦA MA TÚY NGÀY 05/08/2026" />
        <BannerSlider banners={pcmatuy} />
      </div> */}

      {/* TIN NỔI BẬT */}
      {highlights?.featured?.length > 0 && (
        <section className="container-page text-blue mt-2 block rounded-xl border-2 bg-red-100 p-2 pb-2">
          <SectionHeading title="Tin nổi bật" viewAllHref="/tin-tuc" />
          <div
            className={`grid grid-cols-1 gap-2 sm:grid-cols-2 ${highlights.featured.length >= 3 ? 'lg:grid-cols-3' : ''}`}
          >
            {highlights.featured.slice(0, 5).map((n) => (
              <NewsCard key={n._id} item={n} size="uniform" />
            ))}
          </div>
        </section>
      )}
      {/* HOẠT ĐỘNG TRUYỀN THÔNG */}
      {hoatDong.length > 0 && (
        <section className="bg-white">
          <div className="container-page text-blue mt-2 block rounded-xl border-2 bg-orange-100 p-2 pb-2">
            <SectionHeading title="Hoạt động truyền thông" viewAllHref="/hoat-dong" />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {hoatDong.map((n) => (
                <NewsCard key={n._id} item={n} />
              ))}
            </div>
          </div>
        </section>
      )}
      {/* VĂN BẢN MỚI + QUICK ACCESS */}
      <section className="container-page text-blue mt-2 block rounded-xl border-2 bg-orange-100 p-4 pb-4">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <SectionHeading title="Văn bản mới ban hành" />
            <div className="space-y-3">
              {documents.map((d) => (
                <DocumentRow key={d._id} item={d} />
              ))}
              {documents.length === 0 && (
                <p className="text-sm text-ink-400">Chưa có văn bản nào.</p>
              )}
            </div>
            <Link
              to="/van-ban"
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-union-600 hover:underline sm:hidden"
            >
              Xem tất cả văn bản <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div>
            <SectionHeading title="Kênh tiếp nhận ý kiến" />
            <div className="space-y-3">
              {QUICK_ACCESS.map((q) => (
                <Link
                  key={q.title}
                  to={q.href}
                  className="card flex h-[78px] items-center gap-3 p-4 hover:border-union-300 hover:shadow-md"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${ACCENT[q.color]}`}
                  >
                    <q.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-ink-800">{q.title}</p>
                    <p className="truncate text-xs text-ink-400">{q.desc}</p>
                  </div>
                  <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-ink-300" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
