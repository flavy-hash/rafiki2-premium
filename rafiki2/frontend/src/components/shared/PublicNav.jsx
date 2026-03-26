import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Logo from './Logo';
import { Menu, X, Compass, LogIn, UserPlus, LayoutDashboard, ShieldCheck } from 'lucide-react';

export default function PublicNav() {
  const { isUser, isAdmin } = useAuth();
  const [open,      setOpen]      = useState(false);
  const [scrolled,  setScrolled]  = useState(false);
  const loc = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [loc.pathname]);

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-4 md:px-8 justify-between transition-all duration-300 ${scrolled ? 'nav-glass' : 'bg-transparent'}`}>
        <Logo size="sm" />

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-2">
          <Link to="/" className="flex items-center gap-1.5 px-3 py-2 font-sans text-xs font-medium tracking-widest uppercase transition-colors hover:text-white text-r-muted">
            <Compass size={13} /> Discover
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-3">
          {!isUser && !isAdmin && (
            <>
              <Link to="/login" className="btn-ghost text-xs py-2 px-4 font-medium tracking-widest uppercase">
                <LogIn size={13} /> Sign In
              </Link>
              <Link to="/register" className="btn-primary text-xs py-2 px-4 font-semibold tracking-widest uppercase">
                <UserPlus size={13} /> Create Profile
              </Link>
            </>
          )}
          {isUser && (
            <Link to="/dashboard" className="btn-primary text-xs py-2 px-4 font-semibold tracking-widest uppercase">
              <LayoutDashboard size={13} /> Dashboard
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" className="btn-primary text-xs py-2 px-4 font-semibold tracking-widest uppercase">
              <ShieldCheck size={13} /> Admin Panel
            </Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden w-9 h-9 flex items-center justify-center rounded-full transition-colors"
          style={{ background: open ? 'rgba(196,30,58,0.15)' : 'transparent' }}
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      {/* Mobile menu overlay */}
      {open && (
        <div className="fixed inset-0 z-40 flex flex-col pt-16 anim-fade-in"
          style={{ background: 'rgba(8,8,8,0.97)', backdropFilter:'blur(20px)' }}>
          <div className="flex flex-col px-6 py-8 gap-2">
            <Link to="/" className="flex items-center gap-3 px-4 py-4 font-sans font-medium text-base border-b anim-fade-up delay-50"
              style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>
              <Compass size={18} className="text-r-red" /> Discover
            </Link>
            {!isUser && !isAdmin && (
              <>
                <Link to="/login" className="flex items-center gap-3 px-4 py-4 font-sans font-medium text-base border-b anim-fade-up delay-100"
                  style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>
                  <LogIn size={18} className="text-r-red" /> Sign In
                </Link>
                <Link to="/register" className="flex items-center gap-3 px-4 py-4 font-sans font-medium text-base anim-fade-up delay-150"
                  style={{ color: 'var(--text)' }}>
                  <UserPlus size={18} className="text-r-red" /> Create Profile
                </Link>
              </>
            )}
            {isUser && (
              <Link to="/dashboard" className="flex items-center gap-3 px-4 py-4 font-sans font-medium text-base anim-fade-up delay-100"
                style={{ color: 'var(--text)' }}>
                <LayoutDashboard size={18} className="text-r-red" /> Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}