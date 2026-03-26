const { pool } = require('../config/database');

exports.getMyProfile = async (req, res) => {
  const [[user]] = await pool.execute(
    `SELECT u.*, l.name AS location, sl.name AS sub_location, pk.name AS pkg_name, pk.price AS pkg_price, pk.duration AS pkg_duration
     FROM users u
     LEFT JOIN locations l ON l.id=u.location_id
     LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
     LEFT JOIN packages pk ON pk.id=u.package_id
     WHERE u.id=?`, [req.user.id]
  );
  if (!user) return res.status(404).json({ success:false, message:'Not found.' });
  const { password:_, ...safe } = user;
  const [media]  = await pool.execute('SELECT * FROM media WHERE user_id=?', [req.user.id]);
  const [links]  = await pool.execute('SELECT * FROM social_links WHERE user_id=?', [req.user.id]);
  const [pays]   = await pool.execute(
    'SELECT p.*, pk.name AS pkg_name FROM payments p LEFT JOIN packages pk ON pk.id=p.package_id WHERE p.user_id=? ORDER BY p.created_at DESC',
    [req.user.id]
  );
  res.json({ success:true, data: { ...safe, media, social_links: links, payments: pays } });
};

exports.updateProfile = async (req, res) => {
  const { name, phone, whatsapp, location_id, sub_location_id, bio } = req.body;
  try {
    await pool.execute(
      'UPDATE users SET name=?, phone=?, whatsapp=?, location_id=?, sub_location_id=?, bio=? WHERE id=?',
      [name||null, phone||null, whatsapp||null, location_id||null, sub_location_id||null, bio||null, req.user.id]
    );
    res.json({ success:true, message:'Profile updated.' });
  } catch(e){ res.status(500).json({ success:false, message:'Server error.' }); }
};

exports.uploadMedia = async (req, res) => {
  if (!req.files?.length) return res.status(400).json({ success:false, message:'No files.' });
  try {
    const inserted = [];
    for (const file of req.files) {
      const type = file.mimetype.startsWith('video') ? 'video' : 'photo';
      const url  = `/uploads/${type === 'video' ? 'videos' : 'photos'}/${file.filename}`;
      const [r]  = await pool.execute('INSERT INTO media (user_id, type, url) VALUES (?,?,?)', [req.user.id, type, url]);
      inserted.push({ id: r.insertId, type, url });
    }
    res.json({ success:true, data: inserted });
  } catch(e){ res.status(500).json({ success:false, message:'Server error.' }); }
};

exports.deleteMedia = async (req, res) => {
  const [[m]] = await pool.execute('SELECT * FROM media WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
  if (!m) return res.status(404).json({ success:false, message:'Not found.' });
  await pool.execute('DELETE FROM media WHERE id=?', [req.params.id]);
  res.json({ success:true });
};

exports.uploadProfilePhoto = async (req, res) => {
  if (!req.file) return res.status(400).json({ success:false, message:'No file.' });
  const url = `/uploads/photos/${req.file.filename}`;
  await pool.execute('UPDATE users SET profile_photo=? WHERE id=?', [url, req.user.id]);
  res.json({ success:true, url });
};

exports.updateSocialLinks = async (req, res) => {
  const { links } = req.body;
  try {
    await pool.execute('DELETE FROM social_links WHERE user_id=?', [req.user.id]);
    for (const l of (links||[])) {
      if (l.platform && l.url) await pool.execute('INSERT INTO social_links (user_id,platform,url) VALUES (?,?,?)', [req.user.id, l.platform, l.url]);
    }
    res.json({ success:true });
  } catch(e){ res.status(500).json({ success:false, message:'Server error.' }); }
};

// POST /api/user/payment — now requires package_id
exports.submitPayment = async (req, res) => {
  const { package_id, reference, notes } = req.body;
  if (!package_id) return res.status(400).json({ success:false, message:'Please select a package.' });
  try {
    const [ex] = await pool.execute("SELECT id FROM payments WHERE user_id=? AND status='pending'", [req.user.id]);
    if (ex.length) return res.status(400).json({ success:false, message:'You already have a pending payment.' });
    // Get package price
    const [[pkg]] = await pool.execute("SELECT * FROM packages WHERE id=? AND status='active'", [package_id]);
    if (!pkg) return res.status(400).json({ success:false, message:'Package not found or inactive.' });
    // Update user's package
    await pool.execute('UPDATE users SET package_id=? WHERE id=?', [package_id, req.user.id]);
    const [r] = await pool.execute(
      'INSERT INTO payments (user_id,package_id,amount,reference,notes) VALUES (?,?,?,?,?)',
      [req.user.id, package_id, pkg.price, reference||null, notes||null]
    );
    res.status(201).json({ success:true, message:'Payment submitted for review.', id: r.insertId });
  } catch(e){ res.status(500).json({ success:false, message:'Server error.' }); }
};