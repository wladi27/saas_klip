const express = require('express');
const router = express.Router();
const ExchangeController = require('../controllers/exchangeController');
const { apiLimiter } = require('../middleware/rateLimiter');

router.get('/exchange-rates', apiLimiter, ExchangeController.getRates);
router.get('/exchange/convert', apiLimiter, ExchangeController.convert);

module.exports = router;
