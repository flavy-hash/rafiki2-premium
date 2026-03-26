const router = require('express').Router();
const { register, login, adminLogin, me } = require('../controllers/authController');
const { verifyToken } = require('../middleware/auth');
const { body } = require('express-validator');

router.post('/register', [
  body('name').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
], register);
router.post('/login', login);
router.post('/admin/login', adminLogin);
router.get('/me', verifyToken, me);

module.exports = router;