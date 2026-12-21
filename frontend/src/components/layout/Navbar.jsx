import React, { useRef, useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Search, ShieldCheck, Phone, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const newsCategories = {
  'tin-tuc': { label: 'Tin tức Công đoàn', link: '/tin-tuc?category=tin_tuc' },
  'thong-bao': { label: 'Thông báo chung', link: '/tin-tuc?category=thong_bao' },
};
const Actions = {
  'tuyen-truyen': { label: 'Tuyên truyền', link: '/hoat-dong?category=tuyen_truyen' },
  'cham-lo': { label: 'Hoạt động chăm lo', link: '/hoat-dong?category=cham_lo' },
  'the-thao': { label: 'Thế thao', link: '/hoat-dong?category=the_thao' },
  'thi-dua': { label: 'Thi đua', link: '/hoat-dong?category=thi_dua' },
};
const NAV_ITEMS = [
  { to: '/', label: 'Trang chủ' },
  { to: '/gioi-thieu', label: 'Giới thiệu' },
  { to: '/co-cau-to-chuc', label: 'Cơ cấu tổ chức' },
  { to: '/tin-tuc', label: 'Tin tức', options: newsCategories },
  { to: '/hoat-dong', label: 'Hoạt động', options: Actions },
  { to: '/van-ban', label: 'Văn bản' },
  { to: '/hoi-dap', label: 'Hỏi đáp' },
  { to: '/lien-he', label: 'Liên hệ' },
];

function NavItem({ item, mobile = false, active = false, onNavigate }) {
  const options = item.options ? Object.values(item.options) : [];

  if (options.length > 0) {
    const summaryClassName = mobile
      ? `group flex w-full cursor-pointer list-none items-center justify-between py-3 text-sm font-semibold transition-colors [&::-webkit-details-marker]:hidden ${
          active
            ? 'rounded-md bg-blue-50/50 px-2 font-bold text-blue-700'
            : 'text-slate-700 hover:text-blue-600'
        }`
      : `flex cursor-pointer list-none items-center gap-1 text-white whitespace-nowrap rounded-lg px-2 py-1.5 text-md font-semibold transition-colors [&::-webkit-details-marker]:hidden ${
          active
            ? 'bg-blue-600 font-bold text-blue-700'
            : 'text-slate-800 hover:bg-blue-50/60 hover:text-[#00529C] active:scale-95'
        }`;
    const optionsClassName = mobile
      ? 'pb-2 pl-3'
      : 'absolute left-0 top-full z-50 min-w-[14rem] rounded-lg border border-slate-200 bg-blue-500 p-2  shadow-xl';
    const optionClassName = mobile
      ? 'block rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700'
      : 'block rounded-md px-3 py-2 text-md font-semibold font-medium text-slate-700 transition-colors text-white  hover:bg-blue-50 hover:text-blue-700';

    return (
      <details
        className={mobile ? 'group border-b border-slate-100' : 'group relative'}
        onMouseEnter={(event) => {
          if (!mobile) event.currentTarget.open = true;
        }}
        onMouseLeave={(event) => {
          if (!mobile) event.currentTarget.open = false;
        }}
        onFocus={(event) => {
          if (!mobile) event.currentTarget.open = true;
        }}
        onBlur={(event) => {
          if (!mobile && !event.currentTarget.contains(event.relatedTarget)) {
            event.currentTarget.open = false;
          }
        }}
        onClick={(event) => {
          if (event.target.closest('a')) {
            event.currentTarget.open = false;
          } else if (!mobile && event.target.closest('summary') && event.detail > 0) {
            event.preventDefault();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary')?.focus();
          }
        }}
      >
        <summary className={summaryClassName}>
          {item.label}
          <ChevronDown
            className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className={optionsClassName}>
          {options.map((option) => (
            <Link
              key={option.link}
              to={option.link}
              onClick={onNavigate}
              className={optionClassName}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </details>
    );
  }

  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        mobile
          ? `border-b border-slate-100 py-3 text-sm font-semibold transition-colors ${
              isActive
                ? 'rounded-md bg-blue-50/50 px-2 font-bold text-blue-700'
                : 'text-slate-700 hover:text-blue-600'
            }`
          : `text-md whitespace-nowrap rounded-lg px-2 py-1.5 font-semibold text-white transition-colors ${
              isActive
                ? 'bg-blue-600 font-bold text-blue-700'
                : 'text-slate-800 hover:bg-blue-50/60 hover:text-[#00529C] active:scale-95'
            }`
      }
    >
      {item.label}
    </NavLink>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const currentSearchParams = new URLSearchParams(location.search);
  const currentNavItem = NAV_ITEMS.find((item) =>
    item.to === '/'
      ? location.pathname === '/'
      : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`),
  );
  const currentNavOption = currentNavItem?.options
    ? Object.values(currentNavItem.options).find((option) => {
        const [path, search = ''] = option.link.split('?');
        const optionParams = new URLSearchParams(search);
        return (
          location.pathname === path &&
          [...optionParams].every(([key, value]) => currentSearchParams.get(key) === value)
        );
      })
    : null;
  const currentNavLabel = currentNavOption?.label || currentNavItem?.label || 'Trang chủ';
  const { user } = useAuth();
  const toggleRef = useRef(null);
  const adminPath = user ? '/admin' : '/admin/login';
  const adminLabel = user ? 'Trang quản trị' : 'Đăng nhập quản trị';

  const submitSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/tim-kiem?q=${encodeURIComponent(query.trim())}`);
    setQuery('');
    setOpen(false);
  };

  return (
    <header
      className="relative top-0 z-50 bg-white shadow-md [--nav-height:4.5rem] md:[--nav-height:6.75rem]"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          toggleRef.current?.focus();
        }
      }}
    >
      <header className="container-page w-full overflow-hidden border border-[#deded2] bg-[#fffde9]">
        {/* Header content */}{' '}
        <Link to="/" onClick={() => setOpen(false)}>
          <div className="relative flex min-h-[90px] w-full items-center gap-3 bg-[radial-gradient(ellipse_at_center,#fffef2_0%,#fffbe5_100%)] px-3 py-2 sm:gap-4 sm:px-6 lg:gap-5 lg:px-10">
            {/* Decorative background */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_40%,#e8d9a8_0%,transparent_25%),radial-gradient(circle_at_75%_50%,#e8d9a8_0%,transparent_30%)] opacity-30" />

            {/* Left logo */}
            <div className="relative z-10 flex shrink-0 items-center justify-center">
              <img
                src="/hhcd.svg"
                alt="Logo Liên đoàn Lao động"
                className="h-[65px] w-[65px] object-contain sm:h-[90px] sm:w-[90px] lg:h-[120px] lg:w-[120px]"
              />
            </div>

            {/* Website title */}
            <div className="relative z-10 min-w-0 flex-1">
              <p className="mb-1 text-[clamp(11px,1.6vw,21px)] font-bold leading-tight text-[#d7353b]">
                TRANG THÔNG TIN ĐIỆN TỬ
              </p>

              <h1 className="font-extrabold uppercase leading-tight tracking-wide text-[#d83238]">
                <span className="block text-[clamp(16px,2.2vw,34px)]">CÔNG ĐOÀN CƠ SỞ</span>
                <span className="mt-1 block text-[clamp(16px,2.1vw,30px)]">
                  CÔNG TY TNHH BILLION INDUSTRIAL VIỆT NAM
                </span>
              </h1>
            </div>

            {/* Right logo */}
            <div className="relative z-10 flex shrink-0 items-center justify-center">
              <img
                src="/logo.png"
                alt="Logo công ty"
                className="h-[65px] w-[38px] object-contain sm:h-[95px] sm:w-[50px] lg:h-[148px] lg:w-[82px]"
              />
            </div>
          </div>
        </Link>
      </header>
      {/* sticky top-0 z-50 container-page mx-auto flex h-[48px] w-full items-center justify-between
      gap-4 bg-blue-500 px-4 shadow-md */}
      <div className="container-page mx-auto flex h-[48px] w-full items-center justify-between gap-4 bg-blue-500 px-4 text-white">
        <div className="min-w-0 flex-1 xl:hidden">
          <span className="block truncate text-sm font-semibold text-white" aria-live="polite">
            {currentNavLabel}
          </span>
        </div>
        <div className="hidden xl:block" aria-hidden="true" />
        {/* Menu Desktop */}
        <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 uppercase xl:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              item.options &&
              (location.pathname === item.to || location.pathname.startsWith(`${item.to}/`));

            return <NavItem key={item.to} item={item} active={Boolean(active)} />;
          })}
        </nav>

        {/* Nút Tìm kiếm Desktop & Toggle Mobile */}
        <div className="flex items-center gap-3">
          <form onSubmit={submitSearch} className="relative hidden items-center sm:flex">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm kiếm..."
              className="w-28 rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 py-1.5 pl-3 pr-2 text-sm text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none 2xl:w-36"
              aria-label="Tìm kiếm toàn website"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-r-lg border border-blue-700 bg-blue-700 px-3 py-2 text-white transition-colors duration-200 hover:bg-blue-800 focus:outline-none"
              title="Tìm kiếm"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Nút Mobile Menu */}
          <button
            ref={toggleRef}
            type="button"
            className="grid h-11 w-11 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 xl:hidden"
            onClick={() => setOpen((current) => !current)}
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={open}
            aria-controls="public-mobile-nav"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>
      <div
        id="public-mobile-nav"
        className={`absolute inset-x-0 top-full max-h-[calc(100dvh-var(--nav-height))] overflow-y-auto overscroll-contain border-t border-slate-200 bg-white shadow-xl xl:hidden ${open ? '' : 'hidden'}`}
      >
        <div className="container-page py-3">
          {/* <Link
            to={adminPath}
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center gap-2 rounded-lg bg-blue-50 px-3 text-sm font-semibold text-blue-800 hover:bg-blue-100"
          >
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            {adminLabel}
          </Link> */}
          <form onSubmit={submitSearch} className="relative mb-2 mt-3">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm kiếm..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
              aria-label="Tìm kiếm toàn website"
            />
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          </form>

          <nav aria-label="Điều hướng chính" className="flex flex-col">
            {NAV_ITEMS.map((item) => {
              const active =
                item.options &&
                (location.pathname === item.to || location.pathname.startsWith(`${item.to}/`));

              return (
                <NavItem
                  key={item.to}
                  item={item}
                  active={Boolean(active)}
                  mobile
                  onNavigate={() => setOpen(false)}
                />
              );
            })}
            <Link
              to="/tra-cuu"
              onClick={() => setOpen(false)}
              className="border-b border-slate-100 py-3 text-sm font-semibold text-slate-700 hover:text-blue-600"
            >
              Tra cứu trạng thái xử lý
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
