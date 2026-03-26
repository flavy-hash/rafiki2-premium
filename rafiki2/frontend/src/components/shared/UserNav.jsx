import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Logo from './Logo';
import { LayoutDashboard, Image, CreditCard, Edit, Globe, LogOut, Menu, X } from 'lucide-react';

const NAV = [
  { to:'/dashboard',    label:'Dashboard', icon:LayoutDashboard },
  { to:'/edit-profile', label:'Profile',   icon:Edit },
  { to:'/media',        label:'Media',     icon:Image },
  { to:'/payment',      label:'Payment',   icon:CreditCard },
];

export default function UserNav() {
  const { logout, user } = useAuth();
  const nav  = useNavigate();
  const loc  = useLocation();
  const [open, setOpen] = useState(false);
  const active = (to) => loc.pathname === to;

  return (
    <nav className="nav-glass fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-4 md:px-8 justify-between">
      <Logo size="sm" />
      <div className="hidden md:flex items-center">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to}
            className={`flex items-center gap-1.5 px-3 py-2 font-sans text-xs font-medium tracking-widest uppercase transition-all ${active(to) ? 'text-r-red' : 'text-r-muted hover:text-r-text'}`}>
            <Icon size={13} />{label}
          </Link>
        ))}
        <Link to="/" className="flex items-center gap-1.5 px-3 py-2 font-sans text-xs font-medium tracking-widest uppercase transition-all text-r-muted hover:text-r-text">
          <Globe size={13} /> Public
        </Link>
      </div>
      <div className="flex items-center gap-3">
        <span className="hidden md:block font-sans text-xs text-r-muted">{user?.name?.split(' ')[0]}</span>
        <button onClick={() => { logout(); nav('/'); }}
          className="text-r-muted hover:text-r-red transition-colors" aria-label="Sign out">
          <LogOut size={16} />
        </button>
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <div className="absolute top-16 left-0 right-0 nav-glass border-t anim-slide-down"
          style={{ borderColor: 'var(--border)' }}>
          {[...NAV, { to:'/', label:'Public Site', icon:Globe }].map(({ to, label, icon: Icon }) => (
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