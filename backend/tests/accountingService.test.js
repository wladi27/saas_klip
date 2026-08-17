const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateReconciliation } = require('../src/utils/accountingService');

test('calcula la conciliación y antigüedad de cuentas por cobrar y pagar', () => {
  const asOfDate = '2026-07-31';

  const receivables = [
    { balance_due: 5050, due_date: '2026-07-15' },
    { balance_due: 3200, due_date: '2026-07-15' },
    { balance_due: 5000, due_date: '2026-06-20' },
    { balance_due: 1500, due_date: '2026-04-20' }
  ];

  const payables = [
    { balance_due: 2112, due_date: '2026-07-20' },
    { balance_due: 1686, due_date: '2026-07-20' },
    { balance_due: 4800, due_date: '2026-06-15' }
  ];

  const report = calculateReconciliation({ receivables, payables, asOfDate });

  assert.equal(report.receivablesTotal, 14750);
  assert.equal(report.payablesTotal, 8598);
  assert.equal(report.netWorkingCapital, 6152);
  assert.equal(report.agingReceivables['0-30'], 8250);
  assert.equal(report.agingReceivables['31-60'], 5000);
  assert.equal(report.agingReceivables['61-90'], 0);
  assert.equal(report.agingReceivables['90+'], 1500);
  assert.equal(report.agingPayables['0-30'], 3798);
  assert.equal(report.agingPayables['31-60'], 4800);
  assert.equal(report.agingPayables['61-90'], 0);
  assert.equal(report.agingPayables['90+'], 0);
  assert.equal(report.overdueReceivablesRatio, 44.07);
  assert.equal(report.overduePayablesRatio, 55.83);
});
