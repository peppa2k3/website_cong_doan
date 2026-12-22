//===========================================================================================================================================
import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../../services/api';
import { MapPin, Phone, Mail, ChevronRight, Shield, Eye } from 'lucide-react';

const socialLinks = [
  {
    label: '',
    href: 'https://zalo.me/0902993488',
    color: 'bg-[#0068FF] text-white',
    mark: (
      <>
        <path
          fill="white"
          d="M5 4h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H8l-5 3v-4a3 3 0 0 1-1-2V7a3 3 0 0 1 3-3Z"
        />
        <text
          x="12"
          y="14.7"
          textAnchor="middle"
          fontFamily="Arial, sans-serif"
          fontSize="7.8"
          fontWeight="700"
          fill="#0068FF"
        >
          Zalo
        </text>
      </>
    ),
  },
  {
    label: '',
    href: 'https://www.facebook.com/billionvn/',
    color: 'bg-[#0866FF] text-white',
    mark: (
      <path
        fill="currentColor"
        d="M14 22v-9h3l.5-3H14V8c0-1 .3-2 2-2h2V3.3C17.2 3.1 16.1 3 15 3c-3 0-5 1.8-5 5v2H7v3h3v9h4Z"
      />
    ),
  },
  {
    label: '',
    href: 'https://www.youtube.com/@billionvn3826',
    color: 'bg-white text-[#FF0033]',
    mark: (
      <>
        <rect x="1" y="4" width="22" height="16" rx="4" fill="currentColor" />
        <path fill="white" d="m10 8.5 6 3.5-6 3.5z" />
      </>
    ),
  },
  {
    label: '',
    href: 'https://www.tiktok.com/@billion.vn?_r=1&_t=ZS-9BhEHTH145O',
    color: 'bg-black text-white',
    mark: (
      <path
        fill="currentColor"
        d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.9 2.9 0 1 1-2-2.76V9.4a6.34 6.34 0 1 0 5.45 6.27V8.74a8.16 8.16 0 0 0 4.77 1.52V6.82c-.34 0-.67-.04-1-.13Z"
      />
    ),
  },
];

export default function Footer() {
  const [totalViews, setTotalViews] = useState(null);
  const [scrollRequest, setScrollRequest] = useState(null);
  const location = useLocation();

  useEffect(() => {
    let isMounted = true;
    api
      .get('/public/news/stats/summary')
      .then(({ data }) => {
        const count = Number(data?.data?.totalViews);
        if (isMounted && Number.isFinite(count)) setTotalViews(count);
      })
      .catch(() => {
        if (isMounted) setTotalViews(null);
      });

    return () => {
      isMounted = false;
    };
  }, []);
  useEffect(() => {
    if (!scrollRequest) return undefined;

    const destination = new URL(scrollRequest.to, window.location.origin);
    if (
      location.pathname !== destination.pathname ||
      location.search !== destination.search ||
      location.hash !== destination.hash
    ) {
      return undefined;
    }

    const frameId = window.requestAnimationFrame(() => {
      const targetId = decodeURIComponent(destination.hash.slice(1));
      const target = targetId ? document.getElementById(targetId) : null;

      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      setScrollRequest(null);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [location.hash, location.pathname, location.search, scrollRequest]);
  return (
    <footer className="container-page mt-2 bg-blue-500 text-slate-300">
      {/* Khối nội dung chính: Mobile hiện 2 cột (grid-cols-2), PC hiện 4 cột (md:grid-cols-4) */}
      <div className="container-page mx-auto grid grid-cols-2 gap-x-4 gap-y-4 px-2 py-2 md:grid-cols-4 md:gap-4 md:py-2">
        {/* Cột 1: Thương hiệu (Chiếm 2 cột trên Mobile) */}
        <div className="col-span-2 space-y-2 md:col-span-1 md:space-y-2">
          <div className="flex items-center gap-2.5">
            <img
              src="/hhcd.svg"
              alt="Logo Công đoàn"
              width="32"
              height="22"
              className="brightness-125"
            />
            <div>
              <p className="font-display text-sm font-bold tracking-wide text-white md:text-base">
                Công đoàn cơ sở <br></br>Công Ty TNHH Billion Industrial Việt Nam
              </p>
              <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-union-700 md:text-xs">
                Cổng thông tin nội bộ
              </p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-900 md:text-sm">
            Đại diện, chăm lo và bảo vệ quyền, lợi ích hợp pháp, chính đáng của đoàn viên, người lao
            động.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-600/60 bg-slate-700/90 px-3.5 py-1.5 text-xs font-medium text-slate-300 shadow-md shadow-black/10 transition-all hover:border-blue-500/50 hover:bg-slate-800">
            <Eye className="h-4 w-4 text-blue-400" />
            <span>Tổng số lượt xem trang:</span>
            <span className="font-bold tabular-nums text-blue-300">
              {totalViews === null ? '—' : totalViews.toLocaleString('vi-VN')}
            </span>
          </div>
          {/* <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-800/50 bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-medium text-blue-300">
            <Shield className="h-3 w-3 text-blue-400" />
            <span>Hệ thống bảo mật nội bộ</span>
          </div> */}
        </div>

        {/* Cột 2: Liên kết nhanh */}
        <div>
          <h4 className="mb-2.5 inline-block border-b border-slate-800 pb-1 font-display text-xs font-semibold uppercase tracking-wider text-white md:text-sm">
            Liên kết nhanh
          </h4>
          <ul className="space-y-1 text-xs md:space-y-1 md:text-sm">
            {[
              { to: '/gioi-thieu', label: 'Giới thiệu' },
              { to: '/co-cau-to-chuc', label: 'Cơ cấu tổ chức' },
              { to: '/van-ban', label: 'Văn bản chỉ đạo' },
              { to: '/thu-vien', label: 'Thư viện ảnh/video' },
              { to: '/hoi-dap', label: 'Hỏi đáp công đoàn' },
            ].map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  onClick={() => setScrollRequest({ to: link.to })}
                  className="group flex items-center gap-1 text-slate-800 transition-colors duration-200 hover:text-blue-400"
                >
                  <ChevronRight className="h-3 w-3 text-slate-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-blue-400" />
                  <span>{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Cột 3: Tiếp nhận ý kiến */}
        <div>
          <h4 className="mb-2.5 inline-block border-b border-slate-800 pb-1 font-display text-xs font-semibold uppercase tracking-wider text-white md:text-sm">
            Tiếp nhận ý kiến
          </h4>
          <ul className="space-y-1 text-xs md:space-y-1 md:text-sm">
            {[
              { to: '/lien-he#gui-phan-anh', label: 'Gửi góp ý, phản ánh' },
              { to: '/tra-cuu', label: 'Tra cứu trạng thái xử lý' },
            ].map((link, idx) => (
              <li key={idx}>
                <Link
                  to={link.to}
                  onClick={() => setScrollRequest({ to: link.to })}
                  className="group flex items-center gap-1 text-slate-800 transition-colors duration-200 hover:text-blue-400"
                >
                  <ChevronRight className="h-3 w-3 text-slate-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-blue-400" />
                  <span>{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Cột 4: Thông tin liên hệ (Chiếm 2 cột trên Mobile) */}
        <div className="col-span-2 border-t border-slate-800/60 pt-4 md:col-span-1 md:border-t-0 md:pt-0">
          <h4 className="mb-2.5 inline-block border-b border-slate-800 pb-1 font-display text-xs font-semibold uppercase tracking-wider text-white md:text-sm">
            Thông tin liên hệ
          </h4>
          <ul className="space-y-1 text-xs text-slate-800 md:space-y-1 md:text-sm">
            <li className="flex gap-2">
              <MapPin className="text-black-400 mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="leading-relaxed">
                Lô 43-16 đường N14, KCN Phước Đông, P. Gia Lộc, Tây Ninh, Việt Nam
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="text-black-400 h-3.5 w-3.5 shrink-0" />
              <span className="font-medium text-slate-700">0902 993 488 - 0908 816 546</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="text-black-400 h-3.5 w-3.5 shrink-0" />
              <a
                href="mailto:info-cdcs@billion.com.vn"
                className="transition-colors hover:text-blue-400"
              >
                info-cdcs@billion.com.vn
              </a>
            </li>
          </ul>
          <ul className="mt-1 grid max-w-xs grid-cols-[repeat(auto-fit,minmax(3.5rem,1fr))] gap-2">
            {socialLinks.map(({ label, href, color, mark }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400 hover:bg-slate-700 focus-visible:outline-sky-400"
                >
                  <span className={`grid h-8 w-8 place-items-center rounded-lg ${color}`}>
                    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                      {mark}
                    </svg>
                  </span>
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Dòng Copyright */}
      <div className="py-2">
        <div className="px- mx-auto text-center text-[11px] text-slate-500 md:text-xs">
          © {new Date().getFullYear()} Công đoàn cơ sở công ty TNHH Billion Industrial Việt Nam. Bản
          quyền nội bộ — Vận hành bởi bộ phận IT Billion.
        </div>
      </div>
    </footer>
  );
}
