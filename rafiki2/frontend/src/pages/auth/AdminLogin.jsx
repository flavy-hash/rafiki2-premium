import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import Logo from '../../components/shared/Logo';
import { ShieldCheck, Eye, EyeOff } from 'lucide-react';

export default function AdminLogin() {
  const [form, setForm] = useState({ email:'', password:'' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);
  const { loginAdmin } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await loginAdmin(form.email, form.password);
      toast.success('Access granted');
      nav('/admin');
    } catch(err) { toast.error(err.response?.data?.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16" style={{ background:'var(--black)' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Logo size="lg" to="/" />
          <div className="inline-flex items-center gap-2 mt-4 px-3 py-1.5 rounded-full"
            style={{ background:'rgba(196,30,58,0.08)', border:'1px solid rgba(196,30,58,0.2)' }}>
            <ShieldCheck size={12} style={{ color:'var(--red)' }} />
            <span className="font-sans text-2xs font-semibold tracking-widest uppercase" style={{ color:'var(--red)' }}>
              Admin Portal
            </span>
          </div>
        </div>

        <div className="glass-card p-8 anim-scale-in" style={{ border:'1px solid rgba(196,30,58,0.15)' }}>
          <h1 className="font-serif font-bold text-r-text mb-1" style={{ fontSize:28 }}>Admin Login</h1>
          <p className="font-sans text-sm text-r-muted mb-6">Secure access only</p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="field-label">Admin Email</label>
              <input type="email" required value={form.email}
                onChange={e => setForm({...form, email:e.target.value})}
                placeholder="admin@rafiki.tz" className="input-field" />
            </div>
            <div>
              <label className="field-label">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required value={form.password}
                  onChange={e => setForm({...form, password:e.target.value})}
                  placeholder="••••••••" className="input-field pr-10" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-r-muted">
                  {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 font-semibold tracking-widest uppercase">
              <ShieldCheck size={16}/> {loading ? 'Authenticating...' : 'Enter Admin Panel'}
            </button>
          </form>

          <div className="mt-5 p-3 text-center" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)' }}>
            <p className="font-mono text-xs text-r-muted">admin@rafiki.tz / Admin@1234</p>
          </div>
        </div>

        <p className="text-center mt-4">
          <Link to="/" className="font-sans text-xs text-r-muted hover:text-r-text transition-colors">← Back to public site</Link>
        </p>
      </div>
    </div>
  );
}