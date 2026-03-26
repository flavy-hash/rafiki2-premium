import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import AdminNav from '../../components/shared/AdminNav';
import Badge from '../../components/shared/Badge';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Power, ChevronDown, ChevronRight, X } from 'lucide-react';

export default function AdminLocations() {
  const [locations,  setLocations]  = useState([]);
  const [subLocs,    setSubLocs]    = useState([]);
  const [expanded,   setExpanded]   = useState({});
  const [showAdd,    setShowAdd]    = useState(false);
  const [newLocName, setNewLocName] = useState('');
  const [editLoc,    setEditLoc]    = useState(null);
  const [editLocName,setEditLocName]= useState('');
  // Sub-location add
  const [addSubFor,  setAddSubFor]  = useState(null);
  const [newSubName, setNewSubName] = useState('');
  const [editSub,    setEditSub]    = useState(null);
  const [editSubName,setEditSubName]= useState('');

  const loadAll = async () => {
    const [l, s] = await Promise.all([
      api.get('/admin/locations'),
      api.get('/admin/sub-locations'),
    ]);
    setLocations(l.data.data);
    setSubLocs(s.data.data);
  };
  useEffect(() => { loadAll(); }, []);

  const subsForLoc = (lid) => subLocs.filter(s => s.location_id === lid);

  // Location CRUD
  const addLoc = async (e) => {
    e.preventDefault();
    try { await api.post('/admin/locations', { name: newLocName.trim() }); toast.success('Added'); setNewLocName(''); setShowAdd(false); loadAll(); }
    catch(err) { toast.error(err.response?.data?.message || 'Error'); }
  };
  const saveLoc = async (id) => {
    await api.put(`/admin/locations/${id}`, { name: editLocName }); toast.success('Updated'); setEditLoc(null); loadAll();
  };
  const toggleLoc = async (id) => { await api.put(`/admin/locations/${id}/toggle`); loadAll(); };
  const delLoc = async (id) => {
    if (!window.confirm('Delete location? This also removes sub-locations.')) return;
    await api.delete(`/admin/locations/${id}`); toast.success('Deleted'); loadAll();
  };

  // Sub-location CRUD
  const addSub = async (e) => {
    e.preventDefault();
    try { await api.post('/admin/sub-locations', { location_id: addSubFor, name: newSubName.trim() }); toast.success('Added'); setNewSubName(''); setAddSubFor(null); loadAll(); }
    catch(err) { toast.error(err.response?.data?.message || 'Error'); }
  };
  const saveSub = async (id) => {
    await api.put(`/admin/sub-locations/${id}`, { name: editSubName }); setEditSub(null); loadAll();
  };
  const toggleSub = async (id) => { await api.put(`/admin/sub-locations/${id}/toggle`); loadAll(); };
  const delSub = async (id) => { if (!window.confirm('Delete sub-location?')) return; await api.delete(`/admin/sub-locations/${id}`); loadAll(); };

  const toggleExpand = (id) => setExpanded(e => ({ ...e, [id]: !e[id] }));

  return (
    <div className="min-h-screen bg-r-black">
      <AdminNav />
      <main className="pt-20 pb-12 px-4 md:px-8 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-4xl tracking-wider">LOCATIONS</h1>
          <button onClick={() => setShowAdd(s => !s)}
            className="flex items-center gap-2 bg-r-red hover:bg-r-red-light text-white font-cond text-xs font-bold tracking-widest uppercase px-4 py-2.5 transition-all">
            <Plus size={14} /> Add Location
          </button>
        </div>

        {/* Add location form */}
        {showAdd && (
          <form onSubmit={addLoc} className="bg-r-card border border-r-red/40 p-4 mb-4 flex gap-3">
            <input type="text" required value={newLocName} onChange={e => setNewLocName(e.target.value)}
              placeholder="New location name..." autoFocus
              className="flex-1 bg-r-dark border border-r-border focus:border-r-red px-4 py-2.5 text-white text-sm outline-none" />
            <button type="submit" className="bg-r-red text-white font-cond text-xs font-bold tracking-widest uppercase px-5 py-2.5 hover:bg-r-red-light">Add</button>
            <button type="button" onClick={() => setShowAdd(false)} className="border border-r-border text-gray-400 font-cond text-xs font-bold tracking-widest uppercase px-4 py-2.5 hover:border-r-red">Cancel</button>
          </form>
        )}

        <div className="bg-r-card border border-r-border divide-y divide-r-border">
          {locations.map(l => {
            const subs = subsForLoc(l.id);
            const open = expanded[l.id];
            return (
              <div key={l.id}>
                {/* Location row */}
                <div className="px-4 py-3 flex items-center gap-3">
                  <button onClick={() => toggleExpand(l.id)} className="text-gray-500 hover:text-white transition-colors">
                    {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  </button>
                  {editLoc === l.id ? (
                    <>
                      <input value={editLocName} onChange={e => setEditLocName(e.target.value)} autoFocus
                        className="flex-1 bg-r-dark border border-r-red px-3 py-1.5 text-white text-sm outline-none" />
                      <button onClick={() => saveLoc(l.id)} className="text-green-400 hover:text-green-300 font-cond text-xs font-bold tracking-widest uppercase">Save</button>
                      <button onClick={() => setEditLoc(null)} className="text-gray-500 font-cond text-xs font-bold tracking-widest uppercase">Cancel</button>
                    </>
                  ) : (
                    <>
                      <p className="flex-1 font-semibold text-sm">{l.name}</p>
                      <span className="text-xs text-gray-600 font-cond">{subs.length} areas</span>
                      <Badge status={l.status} />
                      <div className="flex gap-2">
                        <button onClick={() => { setEditLoc(l.id); setEditLocName(l.name); }} title="Edit" className="text-gray-400 hover:text-white transition-colors"><Pencil size={13} /></button>
                        <button onClick={() => toggleLoc(l.id)} title="Toggle" className={`transition-colors ${l.status==='active'?'text-green-400 hover:text-yellow-400':'text-gray-600 hover:text-green-400'}`}><Power size={13} /></button>
                        <button onClick={() => delLoc(l.id)} title="Delete" className="text-gray-400 hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                      </div>
                    </>
                  )}
                </div>

                {/* Sub-locations (expanded) */}
                {open && (
                  <div className="bg-r-darker border-t border-r-border/50 px-8 py-2 space-y-1">
                    {subs.map(s => (
                      <div key={s.id} className="flex items-center gap-3 py-1.5 border-b border-r-border/30 last:border-0">
                        {editSub === s.id ? (
                          <>
                            <input value={editSubName} onChange={e => setEditSubName(e.target.value)} autoFocus
                              className="flex-1 bg-r-dark border border-r-red px-3 py-1 text-white text-sm outline-none" />
                            <button onClick={() => saveSub(s.id)} className="text-green-400 font-cond text-xs font-bold tracking-widest uppercase">Save</button>
                            <button onClick={() => setEditSub(null)} className="text-gray-500 font-cond text-xs font-bold tracking-widest uppercase">Cancel</button>
                          </>
                        ) : (
                          <>
                            <span className="text-gray-500 text-xs">↳</span>
                            <p className="flex-1 text-sm text-gray-300">{s.name}</p>
                            <Badge status={s.status} />
                            <div className="flex gap-2">
                              <button onClick={() => { setEditSub(s.id); setEditSubName(s.name); }} className="text-gray-500 hover:text-white transition-colors"><Pencil size={12} /></button>
                              <button onClick={() => toggleSub(s.id)} className={`transition-colors ${s.status==='active'?'text-green-400 hover:text-yellow-400':'text-gray-600 hover:text-green-400'}`}><Power size={12} /></button>
                              <button onClick={() => delSub(s.id)} className="text-gray-500 hover:text-red-400 transition-colors"><Trash2 size={12} /></button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}

                    {/* Add sub-location */}
                    {addSubFor === l.id ? (
                      <form onSubmit={addSub} className="flex gap-2 py-2">
                        <input type="text" required value={newSubName} onChange={e => setNewSubName(e.target.value)}
                          placeholder="Area / Street name..." autoFocus
                          className="flex-1 bg-r-dark border border-r-border focus:border-r-red px-3 py-1.5 text-white text-sm outline-none" />
                        <button type="submit" className="bg-r-red text-white font-cond text-xs font-bold tracking-widest uppercase px-3 py-1.5">Add</button>
                        <button type="button" onClick={() => setAddSubFor(null)} className="text-gray-400 hover:text-white"><X size={14} /></button>
                      </form>
                    ) : (
                      <button onClick={() => { setAddSubFor(l.id); setNewSubName(''); }}
                        className="text-r-red hover:text-r-red-light font-cond text-xs font-bold tracking-widest uppercase flex items-center gap-1 py-2">
                        <Plus size={11} /> Add area / street
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {locations.length === 0 && <div className="px-5 py-8 text-center text-gray-500 text-sm">No locations yet.</div>}
        </div>

        <div className="mt-4 bg-r-dark border border-r-border p-4 text-xs text-gray-500 leading-relaxed">
          <strong className="text-gray-400">Rules:</strong> Inactive locations/sub-locations are hidden from dropdowns.
          Deleting a location removes all its sub-locations. Duplicate names within the same location are prevented.
        </div>
      </main>
    </div>
  );
}