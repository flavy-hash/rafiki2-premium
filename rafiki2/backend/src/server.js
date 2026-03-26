require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');
const path    = require('path');
const rateLimit = require('express-rate-limit');
const { testConnection } = require('./config/database');

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const allowedOrigins = (() => {
  const raw = (process.env.FRONTEND_URL || '').split(',').map(s => s.trim()).filter(Boolean);
  if (process.env.NODE_ENV !== 'production') {
    raw.push('http://localhost:3000');
    raw.push('http://127.0.0.1:3000');
  } else {
    raw.push('https://rafiki.mileletechnologies.com');
  }
  return Array.from(new Set(raw));
})();

app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (allowedOrigins.length === 0) return cb(null, true);
    if (allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error(`CORS blocked origin: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 15*60*1000, max: 200 }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth',   require('./routes/authRoutes'));
app.use('/api/public', require('./routes/publicRoutes'));
app.use('/api/user',   require('./routes/userRoutes'));
app.use('/api/admin',  require('./routes/adminRoutes'));

app.get('/api/health', (_, res) => res.json({ ok: true, project: 'RAFIKI', version: '2.0.0' }));

app.use((req, res) => res.status(404).json({ success: false, message: 'Not found.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: err.message || 'Server error.' });
});

testConnection().then(() => app.listen(PORT, () => console.log(`RAFIKI v2 running on :${PORT}`)));