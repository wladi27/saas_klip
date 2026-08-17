const express = require('express');
const router = express.Router();
const accountingController = require('../controllers/accountingController');
const { auth } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');

router.get('/accounting/reconciliation', auth, apiLimiter, accountingController.reconciliation);

module.exports = router;
