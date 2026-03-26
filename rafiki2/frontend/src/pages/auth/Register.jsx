import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import Logo from '../../components/shared/Logo';
import { CheckCircle, Eye, EyeOff, UserPlus } from 'lucide-react';

export default function Register() {
  const [step,      setStep]      = useState(1); // 1: info, 2: package
  const [form,      setForm]      = useState({ name:'', email:'', password:'', phone:'', whatsapp:'', location_id:'', sub_location_id:'', bio:'', package_id:'' });
  const [locations, setLocations] = useState([]);
  const [subLocs,   setSubLocs]   = useState([]);
  const [packages,  setPackages]  = useState([]);
  const [showPw,    setShowPw]    = useState(false);
  const [loading,   setLoading]   = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    Promise.all([api.get('/public/locations'), api.get('/public/packages')])
      .then(([l,p]) => { setLocations(l.data.data); setPackages(p.data.data); });
  }, []);

  useEffect(() => {
    setForm(f => ({ ...f, sub_location_id:'' }));
    if (!form.location_id) { setSubLocs([]); return; }
    api.get(`/public/sub-locations?location_id=${form.location_id}`).then(r => setSubLocs(r.data.data));
  }, [form.location_id]);

  const set = (k, v) => setForm(f => ({ ...f, [k]:v }));

  const nextStep = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error('Please fill required fields'); return; }
    setStep(2);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.package_id) { toast.error('Please select a package'); return; }
    setLoading(true);
    try {
      await api.post('/auth/register', form);
      toast.success('Account created! Log in and submit payment to go public.');
      nav('/login');
    } catch(err) { toast.error(err.response?.data?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  const selectedPkg = packages.find(p => String(p.id) === String(form.package_id));

  return (
    <div className="min-h-screen flex" style={{ background:'var(--black)' }}>
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-2/5 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background:'var(--deep)', borderRight:'1px solid var(--border)' }}>
        <div className="hero-glow" style={{ width:350, height:350, background:'rgba(196,30,58,0.08)', top:'40%', left:'40%', transform:'translate(-50%,-50%)' }} />
        <Logo size="lg" to="/" />
        <div className="relative z-10">
          {/* Step indicator */}
          <div className="flex items-center gap-3 mb-8">
            {[1, 2].map(s => (
              <React.Fragment key={s}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-serif font-bold text-sm transition-all ${step >= s ? 'text-white' : 'text-r-muted'}`}
                  style={{ background: step >= s ? 'var(--red)' : 'rgba(255,255,255,0.08)', border: `1px solid ${step >= s ? 'var(--red)' : 'var(--border)'}` }}>
                  {step > s ? <CheckCircle size={14} /> : s}
                </div>
                {s < 2 && <div className="flex-1 h-px" style={{ background: step > s ? 'var(--red)' : 'var(--border)' }} />}
              </React.Fragment>
            ))}
          </div>
          <h2 className="font-serif font-black text-r-text leading-tight mb-3" style={{ fontSize:'clamp(28px,3.5vw,42px)' }}>
            {step === 1 ? 'Create your profile' : 'Choose your package'}
          </h2>
          <p className="font-sans text-r-muted leading-relaxed" style={{ fontSize:14 }}>
            {step === 1
              ? 'Fill in your details. Your profile will be reviewed before it appears publicly.'
              : 'Select the listing package that suits you. Payment is submitted after login.'}
          </p>
        </div>
        <p className="font-sans text-xs text-r-muted tracking-widest uppercase">© 2026 RAFIKI</p>
      </div>

      {/* Right: Form */}
      <div className="flex-1 flex items-start justify-center px-6 py-16 overflow-y-auto">
        <div className="w-full max-w-lg">
          <div className="lg:hidden mb-8"><Logo size="md" to="/" /></div>

          {/* Step 1 */}
          {step === 1 && (
            <form onSubmit={nextStep} className="space-y-4 anim-fade-up">
              <h2 className="font-serif font-bold text-r-text mb-6 lg:hidden" style={{ fontSize:26 }}>Your details</h2>

              <div>
                <label className="field-label">Full Name *</label>
                <input type="text" required value={form.name} onChange={e => set('name',e.target.value)}
                  placeholder="Amina Kimaro" className="input-field" />
              </div>
              <div>
                <label className="field-label">Email Address *</label>
                <input type="email" required value={form.email} onChange={e => set('email',e.target.value)}
                  placeholder="you@example.com" className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="field-label">Phone</label>
                  <input type="tel" value={form.phone} onChange={e => set('phone',e.target.value)}
                    placeholder="255712..." className="input-field" />
                </div>
                <div>
                  <label className="field-label">WhatsApp</label>
                  <input type="tel" value={form.whatsapp} onChange={e => set('whatsapp',e.target.value)}
                    placeholder="255712..." className="input-field" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="field-label">Location</label>
                  <select value={form.location_id} onChange={e => set('location_id',e.target.value)}
                    className="input-field">
                    <option value="">Select city</option>
                    {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="field-label">Area / Street</label>
                  <select value={form.sub_location_id} onChange={e => set('sub_location_id',e.target.value)}
                    disabled={!form.location_id || !subLocs.length}
                    className="input-field"
                    style={{ opacity: !form.location_id || !subLocs.length ? 0.45 : 1 }}>
                    <option value="">Select area</option>
                    {subLocs.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="field-label">Bio</label>
                <textarea rows={3} value={form.bio} onChange={e => set('bio',e.target.value)}
                  placeholder="Tell people about yourself..."
                  className="input-field resize-none" />
              </div>
              <div>
                <label className="field-label">Password *</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} required value={form.password}
                    onChange={e => set('password',e.target.value)}
                    placeholder="Min. 6 characters" className="input-field pr-10" />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-r-muted">
                    {showPw ? <EyeOff size={16}/> : <Eye size={16}/>}
                  </button>
                </div>
              </div>
              <button type="submit" className="btn-primary w-full py-4 font-semibold tracking-widest uppercase text-sm mt-2">
                Continue to Package Selection →
              </button>
              <p className="text-center font-sans text-sm text-r-muted">
                Already have an account? <Link to="/login" style={{ color:'var(--red)' }} className="font-medium">Sign in</Link>
              </p>
            </form>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <form onSubmit={submit} className="anim-fade-up">
              <div className="flex items-center gap-3 mb-6">
                <button type="button" onClick={() => setStep(1)}
                  className="font-sans text-xs text-r-muted hover:text-r-text transition-colors flex items-center gap-1">
                  ← Back
                </button>
                <h2 className="font-serif font-bold text-r-text lg:hidden" style={{ fontSize:22 }}>Select Package</h2>
              </div>

              <div className="space-y-3 mb-6">
                {packages.map(pkg => (
                  <label key={pkg.id}
                    className={`package-card flex gap-4 cursor-pointer ${String(form.package_id) === String(pkg.id) ? 'selected' : ''}`}
                    onClick={() => set('package_id', String(pkg.id))}>
                    <div className="pt-0.5">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${String(form.package_id) === String(pkg.id) ? 'border-r-red' : 'border-r-subtle'}`}
                        style={{ borderColor: String(form.package_id) === String(pkg.id) ? 'var(--red)' : 'var(--subtle)' }}>
                        {String(form.package_id) === String(pkg.id) && (
                          <div className="w-2.5 h-2.5 rounded-full" style={{ background:'var(--red)' }} />
                        )}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <span className="font-serif font-bold text-r-text" style={{ fontSize:18 }}>{pkg.name}</span>
                        <div className="text-right flex-shrink-0">
                          <p className="font-serif font-bold text-r-red" style={{ fontSize:20 }}>
                            TZS {Number(pkg.price).toLocaleString()}
                          </p>
                          <p className="font-sans text-2xs text-r-muted">{pkg.duration} days</p>
                        </div>
                      </div>
                      {pkg.description && (
                        <p className="font-sans text-xs text-r-muted leading-relaxed">{pkg.description}</p>
                      )}
                    </div>
                  </label>
                ))}
              </div>

              {selectedPkg && (
                <div className="mb-5 px-4 py-3 flex items-center justify-between"
                  style={{ background:'rgba(196,30,58,0.06)', border:'1px solid rgba(196,30,58,0.2)' }}>
                  <div>
                    <p className="font-sans text-xs text-r-muted">Selected: <strong className="text-r-text">{selectedPkg.name}</strong></p>
                    <p className="font-sans text-xs text-r-muted">Due after approval: <strong style={{ color:'var(--red)' }}>TZS {Number(selectedPkg.price).toLocaleString()}</strong></p>
                  </div>
                  <CheckCircle size={20} style={{ color:'var(--red)' }} />
                </div>
              )}

              <button type="submit" disabled={loading}
                className="btn-primary w-full py-4 font-semibold tracking-widest uppercase text-sm">
                <UserPlus size={16} /> {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}