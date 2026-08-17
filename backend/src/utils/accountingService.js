const calculateDaysOverdue = (dueDate, asOfDate) => {
  const due = new Date(dueDate);
  const asOf = new Date(asOfDate);
  const diffMs = asOf - due;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
};

const getBucket = (daysOverdue) => {
  if (daysOverdue <= 30) return '0-30';
  if (daysOverdue <= 60) return '31-60';
  if (daysOverdue <= 90) return '61-90';
  return '90+';
};

const roundCurrency = (value) => Number(value.toFixed(2));

const ExchangeService = require('./exchangeService');

const calculateReconciliation = ({ receivables = [], payables = [], asOfDate, currency = 'USD', rates }) => {
  const agingReceivables = { '0-30': 0, '31-60': 0, '61-90': 0, '90+': 0 };
  const agingPayables = { '0-30': 0, '31-60': 0, '61-90': 0, '90+': 0 };

  let receivablesTotal = 0;
  let payablesTotal = 0;

  receivables.forEach((item) => {
    const rawBalance = Number(item.balance_due || 0);
    const balance = item.currency && item.currency.toUpperCase() !== currency
      ? ExchangeService.convert(rawBalance, item.currency, currency, rates) || rawBalance
      : rawBalance;

    receivablesTotal += balance;
    const daysOverdue = calculateDaysOverdue(item.due_date, asOfDate);
    const bucket = getBucket(daysOverdue);
    agingReceivables[bucket] += balance;
  });

  payables.forEach((item) => {
    const rawBalance = Number(item.balance_due || 0);
    const balance = item.currency && item.currency.toUpperCase() !== currency
      ? ExchangeService.convert(rawBalance, item.currency, currency, rates) || rawBalance
      : rawBalance;

    payablesTotal += balance;
    const daysOverdue = calculateDaysOverdue(item.due_date, asOfDate);
    const bucket = getBucket(daysOverdue);
    agingPayables[bucket] += balance;
  });

  const overdueReceivablesAmount = agingReceivables['31-60'] + agingReceivables['61-90'] + agingReceivables['90+'];
  const overduePayablesAmount = agingPayables['31-60'] + agingPayables['61-90'] + agingPayables['90+'];

  const overdueReceivablesRatio = receivablesTotal > 0 ? Number(((overdueReceivablesAmount / receivablesTotal) * 100).toFixed(2)) : 0;
  const overduePayablesRatio = payablesTotal > 0 ? Number(((overduePayablesAmount / payablesTotal) * 100).toFixed(2)) : 0;

  return {
    receivablesTotal: roundCurrency(receivablesTotal),
    payablesTotal: roundCurrency(payablesTotal),
    netWorkingCapital: roundCurrency(receivablesTotal - payablesTotal),
    agingReceivables: Object.fromEntries(Object.entries(agingReceivables).map(([key, value]) => [key, roundCurrency(value)])),
    agingPayables: Object.fromEntries(Object.entries(agingPayables).map(([key, value]) => [key, roundCurrency(value)])),
    overdueReceivablesRatio,
    overduePayablesRatio,
    expectedCashInflow: roundCurrency(agingReceivables['0-30'] + agingReceivables['31-60']),
    scheduledCashOutflow: roundCurrency(agingPayables['0-30'] + agingPayables['31-60']),
    projectedNetCash: roundCurrency((agingReceivables['0-30'] + agingReceivables['31-60']) - (agingPayables['0-30'] + agingPayables['31-60']))
  };
};

module.exports = {
  calculateReconciliation
};
