
//===========================================================================================================================================
import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, ChevronRight, Shield, Facebook, MessageCircle, Youtube, Music2 } from 'lucide-react';
import UnionSeal from '../common/UnionSeal';

export default function Footer() {
  return (
    <footer className="mt-12 bg-slate-900 text-slate-300">
      {/* Khối nội dung chính: Mobile hiện 2 cột (grid-cols-2), PC hiện 4 cột (md:grid-cols-4) */}
      <div className="container-page mx-auto grid grid-cols-2 gap-x-4 gap-y-6 px-4 py-6 md:grid-cols-4 md:gap-8 md:py-10">
        
        {/* Cột 1: Thương hiệu (Chiếm 2 cột trên Mobile) */}
        <div className="col-span-2 space-y-2 md:col-span-1 md:space-y-3">
          <div className="flex items-center gap-2.5">
            <img src="/hhcd.svg" alt="Logo Công đoàn" width="32" height="22" className="brightness-125" />
            <div>
              <p className="font-display text-sm font-bold tracking-wide text-white md:text-base">CĐCS BILLION VN</p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-blue-400 md:text-xs">Cổng thông tin nội bộ</p>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-slate-400 md:text-sm">
            Đại diện, chăm lo và bảo vệ quyền, lợi ích hợp pháp, chính đáng của đoàn viên, người lao động.
          </p>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-800/50 bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-medium text-blue-300">
            <Shield className="h-3 w-3 text-blue-400" />
            <span>Hệ thống bảo mật nội bộ</span>
          </div>
        </div>

        {/* Cột 2: Liên kết nhanh */}
        <div>
          <h4 className="mb-2.5 inline-block border-b border-slate-800 pb-1 font-display text-xs font-semibold uppercase tracking-wider text-white md:text-sm">
            Liên kết nhanh
          </h4>
          <ul className="space-y-1.5 text-xs md:space-y-2 md:text-sm">
            {[
              { to: '/gioi-thieu', label: 'Giới thiệu' },
              { to: '/co-cau-to-chuc', label: 'Cơ cấu tổ chức' },
              { to: '/van-ban', label: 'Văn bản chỉ đạo' },
              { to: '/thu-vien', label: 'Thư viện ảnh/video' },
              { to: '/hoi-dap', label: 'Hỏi đáp công đoàn' },
            ].map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="group flex items-center gap-1 text-slate-400 transition-colors duration-200 hover:text-blue-400">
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
          <ul className="space-y-1.5 text-xs md:space-y-2 md:text-sm">
            {[
              { to: '/lien-he#gui-phan-anh', label: 'Gửi góp ý, phản ánh' },
              { to: '/tra-cuu', label: 'Tra cứu trạng thái xử lý' },
            ].map((link, idx) => (
              <li key={idx}>
                <Link to={link.to} className="group flex items-center gap-1 text-slate-400 transition-colors duration-200 hover:text-blue-400">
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
          <ul className="space-y-2 text-xs text-slate-400 md:space-y-2.5 md:text-sm">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
              <span className="leading-relaxed">Lô 43-16 đường N14, KCN Phước Đông, Phường Gia Lộc, Tây Ninh, Việt Nam</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-blue-400" />
              <span className="font-medium text-slate-200">0902 993 488 - 0908 816 546</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 shrink-0 text-blue-400" />
              <a href="mailto:lopvbillion@gmail.com" className="transition-colors hover:text-blue-400">lopvbillion@gmail.com</a>
            </li>
          </ul>
          <div className="mt-4 grid grid-cols-4 gap-2 sm:max-w-sm md:max-w-none">
            <a href="https://zalo.me/0902993488" target="_blank" rel="noopener noreferrer" aria-label="Zalo" title="Zalo" className="flex h-10 min-w-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/60 text-blue-400 transition-colors hover:border-blue-500/60 hover:text-white">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook" className="flex h-10 min-w-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/60 text-blue-400 transition-colors hover:border-blue-500/60 hover:text-white">
              <Facebook className="h-5 w-5" aria-hidden="true" />
            </a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube" className="flex h-10 min-w-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/60 text-red-400 transition-colors hover:border-red-500/60 hover:text-white">
              <Youtube className="h-5 w-5" aria-hidden="true" />
            </a>
            <a href="https://www.tiktok.com" target="_blank" rel="noopener noreferrer" aria-label="TikTok" title="TikTok" className="flex h-10 min-w-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/60 text-slate-200 transition-colors hover:border-slate-500 hover:text-white">
              <Music2 className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>
        </div>

      </div>

      {/* Dòng Copyright */}
      <div className="border-t border-slate-800/80 bg-slate-950/50 py-3">
        <div className="container-page mx-auto px-4 text-center text-[11px] text-slate-500 md:text-xs">
          © {new Date().getFullYear()} Công đoàn cơ sở BILLION VN. Bản quyền nội bộ — Vận hành bởi bộ phận IT Billion.
        </div>
      </div>
    </footer>
  );
}

