import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import AdminNav from '../../components/shared/AdminNav';
import Badge from '../../components/shared/Badge';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Power, X } from 'lucide-react';

const emptyForm = { name:'', price:'', duration:30, description:'' };

export default function AdminPackages() {
  const [packages, setPackages] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null); // null=add, id=edit
  const [form,     setForm]     = useState(emptyForm);
  const [saving,   setSaving]   = useState(false);

  const load = () => api.get('/admin/packages').then(r => setPackages(r.data.data));
  useEffect(() => { load(); }, []);

  const openAdd  = () => { setForm(emptyForm); setEditing(null); setShowForm(true); };
  const openEdit = (pkg) => {
    setForm({ name: pkg.name, price: pkg.price, duration: pkg.duration, description: pkg.description||'' });
    setEditing(pkg.id); setShowForm(true);
  };

  const save = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) {
        await api.put(`/admin/packages/${editing}`, form);
        toast.success('Package updated!');
      } else {
        await api.post('/admin/packages', form);
        toast.success('Package added!');
      }
      setShowForm(false); load();
    } catch(err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const toggle = async (id) => {
    await api.put(`/admin/packages/${id}/toggle`); load();
  };

  const del = async (id) => {
    if (!window.confirm('Delete this package? Existing users will keep their association.')) return;
    await api.delete(`/admin/packages/${id}`); toast.success('Deleted'); load();
  };

  return (
    <div className="min-h-screen bg-r-black">
      <AdminNav />
      <main className="pt-20 pb-12 px-4 md:px-8 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-4xl tracking-wider">PACKAGES</h1>
          <button onClick={openAdd}
            className="flex items-center gap-2 bg-r-red hover:bg-r-red-light text-white font-cond text-xs font-bold tracking-widest uppercase px-4 py-2.5 transition-all">
            <Plus size={14} /> Add Package
          </button>
        </div>

        {/* Form modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <div className="bg-r-card border border-r-border w-full max-w-md p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-display text-2xl tracking-wider">{editing ? 'EDIT PACKAGE' : 'ADD PACKAGE'}</h2>
                <button onClick={() => setShowForm(false)}><X size={18} className="text-gray-400 hover:text-white" /></button>
              </div>
              <form onSubmit={save} className="space-y-4">
                {[
                  { key:'name',        label:'Package Name',    type:'text',   placeholder:'e.g. VIP' },
                  { key:'price',       label:'Price (TZS)',     type:'number', placeholder:'50000' },
                  { key:'duration',    label:'Duration (days)', type:'number', placeholder:'30' },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-1">{f.label}</label>
                    <input type={f.type} required={f.key !== 'description'} placeholder={f.placeholder}
                      value={form[f.key]} onChange={e => setForm(fv => ({...fv, [f.key]: e.target.value}))}
                      className="w-full bg-r-dark border border-r-border focus:border-r-red px-4 py-2.5 text-white text-sm outline-none transition-colors" />
                  </div>
                ))}
                <div>
                  <label className="block font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-1">Description</label>
                  <textarea rows={2} value={form.description} onChange={e => setForm(fv => ({...fv, description: e.target.value}))}
                    placeholder="What's included..."
                    className="w-full bg-r-dark border border-r-border focus:border-r-red px-4 py-2.5 text-white text-sm outline-none resize-none" />
                </div>
                <div className="flex gap-3 pt-1">
                  <button type="submit" disabled={saving}
                    className="flex-1 bg-r-red hover:bg-r-red-light text-white font-cond font-bold tracking-widest uppercase py-2.5 text-sm transition-all disabled:opacity-50">
                    {saving ? 'Saving...' : editing ? 'Update' : 'Add Package'}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)}
                    className="px-4 border border-r-border text-gray-400 font-cond font-bold tracking-widest uppercase text-sm hover:border-r-red transition-all">Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Package cards */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {packages.map(pkg => (
            <div key={pkg.id} className={`bg-r-card border p-5 ${pkg.status === 'active' ? 'border-r-border' : 'border-r-border/40 opacity-60'}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-display text-2xl tracking-wider">{pkg.name}</h3>
                  <p className="font-display text-r-red text-xl tracking-wider mt-0.5">TZS {Number(pkg.price).toLocaleString()}</p>
                </div>
                <Badge status={pkg.status} />
              </div>
              <p className="text-xs text-gray-500 mb-1">{pkg.duration} days listing</p>
              {pkg.description && <p className="text-xs text-gray-400 leading-relaxed mb-4">{pkg.description}</p>}
              <div className="flex gap-2 border-t border-r-border pt-3">
                <button onClick={() => openEdit(pkg)} title="Edit"
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 border border-r-border text-gray-400 hover:border-r-red hover:text-white transition-all font-cond text-xs font-bold tracking-widest uppercase">
                  <Pencil size={12} /> Edit
                </button>
                <button onClick={() => toggle(pkg.id)} title="Toggle"
                  className={`p-1.5 border transition-all ${pkg.status==='active' ? 'border-r-border text-green-400 hover:text-yellow-400' : 'border-r-border text-gray-600 hover:text-green-400'}`}>
                  <Power size={14} />
                </button>
                <button onClick={() => del(pkg.id)} title="Delete"
                  className="p-1.5 border border-r-border text-gray-400 hover:text-red-400 hover:border-red-400 transition-all">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
          {packages.length === 0 && (
            <div className="col-span-3 text-center py-12 text-gray-500">No packages yet. Add one to get started.</div>
          )}
        </div>

        <div className="bg-r-dark border border-r-border p-4 text-xs text-gray-500 leading-relaxed">
          <strong className="text-gray-400">Note:</strong> Inactive packages are hidden from registration but existing subscriptions are unaffected.
          Deleting a package does not affect existing users' subscriptions.
        </div>
      </main>
    </div>
  );
}