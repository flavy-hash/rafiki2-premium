const router = require('express').Router();
const { getProfiles, getProfile, getLocations, getSubLocations, getPackages, reportProfile } = require('../controllers/publicController');
const rateLimit = require('express-rate-limit');
const reportLimiter = rateLimit({ windowMs: 60*60*1000, max: 5 });

router.get('/profiles',       getProfiles);
router.get('/profiles/:id',   getProfile);
router.get('/locations',      getLocations);
router.get('/sub-locations',  getSubLocations);
router.get('/packages',       getPackages);
router.post('/report/:id',    reportLimiter, reportProfile);

module.exports = router;