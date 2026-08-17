'use strict';

const express = require('express');
const StorefrontController = require('../controllers/storefrontController');
const { apiLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.get('/public/stores/:slug', apiLimiter, StorefrontController.getStore);
router.post('/public/stores/:slug/orders', apiLimiter, StorefrontController.createOrder);

module.exports = router;
