import React, { useEffect, useState } from 'react';
import { Mail, Phone, User, ShieldCheck, Award, Layers } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner, EmptyState } from '../../components/common/Feedback';
import { ORG_UNITS } from '../../utils/constants';
import BannerSlider from '../../components/public/BannerSlider';

function MemberList({ members }) {
  return (
    <ul className="space-y-2">
      {members.map((member) => (
        <li key={member._id} className="rounded-lg border border-sky-100 bg-white p-2 text-left">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sky-50 text-sky-600">
              {member.avatar ? (
                <img src={member.avatar} alt="" className="h-full w-full object-cover" />
              ) : (
                <User className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-slate-700">{member.fullName}</p>
              <p className="truncate text-[11px] text-sky-600">{member.position}</p>
            </div>
          </div>
          {member.children?.length > 0 && (
            <div className="mt-2 border-l border-sky-100 pl-2">
              <MemberList members={member.children} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function PersonCard({ p }) {
  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-sky-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-sky-300 hover:shadow-xl hover:shadow-sky-500/10">
      {/* Viền trang trí vàng - xanh da trời */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 via-sky-500 to-blue-600" />

      <div>
        {/* Avatar & Badge */}
        <div className="flex flex-col items-center">
          <div className="relative mb-2">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-amber-300 bg-gradient-to-b from-amber-50 to-sky-50 text-sky-600 shadow-inner group-hover:border-amber-400">
              {p.avatar ? (
                <img src={p.avatar} alt={p.fullName} className="h-full w-full object-cover" />
              ) : (
                <User className="h-9 w-9 text-sky-600/80" />
              )}
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white shadow-sm ring-2 ring-white">
              <ShieldCheck className="h-3.5 w-3.5" />
            </span>
          </div>

          {/* Tên & Chức vụ */}
          <h3 className="font-display text-lg font-bold text-slate-800 transition-colors group-hover:text-sky-700">
            {p.fullName}
          </h3>
          <span className="mt-1.5 inline-flex items-center rounded-full bg-sky-50 px-3 py-0.5 text-xs font-semibold text-sky-700 ring-1 ring-inset ring-sky-600/20">
            {p.position}
          </span>
        </div>

        {/* Tiểu sử */}
        {p.bio && (
          <p className="mt-4 line-clamp-3 text-center text-xs leading-relaxed text-slate-600">
            {p.bio}
          </p>
        )}
      </div>

      {/* Thông tin liên hệ & Cấp dưới */}
      <div className="mt-2 border-t border-slate-100 pt-2">
        <div className="flex flex-col gap-1.5 text-sm text-slate-500">
          {p.email && (
            <a
              href={`mailto:${p.email}`}
              className="flex items-center gap-2 transition-colors hover:text-sky-600"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span className="truncate">{p.email}</span>
            </a>
          )}
          {p.phone && (
            <a
              href={`tel:${p.phone}`}
              className="flex items-center gap-2 transition-colors hover:text-sky-600"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-sky-500" />
              <span>{p.phone}</span>
            </a>
          )}
        </div>

        {p.children?.length > 0 && (
          <div className="mt-2 rounded-xl border border-sky-100 bg-sky-50/40 p-1">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Thành viên trực thuộc
            </p>
            <MemberList members={p.children} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrganizationPage() {
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/public/organizations')
      .then((res) => setTree(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  const grouped = tree.reduce((acc, p) => {
    acc[p.unit] = acc[p.unit] || [];
    acc[p.unit].push(p);
    return acc;
  }, {});
  const banners = [
    {
      _id: 'nguoi-cong-doan',
      imageUrl: '/sodotochuc.png',
      title: '',
    },
  ];
  return (
    <div className="min-h-screen bg-slate-50/60 pb-2">
      {/* 
      
        <div className="relative overflow-hidden bg-gradient-to-r from-[#00529C] via-[#0075D3] to-[#00A3FF] text-white shadow-lg py-12 px-4 sm:px-8">
        
          <div className="absolute -left-10 -top-10 h-72 w-72 rounded-full bg-amber-300/20 blur-3xl pointer-events-none" />
          <div className="absolute right-10 bottom-0 h-80 w-80 rounded-full bg-sky-300/15 blur-3xl pointer-events-none" />
          <div className="absolute right-0 top-0 h-full w-1/2 opacity-20 pointer-events-none">
            <svg viewBox="0 0 400 400" fill="none" className="h-full w-full">
              <circle cx="200" cy="200" r="180" stroke="white" strokeWidth="2" strokeDasharray="6 6" />
              <circle cx="200" cy="200" r="130" stroke="white" strokeWidth="1.5" />
              <circle cx="200" cy="200" r="80" stroke="white" strokeWidth="2" />
            </svg>
          </div>
          <div className="absolute right-0 top-0 h-1/2 w-1/6 opacity-30 pointer-events-none">
            <svg viewBox="0 0 400 400" fill="none" className="h-full w-full">
              <circle cx="200" cy="200" r="180" stroke="white" strokeWidth="2" strokeDasharray="6 6" />
              <circle cx="200" cy="200" r="130" stroke="white" strokeWidth="1.5" />
              <circle cx="200" cy="200" r="80" stroke="white" strokeWidth="2" />
            </svg>
          </div>
          <div 
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle, #ffffff 1px, transparent 1px)`,
              backgroundSize: '24px 24px'
            }}
          />


          <div className="container-page relative z-10">
            <div className="max-w-3xl">
              
              
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-t-lg bg-[#801B24] text-amber-300 text-xs font-bold tracking-wider uppercase shadow-md ml-4 border-t border-x border-amber-400/40">
                <Award className="h-3.5 w-3.5 text-amber-400" />
                <span>Công đoàn cơ sở Billion VN</span>
              </div>

              
              <div className="relative">
                <div className="bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-100 pl-6 pr-12 py-4 rounded-r-2xl border-l-8 border-[#801B24] shadow-2xl inline-block w-full sm:w-auto">
                  <h1 className="font-display text-3xl sm:text-4xl font-black text-[#801B24] uppercase tracking-wide drop-shadow-sm">
                    Cơ Cấu Tổ Chức
                  </h1>
                </div>
              </div>

              
              <div className="mt-3 pl-4 border-l-2 border-amber-400/60">
                <p className="mt-2.5 max-w-2xl text-sm text-sky-100/90 sm:text-base leading-relaxed">
                  Bộ máy lãnh đạo, Ban Chấp hành, Ủy ban Kiểm tra và các tổ chức trực thuộc Công đoàn.
                </p>
              </div>

            </div>
          </div>
        </div>
 */}
      {/* container-page text-blue mt-2 block rounded-3xl border-2 bg-orange-100 p-2 pb-2 */}
      <div className="container-page mt-2 p-0">
        <BannerSlider banners={banners} />
      </div>
      {/* Nội dung chính */}
      <div className="container-page mt-2 p-0">
        {loading ? (
          <div className="py-20">
            <LoadingSpinner />
          </div>
        ) : tree.length === 0 ? (
          <EmptyState title="Chưa cập nhật cơ cấu tổ chức" />
        ) : (
          <div className="space-y-2">
            {Object.entries(ORG_UNITS).map(([key, label]) => {
              const list = grouped[key];
              if (!list || list.length === 0) return null;
              return (
                <section key={key} className="space-y-2">
                  <div className="flex items-center gap-3 border-b border-sky-100 pb-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-amber-300 shadow-sm">
                      <Layers className="h-4 w-4" />
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-800">{label}</h2>
                    <span className="ml-auto rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                      {list.length} nhân sự
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {list.map((p) => (
                      <PersonCard key={p._id} p={p} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

//                                          CODE GỐC
//------------------------------------------------------------------------------------------------------------------------------------------------------------
// import React, { useEffect, useState } from 'react';
// import { Mail, Phone, User } from 'lucide-react';
// import api from '../../services/api';
// import { LoadingSpinner, EmptyState } from '../../components/common/Feedback';
// import { ORG_UNITS } from '../../utils/constants';

// function PersonCard({ p }) {
//   return (
//     <div className="card flex flex-col items-center p-5 text-center">
//       <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-ink-100 text-ink-400">
//         {p.avatar ? <img src={p.avatar} alt={p.fullName} className="h-full w-full object-cover" /> : <User className="h-7 w-7" />}
//       </div>
//       <p className="mt-3 font-display font-semibold text-ink-800">{p.fullName}</p>
//       <p className="text-sm text-union-600">{p.position}</p>
//       {p.bio && <p className="mt-2 text-xs leading-relaxed text-ink-500">{p.bio}</p>}
//       <div className="mt-3 flex gap-3 text-xs text-ink-400">
//         {p.email && <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {p.email}</span>}
//         {p.phone && <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> {p.phone}</span>}
//       </div>
//       {p.children?.length > 0 && (
//         <div className="mt-4 grid w-full grid-cols-1 gap-3 border-t border-line pt-4 sm:grid-cols-2">
//           {p.children.map((c) => (
//             <div key={c._id} className="rounded-md bg-ink-50 p-2.5 text-left">
//               <p className="text-sm font-medium text-ink-700">{c.fullName}</p>
//               <p className="text-xs text-ink-400">{c.position}</p>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// export default function OrganizationPage() {
//   const [tree, setTree] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     //api.get('/public/organizations').then((res) => setTree(res.data.data)).finally(() => setLoading(false)); // code gốc
//     api.get('/organizations').then((res) => setTree(res.data || [])).finally(() => setLoading(false));
//   }, []);

//   const grouped = tree.reduce((acc, p) => {
//     acc[p.unit] = acc[p.unit] || [];
//     acc[p.unit].push(p);
//     return acc;
//   }, {});

//   return (
//     <div className="container-page py-10">
//       <div className="mb-10">
//         <h1 className="font-display text-3xl font-extrabold text-ink-800">Cơ cấu tổ chức</h1>
//         <p className="mt-2 max-w-2xl text-ink-500">Danh sách Ban Chấp hành, Uỷ ban Kiểm tra và các tổ chức trực thuộc Công đoàn.</p>
//       </div>

//       {loading ? <LoadingSpinner /> : tree.length === 0 ? <EmptyState title="Chưa cập nhật cơ cấu tổ chức" /> : (
//         <div className="space-y-12">
//           {Object.entries(ORG_UNITS).map(([key, label]) => {
//             const list = grouped[key];
//             if (!list || list.length === 0) return null;
//             return (
//               <div key={key}>
//                 <h2 className="mb-5 font-display text-xl font-bold text-ink-800">{label}</h2>
//                 <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
//                   {list.map((p) => <PersonCard key={p._id} p={p} />)}
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       )}
//     </div>
//   );
// }
