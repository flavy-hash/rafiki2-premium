const { pool } = require('../config/database');

// GET /api/public/profiles?search=&location_id=&sub_location_id=&page=&limit=&featured=
exports.getProfiles = async (req, res) => {
  const { search='', location_id='', sub_location_id='', page=1, limit=12, featured='' } = req.query;
  const offset = (Number(page)-1) * Number(limit);
  try {
    let where = "u.profile_status='approved' AND u.payment_status='approved'";
    const params = [];
    if (search)          { where += ' AND u.name LIKE ?'; params.push(`%${search}%`); }
    if (location_id)     { where += ' AND u.location_id=?'; params.push(Number(location_id)); }
    if (sub_location_id) { where += ' AND u.sub_location_id=?'; params.push(Number(sub_location_id)); }
    if (featured === '1') { where += ' AND u.is_featured=1'; }

    const [profiles] = await pool.execute(
      `SELECT u.id, u.name, u.bio, u.phone, u.whatsapp, u.profile_photo, u.is_featured,
              l.name AS location, sl.name AS sub_location
       FROM users u
       LEFT JOIN locations l ON l.id=u.location_id
       LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
       WHERE ${where}
       ORDER BY u.is_featured DESC, u.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    );
    const [[{ total }]] = await pool.execute(
      `SELECT COUNT(*) AS total FROM users u WHERE ${where}`, params
    );
    res.json({ success:true, data: profiles, total: Number(total), page: Number(page), limit: Number(limit) });
  } catch(e){ console.error(e); res.status(500).json({ success:false, message:'Server error.' }); }
};

// GET /api/public/profiles/:id — with related profiles
exports.getProfile = async (req, res) => {
  try {
    const [[user]] = await pool.execute(
      `SELECT u.id, u.name, u.bio, u.phone, u.whatsapp, u.profile_photo, u.is_featured,
              l.name AS location, l.id AS location_id, sl.name AS sub_location, sl.id AS sub_location_id
       FROM users u
       LEFT JOIN locations l ON l.id=u.location_id
       LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
       WHERE u.id=? AND u.profile_status='approved' AND u.payment_status='approved'`,
      [req.params.id]
    );
    if (!user) return res.status(404).json({ success:false, message:'Profile not found.' });

    const [media] = await pool.execute('SELECT * FROM media WHERE user_id=? ORDER BY is_cover DESC, created_at ASC', [user.id]);
    const [links] = await pool.execute('SELECT * FROM social_links WHERE user_id=?', [user.id]);

    // Related profiles: same sub_location OR location, exclude self
    let related = [];
    if (user.sub_location_id) {
      const [r] = await pool.execute(
        `SELECT u.id, u.name, u.profile_photo, u.phone, u.whatsapp, u.is_featured, l.name AS location, sl.name AS sub_location
         FROM users u
         LEFT JOIN locations l ON l.id=u.location_id
         LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
         WHERE u.id!=? AND u.profile_status='approved' AND u.payment_status='approved'
           AND (u.sub_location_id=? OR u.location_id=?)
         ORDER BY u.is_featured DESC, RAND() LIMIT 6`,
        [user.id, user.sub_location_id, user.location_id]
      );
      related = r;
    }
    // Fallback to random if fewer than 4
    if (related.length < 4) {
      const exclude = [user.id, ...related.map(r => r.id)];
      const placeholders = exclude.map(() => '?').join(',');
      const [r] = await pool.execute(
        `SELECT u.id, u.name, u.profile_photo, u.phone, u.whatsapp, u.is_featured, l.name AS location, sl.name AS sub_location
         FROM users u
         LEFT JOIN locations l ON l.id=u.location_id
         LEFT JOIN sub_locations sl ON sl.id=u.sub_location_id
         WHERE u.id NOT IN (${placeholders}) AND u.profile_status='approved' AND u.payment_status='approved'
         ORDER BY RAND() LIMIT ?`,
        [...exclude, 6 - related.length]
      );
      related = [...related, ...r];
    }

    res.json({ success:true, data: { ...user, media, social_links: links, related } });
  } catch(e){ console.error(e); res.status(500).json({ success:false, message:'Server error.' }); }
};

// GET /api/public/locations
exports.getLocations = async (req, res) => {
  const [rows] = await pool.execute("SELECT id, name FROM locations WHERE status='active' ORDER BY name ASC");
  res.json({ success:true, data: rows });
};

// GET /api/public/sub-locations?location_id=X
exports.getSubLocations = async (req, res) => {
  const { location_id } = req.query;
  if (!location_id) return res.json({ success:true, data:[] });
  const [rows] = await pool.execute(
    "SELECT id, name FROM sub_locations WHERE location_id=? AND status='active' ORDER BY name ASC",
    [Number(location_id)]
  );
  res.json({ success:true, data: rows });
};

// GET /api/public/packages
exports.getPackages = async (req, res) => {
  const [rows] = await pool.execute("SELECT * FROM packages WHERE status='active' ORDER BY price ASC");
  res.json({ success:true, data: rows });
};

// POST /api/public/report/:id
exports.reportProfile = async (req, res) => {
  const { reason } = req.body;
  const ip = req.ip || req.headers['x-forwarded-for'];
  try {
    await pool.execute('INSERT INTO reports (reporter_ip, profile_id, reason) VALUES (?,?,?)', [ip, req.params.id, reason||null]);
    await pool.execute('UPDATE users SET is_reported=is_reported+1 WHERE id=?', [req.params.id]);
    res.json({ success:true, message:'Report submitted.' });
  } catch(e){ res.status(500).json({ success:false, message:'Server error.' }); }
};