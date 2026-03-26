import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ to = '/', size = 'md' }) {
  const cfg = {
    sm:  { box: 28, font: 11, gap: 8,  text: 'text-xl' },
    md:  { box: 34, font: 14, gap: 10, text: 'text-2xl' },
    lg:  { box: 44, font: 18, gap: 12, text: 'text-4xl' },
    xl:  { box: 56, font: 24, gap: 14, text: 'text-6xl' },
  }[size] || { box: 34, font: 14, gap: 10, text: 'text-2xl' };

  return (
    <Link to={to} className="inline-flex items-center group"
      style={{ gap: cfg.gap, textDecoration: 'none' }}>
      {/* Hexagonal R mark */}
      <div className="relative flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
        style={{ width: cfg.box, height: cfg.box }}>
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"
          style={{ width: cfg.box, height: cfg.box }}>
          <polygon points="24,2 44,13 44,35 24,46 4,35 4,13"
            fill="#C41E3A" opacity="0.12" />
          <polygon points="24,2 44,13 44,35 24,46 4,35 4,13"
            fill="none" stroke="#C41E3A" strokeWidth="1.5" />
          <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle"
            fontFamily="Playfair Display, serif" fontWeight="700"
            fontSize={cfg.font + 4} fill="#C41E3A">{`R`}</text>
        </svg>
      </div>
      {/* Wordmark */}
      <span className={`font-serif font-bold tracking-wider transition-colors duration-200 group-hover:text-r-red ${cfg.text}`}
        style={{ color: '#F2F0EE', letterSpacing: '0.08em' }}>
        RAFIKI
      </span>
    </Link>
  );
}