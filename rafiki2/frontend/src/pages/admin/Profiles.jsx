import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import AdminNav from '../../components/shared/AdminNav';
import Badge from '../../components/shared/Badge';
import { Search, Eye, Trash2, Star, StarOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { mediaUrl, avatarPlaceholder } from '../../utils/helpers';

export default function AdminProfiles() {
  const [profiles, setProfiles] = useState([]);
  const [locations, setLocations] = useState([]);
  const [filters, setFilters] = useState({ status:'', location_id:'', search:'' });
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const load = () => {
    setLoading(true);
    const p = new URLSearchParams(filters);
    api.get(`/admin/profiles?${p}`).then(r => { setProfiles(r.data.data); setTotal(r.data.total); }).finally(()=>setLoading(false));
  };

  useEffect(() => { api.get('/admin/locations').then(r => setLocations(r.data.data)); }, []);
  useEffect(() => { load(); }, [filters]);

  const setStatus = async (id, profile_status) => {
    await api.put(`/admin/profiles/${id}/status`, { profile_status });
    toast.success(`Profile ${profile_status}`); load();
  };

  const toggleFeatured = async (id) => {
    await api.put(`/admin/profiles/${id}/featured`);
    toast.success('Updated'); load();
  };

  const del = async (id) => {
    if (!window.confirm('Delete this profile?')) return;
    await api.delete(`/admin/profiles/${id}`);
    toast.success('Deleted'); load();
  };

  return (
    <div className="min-h-screen bg-r-black">
      <AdminNav/>
      <main className="pt-20 pb-12 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="font-display text-4xl tracking-wider">PROFILES <span className="text-gray-600 text-2xl">({total})</span></h1>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-5">
          <div className="flex items-center gap-2 bg-r-card border border-r-border px-3 py-2 flex-1 min-w-[180px]">
            <Search size={14} className="text-gray-500"/>
            <input value={filters.search} onChange={e=>setFilters(f=>({...f,search:e.target.value}))}
              placeholder="Search name..." className="bg-transparent text-white text-sm outline-none flex-1"/>
          </div>
          <select value={filters.status} onChange={e=>setFilters(f=>({...f,status:e.target.value}))}
            className="bg-r-card border border-r-border text-white text-sm px-3 py-2 outline-none font-cond">
            <option value="">All Status</option>
            {['pending','approved','rejected'].map(s=><option key={s} value={s}>{s}</option>)}
          </select>
          <select value={filters.location_id} onChange={e=>setFilters(f=>({...f,location_id:e.target.value}))}
            className="bg-r-card border border-r-border text-white text-sm px-3 py-2 outline-none font-cond">
            <option value="">All Locations</option>
            {locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </div>

        <div className="bg-r-card border border-r-border overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-r-border">
              <tr>{['Photo','Name','Location','Profile','Payment','Featured','Reported','Actions'].map(h=>(
                <th key={h} className="px-4 py-3 text-left font-cond text-xs font-bold tracking-widest uppercase text-gray-500">{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={8} className="px-4 py-8 text-center text-r-red font-display text-xl animate-pulse">LOADING...</td></tr>}
              {!loading && profiles.map(u => {
                const photo = u.profile_photo ? mediaUrl(u.profile_photo) : avatarPlaceholder(u.name);
                return (
                  <tr key={u.id} className="border-b border-white/5 hover:bg-white/2">
                    <td className="px-4 py-3">
                      <img src={photo} alt="" className="w-10 h-10 object-cover border border-r-border"
                        onError={e=>{ e.target.src = avatarPlaceholder(u.name); }}/>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-semibold">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-400">{u.location||'—'}</td>
                    <td className="px-4 py-3">
                      <select value={u.profile_status} onChange={e=>setStatus(u.id,e.target.value)}
                        className="border border-r-border text-xs px-2 py-1 outline-none font-cond"
                        style={{ background: 'var(--deep)', color: 'var(--text)' }}>
                        {['pending','approved','rejected'].map(s=>(
                          <option key={s} value={s} style={{ background: 'var(--deep)', color: 'var(--text)' }}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3"><Badge status={u.payment_status}/></td>
                    <td className="px-4 py-3">
                      <button onClick={()=>toggleFeatured(u.id)} className={u.is_featured?'text-yellow-400 hover:text-gray-400':'text-gray-600 hover:text-yellow-400'} title={u.is_featured?'Remove featured':'Mark featured'}>
                        {u.is_featured?<Star size={16} fill="currentColor"/>:<StarOff size={16}/>}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-400">{u.is_reported||0}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link to={`/admin/profiles/${u.id}`} title="View" className="text-gray-400 hover:text-white transition-colors"><Eye size={16}/></Link>
                        <button onClick={()=>del(u.id)} title="Delete" className="text-gray-400 hover:text-red-400 transition-colors"><Trash2 size={16}/></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!loading && profiles.length===0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No profiles found.</td></tr>}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}