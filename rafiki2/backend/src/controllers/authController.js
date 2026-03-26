const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { pool } = require('../config/database');
const { validationResult } = require('express-validator');

const sign = (payload) => jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

// POST /api/auth/register
exports.register = async (req, res) => {
  const err = validationResult(req);
  if (!err.isEmpty()) return res.status(422).json({ success: false, errors: err.array() });
  const { name, email, password, phone, whatsapp, location_id, bio } = req.body;
  try {
    const [ex] = await pool.execute('SELECT id FROM users WHERE email=?', [email]);
    if (ex.length) return res.status(409).json({ success: false, message: 'Email already registered.' });
    const hash = await bcrypt.hash(password, 12);
    const [r] = await pool.execute(
      'INSERT INTO users (name,email,password,phone,whatsapp,location_id,bio) VALUES (?,?,?,?,?,?,?)',
      [name, email, hash, phone||null, whatsapp||null, location_id||null, bio||null]
    );
    res.status(201).json({ success: true, message: 'Account created. Please complete your profile and submit payment.' });
  } catch(e){ console.error(e); res.status(500).json({ success:false, message:'Server error.' }); }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await pool.execute('SELECT * FROM users WHERE email=?', [email]);
    if (!rows.length) return res.status(401).json({ success:false, message:'Invalid credentials.' });
    const user = rows[0];
    if (!await bcrypt.compare(password, user.password)) return res.status(401).json({ success:false, message:'Invalid credentials.' });
    const { password:_, ...safe } = user;
    res.json({ success:true, token: sign({ id: user.id, type:'user' }), user: safe });
  } catch(e){ console.error('Login error:', e); res.status(500).json({ success:false, message:'Server error.' }); }
};

// POST /api/auth/admin/login
exports.adminLogin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await pool.execute('SELECT * FROM admins WHERE email=?', [email]);
    if (!rows.length) return res.status(401).json({ success:false, message:'Invalid credentials.' });
    const admin = rows[0];
    if (!await bcrypt.compare(password, admin.password)) return res.status(401).json({ success:false, message:'Invalid credentials.' });
    const { password:_, ...safe } = admin;
    res.json({ success:true, token: sign({ id: admin.id, type:'admin' }), admin: safe });
  } catch(e){ console.error('Admin login error:', e); res.status(500).json({ success:false, message:'Server error.' }); }
};

// GET /api/auth/me
exports.me = async (req, res) => {
  const table = req.user.type === 'admin' ? 'admins' : 'users';
  const [rows] = await pool.execute(`SELECT * FROM ${table} WHERE id=?`, [req.user.id]);
  if (!rows.length) return res.status(404).json({ success:false, message:'Not found.' });
  const { password:_, ...safe } = rows[0];
  res.json({ success:true, data: safe });
};