import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import AdminNav from '../../components/shared/AdminNav';
import Badge from '../../components/shared/Badge';
import { mediaUrl, avatarPlaceholder } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { ArrowLeft, Star, Trash2 } from 'lucide-react';

export default function AdminProfileView() {
  const { id } = useParams();
  const nav = useNavigate();
  const [profile, setProfile] = useState(null);

  const load = () => api.get(`/admin/profiles/${id}`).then(r => setProfile(r.data.data));
  useEffect(() => { load(); }, [id]);

  const setStatus = async (profile_status) => {
    await api.put(`/admin/profiles/${id}/status`, { profile_status });
    toast.success(`Profile ${profile_status}`); load();
  };
  const toggleFeatured = async () => {
    await api.put(`/admin/profiles/${id}/featured`);
    toast.success('Updated'); load();
  };
  const del = async () => {
    if (!window.confirm('Delete?')) return;
    await api.delete(`/admin/profiles/${id}`);
    nav('/admin/profiles');
  };

  if (!profile) return <div className="min-h-screen bg-r-black flex items-center justify-center"><span className="font-display text-r-red text-4xl animate-pulse">LOADING...</span></div>;

  const photos = profile.media?.filter(m=>m.type==='photo')||[];
  const videos = profile.media?.filter(m=>m.type==='video')||[];
  const photo = profile.profile_photo ? mediaUrl(profile.profile_photo) : avatarPlaceholder(profile.name);

  return (
    <div className="min-h-screen bg-r-black">
      <AdminNav/>
      <main className="pt-20 pb-12 px-4 md:px-8 max-w-5xl mx-auto">
        <button onClick={()=>nav('/admin/profiles')} className="flex items-center gap-2 text-gray-500 hover:text-white font-cond text-xs font-bold tracking-widest uppercase mb-6 transition-colors">
          <ArrowLeft size={14}/> All Profiles
        </button>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Left: Photo & Controls */}
          <div>
            <img src={photo} alt={profile.name} className="w-full aspect-[3/4] object-cover border border-r-border mb-4"
              onError={e=>{ e.target.src=avatarPlaceholder(profile.name); }}/>
            {/* Approve/Reject buttons */}
            <div className="space-y-2 mb-4">
              {['approved','rejected','pending'].map(s => (
                <button key={s} onClick={()=>setStatus(s)}
                  className={`w-full py-2 font-cond text-xs font-bold tracking-widest uppercase border transition-all ${profile.profile_status===s ? 'bg-r-red border-r-red text-white' : 'border-r-border text-gray-400 hover:border-r-red hover:text-white'}`}>
                  {s==='approved'?'✅ Approve':s==='rejected'?'❌ Reject':'⏳ Set Pending'}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={toggleFeatured} className={`flex-1 py-2 font-cond text-xs font-bold tracking-widest uppercase border transition-all flex items-center justify-center gap-2 ${profile.is_featured?'bg-yellow-500/20 border-yellow-500/50 text-yellow-300':'border-r-border text-gray-400 hover:border-yellow-500/50 hover:text-yellow-300'}`}>
                <Star size={13} fill={profile.is_featured?'currentColor':'none'}/>{profile.is_featured?'Unfeature':'Feature'}
              </button>
              <button onClick={del} className="flex items-center gap-1.5 px-3 py-2 border border-r-border text-red-400 hover:border-red-400 hover:bg-red-400/10 transition-all font-cond text-xs font-bold tracking-widest uppercase">
                <Trash2 size={13}/>Delete
              </button>
            </div>
          </div>

          {/* Right: Details */}
          <div className="md:col-span-2 space-y-4">
            <div className="bg-r-card border border-r-border p-5">
              <div className="flex items-start justify-between flex-wrap gap-2 mb-4">
                <h1 className="font-display text-3xl tracking-wider">{profile.name}</h1>
                <div className="flex gap-2 flex-wrap">
                  <Badge status={profile.profile_status}/><Badge status={profile.payment_status}/>
                  {profile.is_featured===1 && <Badge status="featured"/>}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                <div><p className="font-cond text-xs font-bold tracking-widest uppercase text-gray-500 mb-1">Email</p><p className="text-gray-300">{profile.email}</p></div>
                <div><p className="font-cond text-xs font-bold tracking-widest uppercase text-gray-500 mb-1">Phone</p><p className="text-gray-300">{profile.phone||'—'}</p></div>
                <div><p className="font-cond text-xs font-bold tracking-widest uppercase text-gray-500 mb-1">WhatsApp</p><p className="text-gray-300">{profile.whatsapp||'—'}</p></div>
                <div><p className="font-cond text-xs font-bold tracking-widest uppercase text-gray-500 mb-1">Location</p><p className="text-gray-300">{profile.location||'—'}</p></div>
                <div><p className="font-cond text-xs font-bold tracking-widest uppercase text-gray-500 mb-1">Reports</p><p className="text-gray-300">{profile.is_reported||0}</p></div>
                <div><p className="font-cond text-xs font-bold tracking-widest uppercase text-gray-500 mb-1">Joined</p><p className="text-gray-300">{new Date(profile.created_at).toLocaleDateString()}</p></div>
              </div>
              {profile.bio && <><p className="font-cond text-xs font-bold tracking-widest uppercase text-gray-500 mb-1">Bio</p><p className="text-sm text-gray-300">{profile.bio}</p></>}
            </div>

            {/* Media */}
            {photos.length > 0 && (
              <div className="bg-r-card border border-r-border p-5">
                <p className="font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-3">{photos.length} Photos</p>
                <div className="grid grid-cols-4 gap-2">
                  {photos.map(m => <img key={m.id} src={mediaUrl(m.url)} alt="" className="aspect-square object-cover border border-r-border" onError={e=>e.target.style.display='none'}/>)}
                </div>
              </div>
            )}

            {/* Payments */}
            {profile.payments?.length > 0 && (
              <div className="bg-r-card border border-r-border">
                <div className="px-5 py-4 border-b border-r-border">
                  <p className="font-cond text-xs font-bold tracking-widest uppercase text-gray-400">Payment History</p>
                </div>
                <table className="w-full">
                  <thead className="border-b border-r-border">
                    <tr>{['Date','Amount','Reference','Status'].map(h=><th key={h} className="px-4 py-2.5 text-left font-cond text-xs font-bold tracking-widest uppercase text-gray-500">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {profile.payments.map(p=>(
                      <tr key={p.id} className="border-b border-white/5">
                        <td className="px-4 py-2.5 text-xs text-gray-400">{new Date(p.created_at).toLocaleDateString()}</td>
                        <td className="px-4 py-2.5 text-sm">TZS {Number(p.amount).toLocaleString()}</td>
                        <td className="px-4 py-2.5 text-xs text-gray-500">{p.reference||'—'}</td>
                        <td className="px-4 py-2.5"><Badge status={p.status}/></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}