const express = require('express');
const userController = require('../controllers/userController');

const router = express.Router();

/**
 * @swagger
 * /api/user/flags/check:
 *   get:
 *     summary: Check if a feature flag is enabled for an organization
 *     tags: [User]
 *     parameters:
 *       - in: query
 *         name: orgName
 *         schema:
 *           type: string
 *         required: true
 *         description: Organization name
 *       - in: query
 *         name: featureKey
 *         schema:
 *           type: string
 *         required: true
 *         description: Feature key
 *     responses:
 *       200:
 *         description: Feature flag status
 *       400:
 *         description: Bad request
 *       404:
 *         description: Organization not found
 */
router.get('/flags/check', userController.checkFeatureFlag);

module.exports = router;
