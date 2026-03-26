import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import AdminNav from '../../components/shared/AdminNav';
import Badge from '../../components/shared/Badge';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle } from 'lucide-react';

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const load = () => {
    setLoading(true);
    api.get(`/admin/payments${filter?`?status=${filter}`:''}`).then(r=>{setPayments(r.data.data);setTotal(r.data.total);}).finally(()=>setLoading(false));
  };
  useEffect(()=>{ load(); }, [filter]);

  const review = async (id, status) => {
    try {
      await api.put(`/admin/payments/${id}`, { status });
      toast.success(`Payment ${status}!`); load();
    } catch(err) { toast.error(err.response?.data?.message||'Error'); }
  };

  return (
    <div className="min-h-screen bg-r-black">
      <AdminNav/>
      <main className="pt-20 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
        <h1 className="font-display text-4xl tracking-wider mb-6">PAYMENTS <span className="text-gray-600 text-2xl">({total})</span></h1>

        <div className="flex gap-3 mb-5">
          {['','pending','approved','rejected'].map(s=>(
            <button key={s} onClick={()=>setFilter(s)}
              className={`font-cond text-xs font-bold tracking-widest uppercase px-4 py-2 border transition-all ${filter===s?'bg-r-red border-r-red text-white':'border-r-border text-gray-400 hover:border-r-red'}`}>
              {s||'All'}
            </button>
          ))}
        </div>

        <div className="bg-r-card border border-r-border overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-r-border">
              <tr>{['#','User','Amount','Reference','Date','Status','Actions'].map(h=>(
                <th key={h} className="px-4 py-3 text-left font-cond text-xs font-bold tracking-widest uppercase text-gray-500">{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={7} className="px-4 py-8 text-center text-r-red font-display text-xl animate-pulse">LOADING...</td></tr>}
              {payments.map(p=>(
                <tr key={p.id} className="border-b border-white/5 hover:bg-white/2">
                  <td className="px-4 py-3 text-gray-500 text-sm">#{p.id}</td>
                  <td className="px-4 py-3">
                    <p className="text-sm font-semibold">{p.user_name}</p>
                    <p className="text-xs text-gray-500">{p.user_email}</p>
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold">TZS {Number(p.amount).toLocaleString()}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{p.reference||'—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">{new Date(p.created_at).toLocaleDateString()}</td>
                  <td className="px-4 py-3"><Badge status={p.status}/></td>
                  <td className="px-4 py-3">
                    {p.status==='pending' ? (
                      <div className="flex gap-2">
                        <button onClick={()=>review(p.id,'approved')} title="Approve" className="text-green-400 hover:text-green-300 transition-colors"><CheckCircle size={18}/></button>
                        <button onClick={()=>review(p.id,'rejected')} title="Reject" className="text-red-400 hover:text-red-300 transition-colors"><XCircle size={18}/></button>
                      </div>
                    ) : <span className="text-gray-600 text-xs">—</span>}
                  </td>
                </tr>
              ))}
              {!loading && payments.length===0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No payments.</td></tr>}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}