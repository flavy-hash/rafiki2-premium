module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        r: {
          black:   '#080808',
          ink:     '#0E0E0E',
          deep:    '#141414',
          card:    '#171717',
          surface: '#1E1E1E',
          subtle:  '#3A3836',
          muted:   '#8A8784',
          text:    '#F2F0EE',
          red:     '#C41E3A',
          'red-bright': '#E8294F',
          'red-muted':  '#8B1429',
          gold:    '#C9A84C',
          border:  'rgba(255,255,255,0.07)',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans:  ['"DM Sans"', 'sans-serif'],
        mono:  ['"DM Mono"', 'monospace'],
      },
      fontSize: {
        '2xs': ['10px', { lineHeight: '14px' }],
      },
      letterSpacing: {
        'widest2': '0.15em',
      },
      boxShadow: {
        'glow-red': '0 0 24px rgba(196,30,58,0.3)',
        'glow-sm':  '0 0 12px rgba(196,30,58,0.2)',
        'card':     '0 4px 24px rgba(0,0,0,0.4)',
        'lift':     '0 16px 48px rgba(0,0,0,0.5)',
      },
      backgroundImage: {
        'gradient-radial':    'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':     'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'red-gradient':       'linear-gradient(135deg, #C41E3A 0%, #8B1429 100%)',
        'card-gradient':      'linear-gradient(to top, rgba(0,0,0,0.92), transparent)',
      },
      animation: {
        'fade-up':    'fadeUp 0.6s cubic-bezier(0.23,1,0.32,1) both',
        'fade-in':    'fadeIn 0.5s ease both',
        'scale-in':   'scaleIn 0.35s cubic-bezier(0.23,1,0.32,1) both',
        'float':      'float 3s ease-in-out infinite',
        'shimmer':    'shimmer 1.6s ease-in-out infinite',
        'ticker':     'ticker 24s linear infinite',
      },
      keyframes: {
        fadeUp:    { from: { opacity:'0', transform:'translateY(24px)' }, to: { opacity:'1', transform:'translateY(0)' } },
        fadeIn:    { from: { opacity:'0' }, to: { opacity:'1' } },
        scaleIn:   { from: { opacity:'0', transform:'scale(0.95)' }, to: { opacity:'1', transform:'scale(1)' } },
        float:     { '0%,100%': { transform:'translateY(0)' }, '50%': { transform:'translateY(-8px)' } },
        shimmer:   { '0%': { backgroundPosition:'-200% 0' }, '100%': { backgroundPosition:'200% 0' } },
        ticker:    { '0%': { transform:'translateX(0)' }, '100%': { transform:'translateX(-50%)' } },
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.23, 1, 0.32, 1)',
      },
    }
  },
  plugins: []
};