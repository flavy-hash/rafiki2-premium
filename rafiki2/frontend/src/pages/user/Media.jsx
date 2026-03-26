import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import UserNav from '../../components/shared/UserNav';
import toast from 'react-hot-toast';
import { mediaUrl, avatarPlaceholder } from '../../utils/helpers';
import { Upload, Trash2, Image, Video, Camera } from 'lucide-react';

export default function UserMedia() {
  const [profile, setProfile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const load = () => api.get('/user/profile').then(r => setProfile(r.data.data));
  useEffect(() => { load(); }, []);

  const uploadFiles = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach(f => fd.append('files', f));
      await api.post('/user/media', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success(`${files.length} file(s) uploaded!`);
      load();
    } catch(err) { toast.error(err.response?.data?.message || 'Upload failed'); }
    finally { setUploading(false); e.target.value = ''; }
  };

  const uploadProfilePhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      await api.post('/user/profile-photo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Profile photo updated!');
      load();
    } catch(err) { toast.error('Upload failed'); }
    finally { setUploadingPhoto(false); e.target.value = ''; }
  };

  const deleteMedia = async (id) => {
    if (!window.confirm('Delete this media?')) return;
    await api.delete(`/user/media/${id}`);
    toast.success('Deleted');
    load();
  };

  const photos = profile?.media?.filter(m=>m.type==='photo')||[];
  const videos = profile?.media?.filter(m=>m.type==='video')||[];

  return (
    <div className="min-h-screen bg-r-black">
      <UserNav/>
      <main className="pt-20 pb-12 px-4 md:px-8 max-w-4xl mx-auto">
        <h1 className="font-display text-4xl tracking-wider mb-6">MEDIA MANAGER</h1>

        {/* Profile photo */}
        <div className="bg-r-card border border-r-border p-6 mb-6 flex items-center gap-6">
          <img
            src={profile?.profile_photo ? mediaUrl(profile.profile_photo) : avatarPlaceholder(profile?.name||'?')}
            alt="" className="w-20 h-20 object-cover border border-r-border"
            onError={e=>{ e.target.src = avatarPlaceholder(profile?.name||'?'); }}/>
          <div>
            <p className="font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-2">Profile Photo (cover)</p>
            <label className={`flex items-center gap-2 cursor-pointer bg-r-red hover:bg-r-red-light text-white font-cond text-xs font-bold tracking-widest uppercase px-4 py-2 transition-all ${uploadingPhoto?'opacity-50':''}`}>
              <Camera size={14}/>{uploadingPhoto ? 'Uploading...' : 'Change Photo'}
              <input type="file" accept="image/*" className="hidden" onChange={uploadProfilePhoto} disabled={uploadingPhoto}/>
            </label>
          </div>
        </div>

        {/* Upload area */}
        <div className="bg-r-card border border-dashed border-r-red/40 p-8 text-center mb-6 hover:border-r-red transition-colors">
          <Upload size={32} className="text-r-red mx-auto mb-3"/>
          <p className="font-cond text-sm font-bold tracking-widest uppercase text-gray-300 mb-1">Upload Photos & Videos</p>
          <p className="text-xs text-gray-600 mb-4">JPG, PNG, MP4, WebM · Max 50MB per file · Up to 10 at once</p>
          <label className={`inline-block cursor-pointer bg-r-red hover:bg-r-red-light text-white font-cond text-sm font-bold tracking-widest uppercase px-6 py-2.5 transition-all ${uploading?'opacity-50':''}`}>
            {uploading ? 'Uploading...' : 'Choose Files'}
            <input type="file" multiple accept="image/*,video/*" className="hidden" onChange={uploadFiles} disabled={uploading}/>
          </label>
        </div>

        {/* Photos grid */}
        {photos.length > 0 && (
          <div className="mb-8">
            <h3 className="font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-3 flex items-center gap-2"><Image size={14} className="text-r-red"/>{photos.length} Photo{photos.length!==1?'s':''}</h3>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
              {photos.map(m => (
                <div key={m.id} className="relative aspect-square group">
                  <img src={mediaUrl(m.url)} alt="" className="w-full h-full object-cover border border-r-border"
                    onError={e=>{ e.target.style.display='none'; }}/>
                  <button onClick={()=>deleteMedia(m.id)}
                    className="absolute top-1 right-1 bg-red-600/80 hover:bg-red-600 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={12} className="text-white"/>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Videos */}
        {videos.length > 0 && (
          <div>
            <h3 className="font-cond text-xs font-bold tracking-widest uppercase text-gray-400 mb-3 flex items-center gap-2"><Video size={14} className="text-r-red"/>{videos.length} Video{videos.length!==1?'s':''}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {videos.map(m => (
                <div key={m.id} className="relative group bg-r-dark border border-r-border">
                  <video src={mediaUrl(m.url)} controls className="w-full" style={{maxHeight:220}}/>
                  <button onClick={()=>deleteMedia(m.id)}
                    className="absolute top-2 right-2 bg-red-600/80 hover:bg-red-600 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={13} className="text-white"/>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {photos.length === 0 && videos.length === 0 && (
          <div className="text-center py-16">
            <Image size={48} className="text-gray-700 mx-auto mb-3"/>
            <p className="font-display text-2xl text-gray-600 tracking-widest">NO MEDIA YET</p>
            <p className="text-gray-600 text-sm mt-1">Upload photos and videos to showcase your profile.</p>
          </div>
        )}
      </main>
    </div>
  );
}