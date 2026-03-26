import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import Logo from '../../components/shared/Logo';
import { LogIn, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [form, setForm] = useState({ email:'', password:'' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);
  const { loginUser } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await loginUser(form.email, form.password);
      toast.success('Welcome back!');
      nav('/dashboard');
    } catch(err) { toast.error(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex" style={{ background:'var(--black)' }}>
      {/* Left panel (desktop) */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 overflow-hidden"
        style={{ background:'var(--deep)', borderRight:'1px solid var(--border)' }}>
        <div className="hero-glow" style={{ width:400, height:400, background:'rgba(196,30,58,0.1)', top:'30%', left:'50%', transform:'translate(-50%,-50%)' }} />
        <Logo size="lg" to="/" />
        <div className="relative z-10">
          <h2 className="font-serif font-black text-r-text leading-tight mb-4" style={{ fontSize:'clamp(36px, 4vw, 52px)' }}>
            Tanzania's<br />
            <span style={{ color:'var(--red)' }}>Premier</span> Directory
          </h2>
          <p className="font-sans text-r-muted leading-relaxed" style={{ fontSize:15 }}>
            Connect with verified profiles across the country. Sign in to manage your presence.
          </p>
        </div>
        <p className="font-sans text-xs text-r-muted tracking-widest uppercase">© 2026 RAFIKI</p>
      </div>

      {/* Right: Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-10 text-center"><Logo size="lg" to="/" /></div>

          <h1 className="font-serif font-bold text-r-text mb-2 anim-fade-up" style={{ fontSize:32 }}>Welcome back</h1>
          <p className="font-sans text-sm text-r-muted mb-8 anim-fade-up delay-50">Sign in to your account</p>

          <form onSubmit={submit} className="space-y-4 anim-fade-up delay-100">
            <div>
              <label className="field-label">Email</label>
              <input type="email" required value={form.email}
                onChange={e => setForm({...form, email:e.target.value})}
                placeholder="you@example.com" className="input-field" />
            </div>
            <div>
              <label className="field-label">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required value={form.password}
                  onChange={e => setForm({...form, password:e.target.value})}
                  placeholder="••••••••" className="input-field pr-10" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-r-muted hover:text-r-text transition-colors">
                  {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 font-semibold tracking-widest uppercase">
              <LogIn size={16}/> {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 space-y-3 text-center">
            <p className="font-sans text-sm text-r-muted">
              No account? <Link to="/register" style={{ color:'var(--red)' }} className="font-medium hover:underline">Create profile</Link>
            </p>
            <Link to="/admin/login" className="font-sans text-xs text-r-muted hover:text-r-text transition-colors">Admin login →</Link>
          </div>

          <div className="mt-8 p-3 text-center" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)' }}>
            <p className="font-mono text-xs text-r-muted">Demo: amina@rafiki.tz / User@1234</p>
          </div>
        </div>
      </div>
    </div>
  );
}