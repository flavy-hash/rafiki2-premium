export const uploadsUrl = process.env.REACT_APP_UPLOADS_URL || 'http://localhost:5000';
export const mediaUrl   = (path) => path ? `${uploadsUrl}${path}` : null;

export const avatarPlaceholder = (name = '?') => {
  const initials = name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=1A1A1A&color=C41E3A&bold=true&size=400`;
};

export const waLink = (num) =>
  `https://wa.me/${String(num).replace(/\D/g, '')}`;

export const platformIcon = (p) => ({
  instagram:'📷', facebook:'👤', tiktok:'🎵', twitter:'𝕏', youtube:'▶️', other:'🔗'
}[p] || '🔗');

export const fmtTZS = (n) => `TZS ${Number(n||0).toLocaleString('en-TZ')}`;
export const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }) : '—';