const models = require('../models');
const ExchangeService = require('../utils/exchangeService');
const { calculateReconciliation } = require('../utils/accountingService');

const Receivable = models.Receivable;
const Payable = models.Payable;

exports.reconciliation = async (req, res, next) => {
  try {
    if (!req.user?.tenant_id) {
      return res.json({ success: true, data: { receivablesTotal: 0, payablesTotal: 0, netWorkingCapital: 0, agingReceivables: { '0-30': 0, '31-60': 0, '61-90': 0, '90+': 0 }, agingPayables: { '0-30': 0, '31-60': 0, '61-90': 0, '90+': 0 }, overdueReceivablesRatio: 0, overduePayablesRatio: 0, expectedCashInflow: 0, scheduledCashOutflow: 0, projectedNetCash: 0, currency: 'USD' } });
    }

    const asOfDate = req.query.as_of_date || req.query.asOfDate || new Date().toISOString().slice(0, 10);
    const currency = String(req.query.currency || 'USD').toUpperCase();
    const rates = await ExchangeService.getRates();

    const [receivables, payables] = await Promise.all([
      Receivable.findAll({ where: { tenant_id: req.user.tenant_id, is_active: true }, attributes: ['balance_due', 'due_date', 'currency', 'exchange_rate'] }),
      Payable.findAll({ where: { tenant_id: req.user.tenant_id, is_active: true }, attributes: ['balance_due', 'due_date', 'currency', 'exchange_rate'] })
    ]);

    const report = calculateReconciliation({
      receivables: receivables.map((item) => item.toJSON()),
      payables: payables.map((item) => item.toJSON()),
      asOfDate,
      currency,
      rates
    });

    res.json({ success: true, data: { ...report, currency } });
  } catch (error) {
    next(error);
  }
};
