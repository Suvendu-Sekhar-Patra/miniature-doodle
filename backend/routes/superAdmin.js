const express = require('express');
const superAdminController = require('../controllers/superAdminController');
const { requireSuperAdmin } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/super-admin/login:
 *   post:
 *     summary: Super Admin login
 *     tags: [Super Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', superAdminController.login);

/**
 * @swagger
 * /api/super-admin/organizations:
 *   post:
 *     summary: Create a new organization
 *     tags: [Super Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Organization created
 *       400:
 *         description: Bad request
 */
router.post('/organizations', requireSuperAdmin, superAdminController.createOrganization);

/**
 * @swagger
 * /api/super-admin/organizations:
 *   get:
 *     summary: Get all organizations
 *     tags: [Super Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of organizations
 */
router.get('/organizations', requireSuperAdmin, superAdminController.getOrganizations);

module.exports = router;
