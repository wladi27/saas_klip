const https = require('node:https');
const logger = require('./logger');

const EXCHANGE_API_URL = process.env.EXCHANGE_API_URL || 'https://api-exchange-two.vercel.app/api/v1/tipo-cambio';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos

class ExchangeService {
  static cache = null;
  static cacheExpires = 0;

  static normalizeCurrencyCode(currency) {
    if (!currency) return null;
    const value = String(currency).trim().toUpperCase();
    if (value.includes('USD')) return 'USD';
    if (value.includes('EUR')) return 'EUR';
    if (value.includes('VES') || value.includes('VEF') || value.includes('BS') || value.includes('BOLIVAR')) return 'VES';
    if (value.includes('COP')) return 'COP';
    if (value.includes('MXN')) return 'MXN';
    if (value.includes('ARS')) return 'ARS';
    if (value.includes('CLP')) return 'CLP';
    if (value.includes('PEN')) return 'PEN';
    if (value.includes('BRL')) return 'BRL';
    if (value.includes('GBP')) return 'GBP';
    if (value.includes('JPY')) return 'JPY';
    return value;
  }

  static buildRateObject(data) {
    const prices = data.prices || {};
    const rateObject = {
      baseCurrency: 'VES',
      ratesToBase: {
        VES: 1
      },
      source: data.source || null,
      date: data.date || null,
      raw: data
    };

    if (prices.usd_bs) {
      rateObject.ratesToBase.USD = Number(prices.usd_bs);
    }
    if (prices.eur_bs) {
      rateObject.ratesToBase.EUR = Number(prices.eur_bs);
    }

    return rateObject;
  }

  static async fetchRates() {
    if (Date.now() < this.cacheExpires && this.cache) {
      return this.cache;
    }

    return new Promise((resolve, reject) => {
      https.get(EXCHANGE_API_URL, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            const rates = this.buildRateObject(parsed);
            this.cache = rates;
            this.cacheExpires = Date.now() + CACHE_TTL_MS;
            resolve(rates);
          } catch (error) {
            logger.error('Error parsing exchange API response:', error);
            reject(error);
          }
        });
      }).on('error', (error) => {
        logger.error('Error fetching exchange rates:', error);
        reject(error);
      });
    });
  }

  static async getRates() {
    return await this.fetchRates();
  }

  static convert(amount, fromCurrency, toCurrency, rates) {
    if (typeof amount !== 'number') {
      amount = Number(amount);
      if (Number.isNaN(amount)) {
        return null;
      }
    }

    const from = this.normalizeCurrencyCode(fromCurrency);
    const to = this.normalizeCurrencyCode(toCurrency);
    if (!from || !to || from === to) return amount;

    const { ratesToBase } = rates;
    const fromRate = ratesToBase[from];
    const toRate = ratesToBase[to];

    if (!fromRate || !toRate) {
      return null;
    }

    return parseFloat(((amount * fromRate) / toRate).toFixed(2));
  }
}

module.exports = ExchangeService;
