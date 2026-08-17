const ExchangeService = require('../utils/exchangeService');

class ExchangeController {
  static async getRates(req, res, next) {
    try {
      const rates = await ExchangeService.getRates();
      res.status(200).json({
        success: true,
        data: rates
      });
    } catch (error) {
      next(error);
    }
  }

  static async convert(req, res, next) {
    try {
      const amount = parseFloat(req.query.amount);
      const fromCurrency = req.query.from;
      const toCurrency = req.query.to;

      if (Number.isNaN(amount) || !fromCurrency || !toCurrency) {
        return res.status(400).json({
          success: false,
          message: 'Parámetros inválidos. Usa amount, from y to.'
        });
      }

      const rates = await ExchangeService.getRates();
      const converted = ExchangeService.convert(amount, fromCurrency, toCurrency, rates);

      if (converted === null) {
        return res.status(400).json({
          success: false,
          message: 'No se pudo convertir entre las monedas indicadas.'
        });
      }

      res.status(200).json({
        success: true,
        data: {
          amount,
          from: fromCurrency.toUpperCase(),
          to: toCurrency.toUpperCase(),
          converted,
          rates
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ExchangeController;
