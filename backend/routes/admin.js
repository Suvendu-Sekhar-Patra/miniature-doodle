const express = require('express');
const adminController = require('../controllers/adminController');
const { requireOrgAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/signup', adminController.signup);
router.post('/login', adminController.login);

router.get('/flags', requireOrgAdmin, adminController.getFlags);
router.post('/flags', requireOrgAdmin, adminController.createFlag);
router.put('/flags/:id', requireOrgAdmin, adminController.updateFlag);
router.delete('/flags/:id', requireOrgAdmin, adminController.deleteFlag);

router.get('/organizations/public', adminController.getPublicOrganizations);

module.exports = router;
