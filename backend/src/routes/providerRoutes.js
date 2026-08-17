const express = require('express');
const router = express.Router();
const providerController = require('../controllers/providerController');
const { auth, authorize } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');
const { validateContact, validateContactUpdate } = require('../middleware/tenantValidator');

router.get('/providers', auth, apiLimiter, providerController.list);
router.post('/providers', auth, authorize('owner', 'admin', 'manager'), apiLimiter, validateContact, providerController.create);
router.get('/providers/:id', auth, apiLimiter, providerController.get);
router.put('/providers/:id', auth, authorize('owner', 'admin', 'manager'), apiLimiter, validateContactUpdate, providerController.update);
router.delete('/providers/:id', auth, authorize('owner', 'admin'), apiLimiter, providerController.remove);

module.exports = router;
