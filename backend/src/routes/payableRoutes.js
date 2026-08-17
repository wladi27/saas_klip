const express = require('express');
const router = express.Router();
const payableController = require('../controllers/payableController');
const { auth, authorize } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');

router.get('/payables', auth, apiLimiter, payableController.list);
router.post('/payables', auth, authorize('owner', 'admin', 'manager', 'cashier'), apiLimiter, payableController.create);
router.get('/payables/:id', auth, apiLimiter, payableController.get);
router.put('/payables/:id', auth, authorize('owner', 'admin', 'manager', 'cashier'), apiLimiter, payableController.update);
router.delete('/payables/:id', auth, authorize('owner', 'admin'), apiLimiter, payableController.remove);

module.exports = router;
