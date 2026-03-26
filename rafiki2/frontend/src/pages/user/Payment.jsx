import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import UserNav from '../../components/shared/UserNav';
import Badge from '../../components/shared/Badge';
import toast from 'react-hot-toast';
import { CreditCard, Info, CheckCircle } from 'lucide-react';

export default function UserPayment() {
  const [payments,   setPayments]   = useState([]);
  const [packages,   setPackages]   = useState([]);
  const [form,       setForm]       = useState({ package_id:'', reference:'', notes:'' });
  const [loading,    setLoading]    = useState(false);
  const [hasPending, setHasPending] = useState(false);

  const load = () => {
    api.get('/user/profile').then(r => {
      const pays = r.data.data.payments || [];
      setPayments(pays);
      setHasPending(pays.some(p => p.status === 'pending'));
    });
  };
  useEffect(() => {
    load();
    api.get('/public/packages').then(r => setPackages(r.data.data));
  }, []);

  const selectedPkg = packages.find(p => String(p.id) === String(form.package_id));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.package_id) { toast.error('Please select a package'); return; }
    setLoading(true);
    try {
      await api.post('/user/payment', form);
      toast.success('Payment submitted for review!');
      setForm({ package_id:'', reference:'', notes:'' });
      load();
    } catch(err) { toast.error(err.response?.data?.message || 'Submission failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-r-black">
      <UserNav />
      <main className="pt-20 pb-12 px-4 md:px-8 max-w-2xl mx-auto">
        <h1 className="font-display text-4xl tracking-wider mb-6">PAYMENT</h1>

        <div className="bg-r-red/10 border border-r-red/30 p-4 mb-6 flex gap-3 items-start">
          <Info size={16} className="text-r-red flex-shrink-0 mt-0.5" />
          <p className="text-sm text-gray-300 leading-relaxed">
            Select a package and submit your payment reference. Your profile goes <strong className="text-white">public</strong> after both <strong className="text-white">profile</strong> and <strong className="text-white">payment</strong> are approved.
          </p>
        </div>

        {!hasPending ? (
          <div className="bg-r-card border border-r-border p-6 mb-6">
            <h3 className="font-cond text-xs font-bold tracking-widest uppercase text-r-red border-b border-r-border pb-3 mb-5">Submit Payment</h3>
            <form onSubmit={submit} className="space-y-5">
              {/* Package cards */}
              <div>
                <label className="block font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-2">Select Package *</label>
                <div className="space-y-2">
                  {packages.map(pkg => (
                    <label key={pkg.id}
                      className={`flex items-start gap-3 p-3 border cursor-pointer transition-all ${String(form.package_id) === String(pkg.id) ? 'border-r-red bg-r-red/5' : 'border-r-border hover:border-r-red/50 bg-r-dark'}`}>
                      <input type="radio" name="pkg" value={pkg.id}
                        checked={String(form.package_id) === String(pkg.id)}
                        onChange={e => setForm(f => ({...f, package_id: e.target.value}))}
                        className="mt-0.5 accent-red-600" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between flex-wrap gap-1">
                          <span className="font-cond font-bold tracking-widest uppercase text-sm text-white">{pkg.name}</span>
                          <span className="font-display text-r-red text-xl tracking-wider">TZS {Number(pkg.price).toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">{pkg.description} · {pkg.duration} days listing</p>
                      </div>
                      {String(form.package_id) === String(pkg.id) && (
                        <CheckCircle size={16} className="text-r-red flex-shrink-0 mt-0.5" />
                      )}
                    </label>
                  ))}
                  {packages.length === 0 && <p className="text-gray-600 text-sm">No packages available.</p>}
                </div>
              </div>

              {/* Summary */}
              {selectedPkg && (
                <div className="bg-r-red/10 border border-r-red/30 p-3">
                  <p className="font-cond text-xs font-bold tracking-widest uppercase text-r-red">Payment Due</p>
                  <p className="font-display text-2xl text-white mt-1">TZS {Number(selectedPkg.price).toLocaleString()}</p>
                  <p className="text-xs text-gray-400">{selectedPkg.name} — {selectedPkg.duration} days</p>
                </div>
              )}

              <div>
                <label className="block font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-1">Transaction Reference *</label>
                <input type="text" required value={form.reference} onChange={e => setForm(f=>({...f,reference:e.target.value}))}
                  className="w-full bg-r-dark border border-r-border focus:border-r-red px-4 py-3 text-white text-sm outline-none"
                  placeholder="e.g. SI7HKD903" />
              </div>
              <div>
                <label className="block font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-1">Notes (optional)</label>
                <textarea rows={2} value={form.notes} onChange={e => setForm(f=>({...f,notes:e.target.value}))}
                  className="w-full bg-r-dark border border-r-border focus:border-r-red px-4 py-3 text-white text-sm outline-none resize-none"
                  placeholder="Any additional info..." />
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-r-red hover:bg-r-red-light text-white font-cond font-bold tracking-widest uppercase py-3 text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                <CreditCard size={16} />{loading ? 'Submitting...' : 'Submit Payment →'}
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-yellow-500/10 border border-yellow-500/30 p-5 mb-6">
            <p className="font-cond text-sm font-bold tracking-widest uppercase text-yellow-400">⏳ Payment Pending — Awaiting admin review</p>
          </div>
        )}

        {/* History */}
        {payments.length > 0 && (
          <div className="bg-r-card border border-r-border">
            <div className="px-5 py-4 border-b border-r-border">
              <h3 className="font-cond text-xs font-bold tracking-widest uppercase text-gray-400">Payment History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-r-border">
                  <tr>{['Date','Package','Amount','Ref','Status'].map(h =>
                    <th key={h} className="px-4 py-3 text-left font-cond text-xs font-bold tracking-widest uppercase text-gray-500">{h}</th>
                  )}</tr>
                </thead>
                <tbody>
                  {payments.map(p => (
                    <tr key={p.id} className="border-b border-white/5">
                      <td className="px-4 py-3 text-sm text-gray-400">{new Date(p.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{p.pkg_name || '—'}</td>
                      <td className="px-4 py-3 text-sm font-semibold">TZS {Number(p.amount).toLocaleString()}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{p.reference || '—'}</td>
                      <td className="px-4 py-3"><Badge status={p.status} /></td>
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