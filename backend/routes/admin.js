const express = require('express');
const adminController = require('../controllers/adminController');
const { requireOrgAdmin } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/admin/signup:
 *   post:
 *     summary: Organization Admin signup
 *     tags: [Admin]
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
 *               organization_id:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Signup successful
 *       400:
 *         description: Bad request
 */
router.post('/signup', adminController.signup);

/**
 * @swagger
 * /api/admin/login:
 *   post:
 *     summary: Organization Admin login
 *     tags: [Admin]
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
router.post('/login', adminController.login);

/**
 * @swagger
 * /api/admin/flags:
 *   get:
 *     summary: Get all feature flags for the organization
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of feature flags
 */
router.get('/flags', requireOrgAdmin, adminController.getFlags);

/**
 * @swagger
 * /api/admin/flags:
 *   post:
 *     summary: Create a feature flag
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               feature_key:
 *                 type: string
 *               enabled:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Feature flag created
 */
router.post('/flags', requireOrgAdmin, adminController.createFlag);

/**
 * @swagger
 * /api/admin/flags/{id}:
 *   put:
 *     summary: Update a feature flag
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               enabled:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Feature flag updated
 */
router.put('/flags/:id', requireOrgAdmin, adminController.updateFlag);

/**
 * @swagger
 * /api/admin/flags/{id}:
 *   delete:
 *     summary: Delete a feature flag
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Feature flag deleted
 */
router.delete('/flags/:id', requireOrgAdmin, adminController.deleteFlag);

/**
 * @swagger
 * /api/admin/organizations/public:
 *   get:
 *     summary: Get public list of organizations
 *     tags: [Admin]
 *     responses:
 *       200:
 *         description: Public list of organizations
 */
router.get('/organizations/public', adminController.getPublicOrganizations);

module.exports = router;
