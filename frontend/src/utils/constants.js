export const NEWS_CATEGORIES = {
  tin_tuc: { label: 'Tin tức', path: 'tin-tuc' },
  thong_bao: { label: 'Thông báo', path: 'thong-bao' },
  hoat_dong: { label: 'Hoạt động truyền thông', path: 'hoat-dong' },
  tuyen_truyen: { label: 'Tuyên truyền', path: 'tuyen-truyen' },
  cham_lo: { label: 'Hoạt động chăm lo', path: 'cham-lo' },
  the_thao: { label: 'Thể thao', path: 'the-thao' },
  thi_dua: { label: 'Thi đua', path: 'thi-dua' },
};

export const DOC_TYPES = {
  van_ban_chinh_phu: 'Văn bản chính phủ',
  van_ban_cong_doan_vn: 'Văn bản công đoàn Việt Nam',
  van_ban_cong_doan_tinh: 'Văn bản công đoàn tỉnh',
  van_ban_thu_vien_phap_luat: 'Văn bản thư viện pháp luật',
  van_ban_cong_doan_co_so: 'Văn bản công đoàn cơ sở',
  khac: 'Khác',
};

// CSS riêng cho từng loại văn bản
export const DOC_TYPE_STYLES = {
  van_ban_chinh_phu: {

 
     active: 'bg-amber-600 text-white shadow-md shadow-amber-600/30',
    inactive: 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100',
    columnBorder: 'border-t-amber-600',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  van_ban_cong_doan_vn: {
    active: 'bg-sky-600 text-white shadow-md shadow-sky-600/30',
    inactive: 'bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100',
    columnBorder: 'border-t-sky-600',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  van_ban_cong_doan_tinh: {
    active: 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30',
    inactive: 'bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100',
    columnBorder: 'border-t-indigo-600',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  van_ban_thu_vien_phap_luat: {
    active: 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30',
    inactive: 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100',
    columnBorder: 'border-t-emerald-600',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  van_ban_cong_doan_co_so: {
   active: 'bg-rose-600 text-white shadow-md shadow-rose-600/30',
    inactive: 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100',
    columnBorder: 'border-t-rose-600',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  khac: {
    active: 'bg-slate-700 text-white shadow-md shadow-slate-700/30',
    inactive: 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200 hover:text-slate-900',
    columnBorder: 'border-t-slate-600',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

// const DEFAULT_DOC_STYLE = DOC_TYPE_STYLES.khac;

export const ORG_UNITS = {
  ban_chap_hanh: 'Ban Chấp hành',
  uy_ban_kiem_tra: 'Uỷ ban Kiểm tra',
  to_cong_doan: 'Tổ Công đoàn',
  ke_toan: 'Kế toán',
  ban_nu_cong: 'Ban Nữ công',
  khac: 'Khác',
};

export const FEEDBACK_TYPES = {
  gop_y: { label: 'Góp ý', color: 'bg-brass-100 text-brass-700' },
  phan_anh: { label: 'Phản ánh', color: 'bg-ink-100 text-ink-700' },
};

export const FEEDBACK_STATUS = {
  moi: { label: 'Mới tiếp nhận', color: 'bg-blue-100 text-blue-700' },
  dang_xu_ly: { label: 'Đang xử lý', color: 'bg-amber-100 text-amber-700' },
  da_xu_ly: { label: 'Đã xử lý', color: 'bg-green-100 text-green-700' },
  da_dong: { label: 'Đã đóng', color: 'bg-ink-100 text-ink-500' },
};

export const NEWS_STATUS = {
  draft: { label: 'Bản nháp', color: 'bg-ink-100 text-ink-600' },
  published: { label: 'Đã đăng', color: 'bg-green-100 text-green-700' },
};
