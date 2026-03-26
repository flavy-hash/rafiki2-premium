import React from 'react';

const styles = {
  pending:     { bg: 'rgba(234,179,8,0.1)',  border: 'rgba(234,179,8,0.3)',  color: '#FCD34D', dot: '#F59E0B' },
  approved:    { bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.25)', color: '#86EFAC', dot: '#22C55E' },
  rejected:    { bg: 'rgba(196,30,58,0.08)', border: 'rgba(196,30,58,0.25)', color: '#FCA5A5', dot: '#C41E3A' },
  active:      { bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.25)', color: '#86EFAC', dot: '#22C55E' },
  inactive:    { bg: 'rgba(100,100,100,0.1)', border: 'rgba(100,100,100,0.2)', color: '#9CA3AF', dot: '#6B7280' },
  featured:    { bg: 'rgba(201,168,76,0.1)',  border: 'rgba(201,168,76,0.3)',  color: '#C9A84C', dot: '#C9A84C' },
};

export default function Badge({ status }) {
  const s = styles[status] || styles.inactive;
  return (
    <span className="status-badge" style={{ background: s.bg, borderColor: s.border, color: s.color }}>
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: s.dot }} />
      {status?.replace('_', ' ')}
    </span>
  );
}