const express = require('express');
const router = express.Router();
const receivableController = require('../controllers/receivableController');
const { auth, authorize } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');

router.get('/receivables', auth, apiLimiter, receivableController.list);
router.post('/receivables', auth, authorize('owner', 'admin', 'manager', 'cashier'), apiLimiter, receivableController.create);
router.get('/receivables/:id', auth, apiLimiter, receivableController.get);
router.put('/receivables/:id', auth, authorize('owner', 'admin', 'manager', 'cashier'), apiLimiter, receivableController.update);
router.delete('/receivables/:id', auth, authorize('owner', 'admin'), apiLimiter, receivableController.remove);

module.exports = router;
