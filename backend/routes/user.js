const express = require('express');
const userController = require('../controllers/userController');

const router = express.Router();

router.get('/flags/check', userController.checkFeatureFlag);

module.exports = router;
