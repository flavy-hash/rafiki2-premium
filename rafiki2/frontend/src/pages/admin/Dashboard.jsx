import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import AdminNav from '../../components/shared/AdminNav';
import Badge from '../../components/shared/Badge';
import { Users, CreditCard, CheckCircle, Clock, Star, TrendingUp, ArrowUpRight } from 'lucide-react';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/admin/dashboard').then(r => setData(r.data.data)); }, []);

  if (!data) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background:'var(--black)' }}>
      <div className="w-8 h-8 border-2 border-r-red border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const stats = [
    { label:'Total Users',        value: data.users.t||0,               icon:Users,       accent:false },
    { label:'Approved',           value: data.users.ap||0,              icon:CheckCircle, accent:true },
    { label:'Pending Review',     value: data.users.pe||0,              icon:Clock,       accent:false },
    { label:'Featured',           value: data.featured||0,              icon:Star,        accent:false },
    { label:'Total Payments',     value: data.payments.t||0,            icon:CreditCard,  accent:false },
    { label:'Revenue',            value: `TZS ${Number(data.payments.total_revenue||0).toLocaleString()}`, icon:TrendingUp, accent:true },
  ];

  return (
    <div className="min-h-screen" style={{ background:'var(--black)' }}>
      <AdminNav />
      <main className="pt-20 pb-16 px-4 md:px-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 anim-fade-up">
          <p className="font-sans text-2xs font-semibold tracking-widest uppercase text-r-red mb-1">Overview</p>
          <h1 className="font-serif font-bold text-r-text" style={{ fontSize:'clamp(28px,4vw,42px)' }}>Dashboard</h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          {stats.map((s,i) => {
            const Icon = s.icon;
            return (
              <div key={i}
                className="glass-card p-4 transition-all hover:-translate-y-1 anim-fade-up"
                style={{ animationDelay:`${i*50}ms`, border: s.accent ? '1px solid var(--border-red)' : '1px solid var(--border)' }}>
                <div className="flex items-center justify-between mb-3">
                  <p className="font-sans text-2xs font-semibold tracking-widest uppercase text-r-muted leading-tight">{s.label}</p>
                  <Icon size={13} style={{ color: s.accent ? 'var(--red)' : 'var(--muted)' }} />
                </div>
                <p className="font-serif font-bold text-r-text" style={{ fontSize: typeof s.value === 'string' && s.value.length > 8 ? 14 : 28 }}>
                  {s.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Recent + Pending layout */}
        <div className="grid lg:grid-cols-2 gap-5">
          {/* Recent Profiles */}
          <div className="glass-card overflow-hidden anim-fade-up" style={{ animationDelay:'300ms' }}>
            <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom:'1px solid var(--border)' }}>
              <h3 className="font-sans text-xs font-semibold tracking-widest uppercase text-r-muted">Recent Profiles</h3>
              <a href="/admin/profiles" className="inline-flex items-center gap-1 font-sans text-xs font-medium transition-colors text-r-muted hover:text-r-red">
                View all <ArrowUpRight size={11}/>
              </a>
            </div>
            <div className="divide-y" style={{ '--tw-divide-opacity':1 }}>
              {data.recent?.map(u => (
                <div key={u.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                  <div>
                    <p className="font-sans text-sm font-medium text-r-text">{u.name}</p>
                    <p className="font-sans text-xs text-r-muted">{u.pkg || 'No package'} · {new Date(u.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge status={u.profile_status} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick stats panel */}
          <div className="space-y-4">
            {/* Payment breakdown */}
            <div className="glass-card p-5 anim-fade-up" style={{ animationDelay:'360ms' }}>
              <h3 className="font-sans text-xs font-semibold tracking-widest uppercase text-r-muted mb-4">Payment Status</h3>
              {[
                { label:'Pending', value: data.payments.pe||0, color:'var(--gold)', pct: data.payments.t ? Math.round((data.payments.pe/data.payments.t)*100) : 0 },
                { label:'Approved', value: data.payments.ap||0, color:'#22C55E', pct: data.payments.t ? Math.round((data.payments.ap/data.payments.t)*100) : 0 },
              ].map(row => (
                <div key={row.label} className="mb-3 last:mb-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-sans text-xs font-medium text-r-muted">{row.label}</span>
                    <span className="font-serif font-bold" style={{ color:row.color, fontSize:16 }}>{row.value}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background:'rgba(255,255,255,0.06)' }}>
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width:`${row.pct}%`, background:row.color }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Quick links */}
            {[
              { to:'/admin/profiles?status=pending',  label:'Review Pending Profiles',  value: data.users.pe||0,    color:'var(--gold)' },
              { to:'/admin/payments?status=pending',  label:'Approve Payments',         value: data.payments.pe||0, color:'var(--red)' },
            ].map((item,i) => (
              <a key={i} href={item.to}
                className="glass-card px-5 py-4 flex items-center justify-between hover:-translate-y-0.5 transition-all anim-fade-up"
                style={{ animationDelay:`${420+i*60}ms` }}
                onMouseEnter={e => e.currentTarget.style.borderColor='var(--border-red)'}
                onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}>
                <p className="font-sans text-sm font-medium text-r-text">{item.label}</p>
                <div className="flex items-center gap-3">
                  <span className="font-serif font-bold" style={{ fontSize:22, color:item.color }}>{item.value}</span>
                  <ArrowUpRight size={14} className="text-r-muted" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}