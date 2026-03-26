import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import UserNav from '../../components/shared/UserNav';
import toast from 'react-hot-toast';

export default function ProfileEdit() {
  const [form, setForm] = useState({ name:'', phone:'', whatsapp:'', location_id:'', sub_location_id:'', bio:'' });
  const [links,     setLinks]     = useState([]);
  const [locations, setLocations] = useState([]);
  const [subLocs,   setSubLocs]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const PLATFORMS = ['instagram','facebook','tiktok','twitter','youtube','other'];

  useEffect(() => {
    Promise.all([api.get('/user/profile'), api.get('/public/locations')]).then(([p, l]) => {
      const d = p.data.data;
      setForm({ name: d.name||'', phone: d.phone||'', whatsapp: d.whatsapp||'',
                location_id: d.location_id||'', sub_location_id: d.sub_location_id||'', bio: d.bio||'' });
      setLinks(d.social_links || []);
      setLocations(l.data.data);
      // Load sub-locations for existing location
      if (d.location_id) {
        api.get(`/public/sub-locations?location_id=${d.location_id}`).then(r => setSubLocs(r.data.data));
      }
    }).finally(() => setLoading(false));
  }, []);

  // Reload sub-locations when location_id changes
  useEffect(() => {
    if (!form.location_id) { setSubLocs([]); return; }
    api.get(`/public/sub-locations?location_id=${form.location_id}`).then(r => setSubLocs(r.data.data));
  }, [form.location_id]);

  const saveProfile = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.put('/user/profile', form);
      await api.put('/user/social-links', { links });
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const addLink    = () => setLinks(l => [...l, { platform:'instagram', url:'' }]);
  const removeLink = (i) => setLinks(l => l.filter((_,j) => j !== i));
  const setLink    = (i, k, v) => setLinks(l => l.map((item,j) => j===i ? {...item,[k]:v} : item));
  const setF       = (k, v) => setForm(f => ({ ...f, [k]: v }));

  if (loading) return <div className="min-h-screen bg-r-black flex items-center justify-center"><span className="font-display text-r-red text-3xl animate-pulse tracking-widest">LOADING...</span></div>;

  return (
    <div className="min-h-screen bg-r-black">
      <UserNav />
      <main className="pt-20 pb-12 px-4 md:px-8 max-w-2xl mx-auto">
        <h1 className="font-display text-4xl tracking-wider mb-6">EDIT PROFILE</h1>
        <form onSubmit={saveProfile}>
          <div className="bg-r-card border border-r-border p-6 mb-4 space-y-4">
            <h3 className="font-cond text-xs font-bold tracking-widest uppercase text-r-red border-b border-r-border pb-3">Profile Info</h3>

            <div>
              <label className="block font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-1">Full Name *</label>
              <input type="text" required value={form.name} onChange={e => setF('name', e.target.value)}
                className="w-full bg-r-dark border border-r-border focus:border-r-red px-4 py-3 text-white text-sm outline-none transition-colors" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-1">Phone</label>
                <input type="tel" value={form.phone} onChange={e => setF('phone', e.target.value)}
                  className="w-full bg-r-dark border border-r-border focus:border-r-red px-4 py-3 text-white text-sm outline-none transition-colors" />
              </div>
              <div>
                <label className="block font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-1">WhatsApp</label>
                <input type="tel" value={form.whatsapp} onChange={e => setF('whatsapp', e.target.value)}
                  className="w-full bg-r-dark border border-r-border focus:border-r-red px-4 py-3 text-white text-sm outline-none transition-colors" />
              </div>
            </div>

            {/* Location cascade */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-1">Location</label>
                <select value={form.location_id} onChange={e => { setF('location_id', e.target.value); setF('sub_location_id', ''); }}
                  className="w-full bg-r-dark border border-r-border focus:border-r-red px-4 py-3 text-white text-sm outline-none">
                  <option value="">Select location</option>
                  {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-1">Area / Street</label>
                <select value={form.sub_location_id} onChange={e => setF('sub_location_id', e.target.value)}
                  disabled={!form.location_id || subLocs.length === 0}
                  className={`w-full bg-r-dark border border-r-border focus:border-r-red px-4 py-3 text-white text-sm outline-none ${!form.location_id || subLocs.length === 0 ? 'opacity-40' : ''}`}>
                  <option value="">Select area</option>
                  {subLocs.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-1">Bio</label>
              <textarea rows={4} value={form.bio} onChange={e => setF('bio', e.target.value)}
                className="w-full bg-r-dark border border-r-border focus:border-r-red px-4 py-3 text-white text-sm outline-none resize-none" />
            </div>
          </div>

          {/* Social links */}
          <div className="bg-r-card border border-r-border p-6 mb-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-cond text-xs font-bold tracking-widest uppercase text-r-red">Social Media</h3>
              <button type="button" onClick={addLink}
                className="font-cond text-xs font-bold tracking-widest uppercase text-r-red hover:text-r-red-light">+ Add</button>
            </div>
            <div className="space-y-2">
              {links.map((l, i) => (
                <div key={i} className="flex gap-2">
                  <select value={l.platform} onChange={e => setLink(i, 'platform', e.target.value)}
                    className="bg-r-dark border border-r-border text-white text-sm px-3 py-2 outline-none font-cond min-w-[120px]">
                    {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <input type="url" value={l.url} onChange={e => setLink(i, 'url', e.target.value)}
                    placeholder="https://..." className="flex-1 bg-r-dark border border-r-border focus:border-r-red px-3 py-2 text-white text-sm outline-none" />
                  <button type="button" onClick={() => removeLink(i)}
                    className="px-3 py-2 border border-r-border text-gray-400 hover:text-red-400 hover:border-red-400 transition-colors text-sm">✕</button>
                </div>
              ))}
              {links.length === 0 && <p className="text-gray-600 text-sm">No links added.</p>}
            </div>
          </div>

          <button type="submit" disabled={saving}
            className="w-full bg-r-red hover:bg-r-red-light text-white font-cond font-bold tracking-widest uppercase py-3 text-sm transition-all disabled:opacity-50">
            {saving ? 'Saving...' : 'Save Changes →'}
          </button>
        </form>
      </main>
    </div>
  );
}