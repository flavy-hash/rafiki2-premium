const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

const ensure = (dir) => { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); };

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = file.mimetype.startsWith('video') ? 'uploads/videos' : 'uploads/photos';
    ensure(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => cb(null, `${Date.now()}_${Math.random().toString(36).slice(2)}${path.extname(file.originalname)}`),
});

const filter = (req, file, cb) => {
  const allowed = ['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/ogg'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Only images and videos allowed'), false);
};

module.exports = multer({
  storage,
  fileFilter: filter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});