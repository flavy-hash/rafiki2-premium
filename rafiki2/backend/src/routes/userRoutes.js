const router  = require('express').Router();
const { verifyToken, requireUser } = require('../middleware/auth');
const upload  = require('../middleware/upload');
const {
  getMyProfile, updateProfile, uploadMedia, deleteMedia,
  uploadProfilePhoto, updateSocialLinks, submitPayment
} = require('../controllers/userController');

router.use(verifyToken, requireUser);
router.get('/profile',       getMyProfile);
router.put('/profile',       updateProfile);
router.post('/profile-photo', upload.single('photo'), uploadProfilePhoto);
router.post('/media',        upload.array('files', 10), uploadMedia);
router.delete('/media/:id',  deleteMedia);
router.put('/social-links',  updateSocialLinks);
router.post('/payment',      submitPayment);

module.exports = router;