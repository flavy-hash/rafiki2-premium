const router = require('express').Router();
const { verifyToken, requireAdmin } = require('../middleware/auth');
const {
  dashboard, getProfiles, getProfileDetail, setProfileStatus, toggleFeatured, deleteProfile,
  getPayments, reviewPayment,
  getPackages, addPackage, updatePackage, deletePackage, togglePackage,
  getLocations, addLocation, updateLocation, deleteLocation, toggleLocation,
  getSubLocations, addSubLocation, updateSubLocation, deleteSubLocation, toggleSubLocation,
} = require('../controllers/adminController');

router.use(verifyToken, requireAdmin);

router.get('/dashboard', dashboard);

// Profiles
router.get('/profiles',             getProfiles);
router.get('/profiles/:id',         getProfileDetail);
router.put('/profiles/:id/status',  setProfileStatus);
router.put('/profiles/:id/featured',toggleFeatured);
router.delete('/profiles/:id',      deleteProfile);

// Payments
router.get('/payments',       getPayments);
router.put('/payments/:id',   reviewPayment);

// Packages
router.get('/packages',              getPackages);
router.post('/packages',             addPackage);
router.put('/packages/:id',          updatePackage);
router.put('/packages/:id/toggle',   togglePackage);
router.delete('/packages/:id',       deletePackage);

// Locations
router.get('/locations',             getLocations);
router.post('/locations',            addLocation);
router.put('/locations/:id',         updateLocation);
router.put('/locations/:id/toggle',  toggleLocation);
router.delete('/locations/:id',      deleteLocation);

// Sub-locations
router.get('/sub-locations',             getSubLocations);
router.post('/sub-locations',            addSubLocation);
router.put('/sub-locations/:id',         updateSubLocation);
router.put('/sub-locations/:id/toggle',  toggleSubLocation);
router.delete('/sub-locations/:id',      deleteSubLocation);

module.exports = router;