import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../utils/api';
import PublicNav from '../../components/shared/PublicNav';
import ProfileCard from '../../components/shared/ProfileCard';
import { mediaUrl, avatarPlaceholder, waLink, platformIcon } from '../../utils/helpers';
import {
  Phone, MessageCircle, MapPin, ArrowLeft, Flag, Star,
  ExternalLink, ChevronLeft, ChevronRight, Share2
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { id } = useParams();
  const [profile,      setProfile]      = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [activePhoto,  setActivePhoto]  = useState(0);
  const [showReport,   setShowReport]   = useState(false);
  const [reportReason, setReportReason] = useState('');

  useEffect(() => {
    setActivePhoto(0);
    setLoading(true);
    api.get(`/public/profiles/${id}`)
      .then(r => setProfile(r.data.data))
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [id]);

  const photos  = profile?.media?.filter(m => m.type === 'photo') || [];
  const videos  = profile?.media?.filter(m => m.type === 'video') || [];
  const related = profile?.related || [];

  const submitReport = async () => {
    try {
      await api.post(`/public/report/${id}`, { reason: reportReason });
      toast.success('Report submitted.'); setShowReport(false);
    } catch { toast.error('Failed.'); }
  };

  const shareProfile = () => {
    if (navigator.share) {
      navigator.share({ title: profile?.name, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied!');
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background:'var(--black)' }}>
      <div className="text-center">
        <div className="w-12 h-12 border-2 border-r-red border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="font-sans text-sm text-r-muted">Loading profile...</p>
      </div>
    </div>
  );

  if (!profile) return (
    <div className="min-h-screen" style={{ background:'var(--black)' }}>
      <PublicNav />
      <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
        <p className="font-serif font-bold text-5xl text-r-muted mb-4">Profile not found</p>
        <Link to="/" className="btn-ghost text-sm font-medium flex items-center gap-2">
          <ArrowLeft size={14} /> Back to Discover
        </Link>
      </div>
    </div>
  );

  const coverPhoto = photos[activePhoto]
    ? mediaUrl(photos[activePhoto].url)
    : (profile.profile_photo ? mediaUrl(profile.profile_photo) : avatarPlaceholder(profile.name));

  return (
    <div className="min-h-screen" style={{ background:'var(--black)' }}>
      <PublicNav />

      {/* ── REPORT MODAL ──────────────────────────── */}
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background:'rgba(0,0,0,0.85)', backdropFilter:'blur(8px)' }}>
          <div className="glass-card p-6 w-full max-w-sm anim-scale-in">
            <h3 className="font-serif font-bold text-xl mb-4">Report Profile</h3>
            <textarea rows={3} value={reportReason} onChange={e => setReportReason(e.target.value)}
              placeholder="Describe the issue..."
              className="input-field resize-none mb-4" />
            <div className="flex gap-3">
              <button onClick={submitReport} className="btn-primary flex-1 text-sm py-3">Submit Report</button>
              <button onClick={() => setShowReport(false)} className="btn-ghost flex-1 text-sm py-3">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="pt-16 max-w-5xl mx-auto px-4 md:px-8 py-8">
        {/* Back link */}
        <Link to="/" className="inline-flex items-center gap-2 font-sans text-xs font-medium tracking-widest uppercase transition-colors mb-8 text-r-muted hover:text-r-text">
          <ArrowLeft size={13} /> Discover
        </Link>

        <div className="grid md:grid-cols-[1fr,1fr] gap-8 lg:gap-12">
          {/* ── LEFT: Gallery ────────────────────── */}
          <div className="anim-fade-up">
            {/* Main photo */}
            <div className="relative overflow-hidden mb-3 group"
              style={{ aspectRatio:'2/3', background:'var(--card)' }}>
              <img src={coverPhoto} alt={profile.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                onError={e => { e.target.src = avatarPlaceholder(profile.name); }} />

              {profile.is_featured === 1 && (
                <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full"
                  style={{ background:'rgba(201,168,76,0.15)', border:'1px solid rgba(201,168,76,0.35)', backdropFilter:'blur(8px)' }}>
                  <Star size={10} fill="#C9A84C" style={{ color:'#C9A84C' }} />
                  <span className="font-sans text-2xs font-semibold tracking-widest uppercase" style={{ color:'#C9A84C' }}>
                    Featured
                  </span>
                </div>
              )}

              {/* Photo navigation */}
              {photos.length > 1 && (
                <>
                  <button onClick={() => setActivePhoto(p => Math.max(0, p-1))}
                    disabled={activePhoto === 0}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full transition-all disabled:opacity-30"
                    style={{ background:'rgba(0,0,0,0.7)', backdropFilter:'blur(8px)' }}>
                    <ChevronLeft size={16} className="text-white" />
                  </button>
                  <button onClick={() => setActivePhoto(p => Math.min(photos.length-1, p+1))}
                    disabled={activePhoto === photos.length-1}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full transition-all disabled:opacity-30"
                    style={{ background:'rgba(0,0,0,0.7)', backdropFilter:'blur(8px)' }}>
                    <ChevronRight size={16} className="text-white" />
                  </button>

                  {/* Dots */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {photos.map((_, i) => (
                      <button key={i} onClick={() => setActivePhoto(i)}
                        className="transition-all rounded-full"
                        style={{ width: i===activePhoto ? 24 : 6, height:6,
                          background: i===activePhoto ? 'var(--red)' : 'rgba(255,255,255,0.35)' }} />
                    ))}
                  </div>
                </>
              )}

              {/* Photo counter */}
              {photos.length > 1 && (
                <div className="absolute top-3 right-3 font-mono text-xs px-2 py-1 rounded"
                  style={{ background:'rgba(0,0,0,0.65)', backdropFilter:'blur(8px)', color:'rgba(255,255,255,0.7)' }}>
                  {activePhoto+1} / {photos.length}
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {photos.length > 1 && (
              <div className="grid grid-cols-6 gap-1.5 mb-5">
                {photos.slice(0, 12).map((m, i) => (
                  <div key={m.id} onClick={() => setActivePhoto(i)}
                    className={`gallery-thumb aspect-square ${i===activePhoto ? 'active' : ''}`}>
                    <img src={mediaUrl(m.url)} alt=""
                      className="w-full h-full object-cover"
                      onError={e => e.target.style.display='none'} />
                  </div>
                ))}
              </div>
            )}

            {/* Videos */}
            {videos.length > 0 && (
              <div>
                <p className="font-sans text-xs font-semibold tracking-widest uppercase text-r-muted mb-3">Videos</p>
                <div className="space-y-3">
                  {videos.map(v => (
                    <video key={v.id} src={mediaUrl(v.url)} controls
                      className="w-full" style={{ background:'var(--card)', maxHeight:240 }} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT: Info ────────────────────────── */}
          <div className="anim-fade-up delay-100">
            {/* Name */}
            <h1 className="font-serif font-black text-r-text mb-2 leading-tight"
              style={{ fontSize:'clamp(28px, 5vw, 44px)' }}>
              {profile.name}
            </h1>

            {/* Location */}
            {(profile.location || profile.sub_location) && (
              <div className="flex items-center gap-2 mb-6">
                <MapPin size={14} style={{ color:'var(--red)', flexShrink:0 }} />
                <span className="font-sans text-sm text-r-muted font-medium">
                  {profile.sub_location ? `${profile.sub_location}, ` : ''}{profile.location}
                </span>
              </div>
            )}

            {/* Bio */}
            {profile.bio && (
              <div className="mb-6 p-4" style={{ background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)' }}>
                <p className="font-sans text-sm leading-relaxed text-r-muted">{profile.bio}</p>
              </div>
            )}

            {/* CTA buttons */}
            <div className="flex flex-col gap-3 mb-6">
              {profile.whatsapp && (
                <a href={waLink(profile.whatsapp)} target="_blank" rel="noreferrer"
                  className="btn-primary btn-whatsapp text-sm font-semibold tracking-wide">
                  <MessageCircle size={17} />
                  Chat on WhatsApp
                </a>
              )}
              {profile.phone && (
                <a href={`tel:${profile.phone}`}
                  className="btn-ghost text-sm font-medium tracking-wide">
                  <Phone size={15} />
                  {profile.phone}
                </a>
              )}
            </div>

            {/* Share */}
            <button onClick={shareProfile}
              className="flex items-center gap-2 font-sans text-xs font-medium text-r-muted hover:text-r-text transition-colors mb-6">
              <Share2 size={13} /> Share profile
            </button>

            {/* Social links */}
            {profile.social_links?.length > 0 && (
              <div className="mb-6">
                <p className="font-sans text-xs font-semibold tracking-widest uppercase text-r-muted mb-3">Social Media</p>
                <div className="flex flex-wrap gap-2">
                  {profile.social_links.map(l => (
                    <a key={l.id} href={l.url} target="_blank" rel="noreferrer"
                      className="flex items-center gap-2 px-3 py-2 font-sans text-xs font-medium transition-all"
                      style={{ background:'rgba(255,255,255,0.04)', border:'1px solid var(--border)', color:'var(--muted)' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor='var(--border-red)'; e.currentTarget.style.color='var(--text)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--muted)'; }}>
                      <span>{platformIcon(l.platform)}</span>
                      <span className="tracking-widest uppercase">{l.platform}</span>
                      <ExternalLink size={10} />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Report */}
            <div className="pt-4" style={{ borderTop:'1px solid var(--border)' }}>
              <button onClick={() => setShowReport(true)}
                className="flex items-center gap-2 font-sans text-xs text-r-muted hover:text-r-red transition-colors">
                <Flag size={12} /> Report this profile
              </button>
            </div>
          </div>
        </div>

        {/* ── RELATED PROFILES ──────────────────── */}
        {related.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center gap-4 mb-8">
              <div>
                <p className="font-sans text-2xs font-semibold tracking-widest uppercase text-r-red mb-1">You might also like</p>
                <h2 className="font-serif font-bold text-r-text" style={{ fontSize:'clamp(22px, 3vw, 30px)' }}>
                  Related Profiles
                </h2>
              </div>
              <div className="flex-1 h-px" style={{ background:'var(--border)' }} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 md:gap-4">
              {related.map((p, i) => (
                <ProfileCard key={p.id} profile={p} delay={i * 50} />
              ))}
            </div>
          </div>
        )}
      </div>

      <footer className="mt-16 py-8 text-center" style={{ borderTop:'1px solid var(--border)' }}>
        <p className="font-sans text-xs text-r-muted tracking-widest uppercase">© 2026 RAFIKI · Tanzania</p>
      </footer>
    </div>
  );
}