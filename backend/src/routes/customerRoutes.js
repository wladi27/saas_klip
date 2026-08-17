const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { auth, authorize } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');
const { validateContact, validateContactUpdate } = require('../middleware/tenantValidator');

router.get('/customers', auth, apiLimiter, customerController.list);
router.post('/customers', auth, authorize('owner', 'admin', 'manager', 'cashier'), apiLimiter, validateContact, customerController.create);
router.get('/customers/:id', auth, apiLimiter, customerController.get);
router.put('/customers/:id', auth, authorize('owner', 'admin', 'manager', 'cashier'), apiLimiter, validateContactUpdate, customerController.update);
router.delete('/customers/:id', auth, authorize('owner', 'admin'), apiLimiter, customerController.remove);

module.exports = router;
