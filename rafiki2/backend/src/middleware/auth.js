const jwt = require('jsonwebtoken');

exports.verifyToken = (req, res, next) => {
  const h = req.headers.authorization;
  if (!h?.startsWith('Bearer ')) return res.status(401).json({ success: false, message: 'No token.' });
  try {
    req.user = jwt.verify(h.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch { return res.status(401).json({ success: false, message: 'Invalid token.' }); }
};

exports.requireAdmin = (req, res, next) => {
  if (req.user?.type !== 'admin') return res.status(403).json({ success: false, message: 'Admin only.' });
  next();
};

exports.requireUser = (req, res, next) => {
  if (req.user?.type !== 'user') return res.status(403).json({ success: false, message: 'User only.' });
  next();
};