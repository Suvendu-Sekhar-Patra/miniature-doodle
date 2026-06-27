const express = require('express');
const superAdminController = require('../controllers/superAdminController');
const { requireSuperAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/login', superAdminController.login);
router.post('/organizations', requireSuperAdmin, superAdminController.createOrganization);
router.get('/organizations', requireSuperAdmin, superAdminController.getOrganizations);

module.exports = router;
