import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Phone, MessageCircle } from 'lucide-react';
import { mediaUrl, avatarPlaceholder, waLink } from '../../utils/helpers';

export default function ProfileCard({ profile, delay = 0 }) {
  const photo = profile.profile_photo
    ? mediaUrl(profile.profile_photo)
    : avatarPlaceholder(profile.name);

  const stopProp = (e) => e.stopPropagation();

  return (
    <article
      className="profile-card group"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* ── PHOTO AREA ─────────────────────────── */}
      <Link to={`/profile/${profile.id}`} className="block relative overflow-hidden"
        style={{ aspectRatio: '2/3' }}
        aria-label={`View ${profile.name}'s profile`}
      >
        <img
          src={photo}
          alt={profile.name}
          className="card-photo w-full h-full object-cover"
          loading="lazy"
          onError={e => { e.target.src = avatarPlaceholder(profile.name); }}
        />

        {/* Top gradient */}
        <div className="card-overlay-top absolute inset-x-0 top-0 h-16 pointer-events-none" />

        {/* Bottom gradient */}
        <div className="card-overlay absolute inset-0 pointer-events-none" />

        {/* Featured pill */}
        {profile.is_featured === 1 && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{ background: 'rgba(201,168,76,0.15)', border: '1px solid rgba(201,168,76,0.4)', backdropFilter:'blur(8px)' }}>
            <Star size={9} fill="#C9A84C" className="text-r-gold" />
            <span className="font-sans text-2xs font-semibold tracking-widest uppercase" style={{ color:'#C9A84C' }}>
              Featured
            </span>
          </div>
        )}

        {/* ── NAME + LOCATION overlay ────────── */}
        <div className="absolute bottom-0 left-0 right-0 p-3.5 translate-y-0">
          <h3 className="font-serif text-white font-bold leading-tight mb-1"
            style={{ fontSize: 'clamp(15px, 2.5vw, 19px)' }}>
            {profile.name}
          </h3>
          {(profile.location || profile.sub_location) && (
            <div className="flex items-center gap-1.5">
              <MapPin size={10} className="text-r-red flex-shrink-0" />
              <span className="font-sans text-2xs font-medium tracking-wide text-white/70 truncate">
                {profile.sub_location
                  ? `${profile.sub_location}, ${profile.location}`
                  : profile.location}
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* ── CONTACT BAR (slides up on hover, always visible mobile) ─── */}
      <div className="contact-bar absolute inset-x-0 bottom-0 flex"
        style={{ background: 'rgba(8,8,8,0.92)', backdropFilter: 'blur(12px)' }}>
        {profile.phone ? (
          <a
            href={`tel:${profile.phone}`}
            onClick={stopProp}
            className="flex-1 flex items-center justify-center gap-2 py-3 transition-colors"
            style={{ borderRight: '1px solid rgba(255,255,255,0.07)' }}
            aria-label={`Call ${profile.name}`}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(196,30,58,0.15)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <Phone size={14} className="text-r-red" />
            <span className="font-sans text-2xs font-semibold tracking-widest uppercase text-white/70">
              Call
            </span>
          </a>
        ) : (
          <div className="flex-1 flex items-center justify-center gap-2 py-3 opacity-30"
            style={{ borderRight: '1px solid rgba(255,255,255,0.07)' }}>
            <Phone size={14} className="text-r-muted" />
          </div>
        )}

        {profile.whatsapp ? (
          <a
            href={waLink(profile.whatsapp)}
            target="_blank"
            rel="noreferrer"
            onClick={stopProp}
            className="flex-1 flex items-center justify-center gap-2 py-3 transition-colors"
            aria-label={`WhatsApp ${profile.name}`}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(29,185,84,0.15)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <MessageCircle size={14} style={{ color: '#1DB954' }} />
            <span className="font-sans text-2xs font-semibold tracking-widest uppercase text-white/70">
              Chat
            </span>
          </a>
        ) : (
          <div className="flex-1 flex items-center justify-center gap-2 py-3 opacity-30">
            <MessageCircle size={14} className="text-r-muted" />
          </div>
        )}
      </div>
    </article>
  );
}