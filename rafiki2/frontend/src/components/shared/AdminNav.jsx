import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Logo from './Logo';
import { LayoutDashboard, Users, CreditCard, MapPin, Package, LogOut, Menu, X } from 'lucide-react';

const NAV = [
  { to:'/admin',           label:'Dashboard', icon:LayoutDashboard },
  { to:'/admin/profiles',  label:'Profiles',  icon:Users },
  { to:'/admin/payments',  label:'Payments',  icon:CreditCard },
  { to:'/admin/packages',  label:'Packages',  icon:Package },
  { to:'/admin/locations', label:'Locations', icon:MapPin },
];

export default function AdminNav() {
  const { logout, admin } = useAuth();
  const nav  = useNavigate();
  const loc  = useLocation();
  const [open, setOpen] = useState(false);
  const active = (to) => loc.pathname === to;

  return (
    <nav className="nav-glass fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-4 md:px-8 justify-between">
      <Logo size="sm" to="/admin" />

      <div className="hidden md:flex items-center">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to}
            className={`flex items-center gap-1.5 px-3 py-2 font-sans text-xs font-medium tracking-widest uppercase transition-all ${active(to) ? 'text-r-red' : 'text-r-muted hover:text-r-text'}`}>
            <Icon size={13} />{label}
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden md:block font-sans text-xs text-r-muted">{admin?.name}</span>
        <button onClick={() => { logout(); nav('/admin/login'); }}
          className="flex items-center gap-1.5 font-sans text-xs font-medium tracking-widest uppercase transition-colors text-r-muted hover:text-r-red">
          <LogOut size={14} /> Sign out
        </button>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="absolute top-16 left-0 right-0 nav-glass border-t anim-slide-down"
          style={{ borderColor: 'var(--border)' }}>
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-6 py-3.5 font-sans text-sm font-medium border-b ${active(to) ? 'text-r-red' : 'text-r-muted'}`}
              style={{ borderColor: 'var(--border)' }}>
              <Icon size={16} />{label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}