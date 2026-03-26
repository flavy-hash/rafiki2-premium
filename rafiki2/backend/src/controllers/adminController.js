const { pool } = require('../config/database');

// GET /api/admin/dashboard
exports.dashboard = async (req, res) => {
  const [[users]]    = await pool.execute("SELECT COUNT(*) AS t, SUM(profile_status='approved') AS ap, SUM(profile_status='pending') AS pe, SUM(profile_status='rejected') AS re FROM users");
  const [[payments]] = await pool.execute("SELECT COUNT(*) AS t, SUM(status='approved') AS ap, SUM(status='pending') AS pe, COALESCE(SUM(CASE WHEN status='approved' THEN amount END),0) AS total_revenue FROM payments");
  const [[featured]] = await pool.execute("SELECT COUNT(*) AS t FROM users WHERE is_featured=1");
  const [recent]     = await pool.execute("SELECT u.id,u.name,u.profile_status,u.payment_status,u.created_at,p.name AS pkg FROM users u LEFT JOIN packages p ON p.id=u.package_id ORDER BY u.created_at DESC LIMIT 8");
  res.json({ success:true, data:{ users, payments, featured: featured.t, recent } });
};

// GET /api/admin/profiles
exports.getProfiles = async (req, res) => {
  const { status='', location_id='', sub_location_id='', search='', page=1, limit=20 } = req.query;
  const offset = (Number(page)-1)*Number(limit);
  let where = '1=1'; const params = [];
  if (status)          { where += ' AND u.profile_status=?'; params.push(status); }
  if (location_id)     { where += ' AND u.location_id=?'; params.push(Number(location_id)); }
  if (sub_location_id) { where += ' AND u.sub_location_id=?'; params.push(Number(sub_location_id)); }
  if (search)          { where += ' AND u.name LIKE ?'; params.push(`%${search}%`); }
  const [rows] = await pool.execute(
    `SELECT u.id,u.name,u.email,u.phone,u.whatsapp,u.profile_photo,u.profile_status,u.payment_status,
            u.is_featured,u.is_reported,u.created_at,
            l.name AS location, sl.name AS sub_location, pk.name AS package, pk.price
     FROM users u
     LEFT JOIN locations l ON l.id=u.location_id
     LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
     LEFT JOIN packages pk ON pk.id=u.package_id
     WHERE ${where} ORDER BY u.created_at DESC LIMIT ? OFFSET ?`,
    [...params, Number(limit), offset]
  );
  const [[{total}]] = await pool.execute(`SELECT COUNT(*) AS total FROM users u WHERE ${where}`, params);
  res.json({ success:true, data:rows, total: Number(total) });
};

// GET /api/admin/profiles/:id
exports.getProfileDetail = async (req, res) => {
  const [[user]] = await pool.execute(
    `SELECT u.*, l.name AS location, sl.name AS sub_location, pk.name AS package, pk.price AS package_price, pk.duration
     FROM users u
     LEFT JOIN locations l ON l.id=u.location_id
     LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
     LEFT JOIN packages pk ON pk.id=u.package_id
     WHERE u.id=?`, [req.params.id]
  );
  if (!user) return res.status(404).json({ success:false, message:'Not found.' });
  const { password:_, ...safe } = user;
  const [media] = await pool.execute('SELECT * FROM media WHERE user_id=?', [user.id]);
  const [links] = await pool.execute('SELECT * FROM social_links WHERE user_id=?', [user.id]);
  const [pays]  = await pool.execute(
    'SELECT p.*, pk.name AS pkg_name FROM payments p LEFT JOIN packages pk ON pk.id=p.package_id WHERE p.user_id=? ORDER BY p.created_at DESC',
    [user.id]
  );
  res.json({ success:true, data:{ ...safe, media, social_links:links, payments:pays } });
};

exports.setProfileStatus = async (req, res) => {
  const { profile_status } = req.body;
  if (!['approved','rejected','pending'].includes(profile_status))
    return res.status(400).json({ success:false, message:'Invalid status.' });
  await pool.execute('UPDATE users SET profile_status=? WHERE id=?', [profile_status, req.params.id]);
  res.json({ success:true, message:`Profile ${profile_status}.` });
};

exports.toggleFeatured = async (req, res) => {
  await pool.execute('UPDATE users SET is_featured = NOT is_featured WHERE id=?', [req.params.id]);
  res.json({ success:true });
};

exports.deleteProfile = async (req, res) => {
  await pool.execute('DELETE FROM users WHERE id=?', [req.params.id]);
  res.json({ success:true, message:'Deleted.' });
};

// GET /api/admin/payments
exports.getPayments = async (req, res) => {
  const { status='', page=1, limit=20 } = req.query;
  const offset = (Number(page)-1)*Number(limit);
  let where = '1=1'; const params = [];
  if (status) { where += ' AND p.status=?'; params.push(status); }
  const [rows] = await pool.execute(
    `SELECT p.*, u.name AS user_name, u.email AS user_email, pk.name AS pkg_name, pk.price AS pkg_price
     FROM payments p
     JOIN users u ON u.id=p.user_id
     LEFT JOIN packages pk ON pk.id=p.package_id
     WHERE ${where} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`,
    [...params, Number(limit), offset]
  );
  const [[{total}]] = await pool.execute(`SELECT COUNT(*) AS total FROM payments p WHERE ${where}`, params);
  res.json({ success:true, data:rows, total: Number(total) });
};

// PUT /api/admin/payments/:id — approve sets expiry on user
exports.reviewPayment = async (req, res) => {
  const { status } = req.body;
  if (!['approved','rejected'].includes(status))
    return res.status(400).json({ success:false, message:'Invalid status.' });
  const [[p]] = await pool.execute('SELECT p.*, pk.duration FROM payments p LEFT JOIN packages pk ON pk.id=p.package_id WHERE p.id=?', [req.params.id]);
  if (!p) return res.status(404).json({ success:false, message:'Not found.' });
  await pool.execute('UPDATE payments SET status=?, reviewed_by=?, reviewed_at=NOW() WHERE id=?', [status, req.user.id, req.params.id]);
  if (status === 'approved') {
    const expires = new Date();
    expires.setDate(expires.getDate() + (p.duration || 30));
    await pool.execute('UPDATE users SET payment_status=?, package_expires_at=? WHERE id=?',
      ['approved', expires.toISOString().slice(0,19).replace('T',' '), p.user_id]);
  } else {
    await pool.execute('UPDATE users SET payment_status=? WHERE id=?', [status, p.user_id]);
  }
  res.json({ success:true, message:`Payment ${status}.` });
};

// ── PACKAGES ──────────────────────────────────────────────────
exports.getPackages = async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM packages ORDER BY price ASC');
  res.json({ success:true, data:rows });
};

exports.addPackage = async (req, res) => {
  const { name, price, duration, description } = req.body;
  if (!name || !price || !duration) return res.status(400).json({ success:false, message:'name, price, duration required.' });
  const [r] = await pool.execute('INSERT INTO packages (name,price,duration,description) VALUES (?,?,?,?)',
    [name, price, duration, description||null]);
  res.status(201).json({ success:true, id: r.insertId });
};

exports.updatePackage = async (req, res) => {
  const { name, price, duration, description, status } = req.body;
  await pool.execute('UPDATE packages SET name=COALESCE(?,name), price=COALESCE(?,price), duration=COALESCE(?,duration), description=COALESCE(?,description), status=COALESCE(?,status) WHERE id=?',
    [name||null, price||null, duration||null, description||null, status||null, req.params.id]);
  res.json({ success:true });
};

exports.deletePackage = async (req, res) => {
  await pool.execute('DELETE FROM packages WHERE id=?', [req.params.id]);
  res.json({ success:true });
};

exports.togglePackage = async (req, res) => {
  await pool.execute("UPDATE packages SET status=IF(status='active','inactive','active') WHERE id=?", [req.params.id]);
  res.json({ success:true });
};

// ── LOCATIONS ────────────────────────────────────────────────
exports.getLocations = async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM locations ORDER BY name ASC');
  res.json({ success:true, data:rows });
};

exports.addLocation = async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ success:false, message:'Name required.' });
  try {
    await pool.execute("INSERT INTO locations (name) VALUES (?)", [name.trim()]);
    res.status(201).json({ success:true });
  } catch(e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ success:false, message:'Already exists.' });
    res.status(500).json({ success:false, message:'Server error.' });
  }
};

exports.updateLocation = async (req, res) => {
  const { name, status } = req.body;
  await pool.execute('UPDATE locations SET name=COALESCE(?,name), status=COALESCE(?,status) WHERE id=?',
    [name||null, status||null, req.params.id]);
  res.json({ success:true });
};

exports.deleteLocation = async (req, res) => {
  await pool.execute('DELETE FROM locations WHERE id=?', [req.params.id]);
  res.json({ success:true });
};

exports.toggleLocation = async (req, res) => {
  await pool.execute("UPDATE locations SET status=IF(status='active','inactive','active') WHERE id=?", [req.params.id]);
  res.json({ success:true });
};

// ── SUB-LOCATIONS ────────────────────────────────────────────
exports.getSubLocations = async (req, res) => {
  const { location_id } = req.query;
  let where = '1=1'; const params = [];
  if (location_id) { where += ' AND sl.location_id=?'; params.push(Number(location_id)); }
  const [rows] = await pool.execute(
    `SELECT sl.*, l.name AS location_name FROM sub_locations sl JOIN locations l ON l.id=sl.location_id WHERE ${where} ORDER BY l.name, sl.name`,
    params
  );
  res.json({ success:true, data:rows });
};

exports.addSubLocation = async (req, res) => {
  const { location_id, name } = req.body;
  if (!location_id || !name) return res.status(400).json({ success:false, message:'location_id and name required.' });
  try {
    const [r] = await pool.execute('INSERT INTO sub_locations (location_id, name) VALUES (?,?)', [location_id, name.trim()]);
    res.status(201).json({ success:true, id: r.insertId });
  } catch(e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(409).json({ success:false, message:'Already exists.' });
    res.status(500).json({ success:false, message:'Server error.' });
  }
};

exports.updateSubLocation = async (req, res) => {
  const { name, status } = req.body;
  await pool.execute('UPDATE sub_locations SET name=COALESCE(?,name), status=COALESCE(?,status) WHERE id=?',
    [name||null, status||null, req.params.id]);
  res.json({ success:true });
};

exports.deleteSubLocation = async (req, res) => {
  await pool.execute('DELETE FROM sub_locations WHERE id=?', [req.params.id]);
  res.json({ success:true });
};

exports.toggleSubLocation = async (req, res) => {
  await pool.execute("UPDATE sub_locations SET status=IF(status='active','inactive','active') WHERE id=?", [req.params.id]);
  res.json({ success:true });
};