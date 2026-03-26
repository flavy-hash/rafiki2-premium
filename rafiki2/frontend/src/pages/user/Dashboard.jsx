import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import UserNav from '../../components/shared/UserNav';
import Badge from '../../components/shared/Badge';
import { mediaUrl, avatarPlaceholder } from '../../utils/helpers';
import { Link } from 'react-router-dom';
import { Edit, Image, CreditCard, CheckCircle, Clock, XCircle, Star, ArrowUpRight } from 'lucide-react';

export default function UserDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/user/profile').then(r => setData(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background:'var(--black)' }}>
      <div className="w-8 h-8 border-2 border-r-red border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const photo = data?.profile_photo ? mediaUrl(data.profile_photo) : avatarPlaceholder(data?.name || '?');
  const isPublic = data?.profile_status === 'approved' && data?.payment_status === 'approved';

  const stats = [
    { label:'Profile', value: data?.profile_status, status: data?.profile_status,
      icon: data?.profile_status==='approved' ? CheckCircle : data?.profile_status==='rejected' ? XCircle : Clock },
    { label:'Payment', value: data?.payment_status, status: data?.payment_status,
      icon: data?.payment_status==='approved' ? CheckCircle : data?.payment_status==='rejected' ? XCircle : Clock },
    { label:'Photos', value: data?.media?.filter(m=>m.type==='photo').length||0, icon: Image },
    { label:'Videos', value: data?.media?.filter(m=>m.type==='video').length||0, icon: Star },
  ];

  const actions = [
    { to:'/edit-profile', label:'Edit Profile',   sub:'Update your info',   icon:Edit },
    { to:'/media',        label:'Manage Media',   sub:'Photos & videos',    icon:Image },
    { to:'/payment',      label:'Submit Payment', sub:'Get listed publicly', icon:CreditCard },
  ];

  return (
    <div className="min-h-screen" style={{ background:'var(--black)' }}>
      <UserNav />
      <main className="pt-20 pb-16 px-4 md:px-8 max-w-5xl mx-auto">

        {/* ── PROFILE HERO ─────────────────────── */}
        <div className="glass-card p-6 md:p-8 mb-6 anim-fade-up"
          style={{ background:'linear-gradient(135deg, var(--card) 0%, var(--deep) 100%)', border:'1px solid var(--border)' }}>
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <div className="relative flex-shrink-0">
              <img src={photo} alt={data?.name}
                className="w-20 h-20 object-cover rounded-sm"
                style={{ border:'2px solid var(--border-red)' }}
                onError={e => { e.target.src = avatarPlaceholder(data?.name||'?'); }} />
              {data?.is_featured===1 && (
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center"
                  style={{ background:'var(--gold-muted)', border:'1px solid rgba(201,168,76,0.4)' }}>
                  <Star size={10} fill="#C9A84C" style={{ color:'#C9A84C' }} />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between flex-wrap gap-3 mb-2">
                <div>
                  <h1 className="font-serif font-bold text-r-text" style={{ fontSize:26 }}>{data?.name}</h1>
                  <p className="font-sans text-sm text-r-muted">{data?.email}</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Badge status={data?.profile_status} />
                  <Badge status={data?.payment_status} />
                </div>
              </div>

              {isPublic ? (
                <Link to={`/profile/${data?.id}`}
                  className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold tracking-widest uppercase mt-1 transition-colors"
                  style={{ color:'var(--red)' }}>
                  <CheckCircle size={12} /> Profile is live — View it <ArrowUpRight size={11}/>
                </Link>
              ) : (
                <p className="font-sans text-xs font-medium mt-1" style={{ color:'#F59E0B' }}>
                  ⏳ Awaiting approval + payment to go public
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── STATS ────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {stats.map((s,i) => {
            const Icon = s.icon;
            const colors = { approved:'#86EFAC', rejected:'#FCA5A5', pending:'#FCD34D' };
            const col = colors[s.status] || 'var(--text)';
            return (
              <div key={i} className="glass-card p-4 anim-fade-up" style={{ animationDelay:`${i*60}ms` }}>
                <div className="flex items-center justify-between mb-3">
                  <p className="font-sans text-2xs font-semibold tracking-widest uppercase text-r-muted">{s.label}</p>
                  <Icon size={14} style={{ color: s.status ? col : 'var(--red)' }} />
                </div>
                <p className="font-serif font-bold capitalize" style={{ fontSize:22, color: s.status ? col : 'var(--text)' }}>
                  {s.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* ── QUICK ACTIONS ────────────────────── */}
        <div className="grid sm:grid-cols-3 gap-3 mb-6">
          {actions.map((a,i) => {
            const Icon = a.icon;
            return (
              <Link key={a.to} to={a.to}
                className="glass-card p-5 flex items-center gap-4 transition-all hover:-translate-y-1 anim-fade-up group"
                style={{ animationDelay:`${(i+4)*60}ms` }}
                onMouseEnter={e => e.currentTarget.style.borderColor='var(--border-red)'}
                onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}>
                <div className="w-10 h-10 rounded-sm flex items-center justify-center flex-shrink-0 transition-colors"
                  style={{ background:'rgba(196,30,58,0.1)', border:'1px solid rgba(196,30,58,0.2)' }}>
                  <Icon size={18} style={{ color:'var(--red)' }} />
                </div>
                <div className="min-w-0">
                  <p className="font-sans text-sm font-semibold text-r-text">{a.label}</p>
                  <p className="font-sans text-xs text-r-muted">{a.sub}</p>
                </div>
                <ArrowUpRight size={14} className="text-r-muted ml-auto transition-all group-hover:text-r-red" />
              </Link>
            );
          })}
        </div>

        {/* ── PAYMENT HISTORY ──────────────────── */}
        {data?.payments?.length > 0 && (
          <div className="glass-card overflow-hidden anim-fade-up" style={{ animationDelay:'400ms' }}>
            <div className="px-5 py-4" style={{ borderBottom:'1px solid var(--border)' }}>
              <h3 className="font-sans text-xs font-semibold tracking-widest uppercase text-r-muted">Payment History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr><th>Date</th><th>Package</th><th>Amount</th><th>Reference</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {data.payments.map(p => (
                    <tr key={p.id}>
                      <td className="text-r-muted text-sm">{new Date(p.created_at).toLocaleDateString()}</td>
                      <td className="font-medium">{p.pkg_name||'—'}</td>
                      <td className="font-semibold">TZS {Number(p.amount).toLocaleString()}</td>
                      <td className="font-mono text-xs text-r-muted">{p.reference||'—'}</td>
                      <td><Badge status={p.status}/></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}