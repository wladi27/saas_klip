'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');

    await queryInterface.createTable('account_receivables', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('uuid_generate_v4()'), primaryKey: true, allowNull: false },
      tenant_id: { type: Sequelize.UUID, allowNull: false },
      customer_id: { type: Sequelize.UUID, allowNull: false },
      document_number: { type: Sequelize.STRING(100), allowNull: false },
      control_number: { type: Sequelize.STRING(100), allowNull: true },
      document_type: { type: Sequelize.STRING(100), defaultValue: 'invoice' },
      issue_date: { type: Sequelize.DATEONLY, allowNull: false },
      due_date: { type: Sequelize.DATEONLY, allowNull: false },
      credit_days: { type: Sequelize.INTEGER, defaultValue: 30 },
      purchase_order_number: { type: Sequelize.STRING(100), allowNull: true },
      dispatch_number: { type: Sequelize.STRING(100), allowNull: true },
      conditions: { type: Sequelize.STRING(255), allowNull: true },
      currency: { type: Sequelize.STRING(3), defaultValue: 'USD' },
      exchange_rate: { type: Sequelize.DECIMAL(10, 2), defaultValue: 1 },
      subtotal: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      tax_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      total_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      retention_islr: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      retention_iva: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      igtf_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      total_retentions: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      paid_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      balance_due: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      status: { type: Sequelize.STRING(20), defaultValue: 'pending' },
      risk_level: { type: Sequelize.STRING(20), defaultValue: 'low' },
      payment_history: { type: Sequelize.JSON, defaultValue: [] },
      notes: { type: Sequelize.TEXT, allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });

    await queryInterface.createTable('account_payables', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('uuid_generate_v4()'), primaryKey: true, allowNull: false },
      tenant_id: { type: Sequelize.UUID, allowNull: false },
      provider_id: { type: Sequelize.UUID, allowNull: false },
      document_number: { type: Sequelize.STRING(100), allowNull: false },
      control_number: { type: Sequelize.STRING(100), allowNull: true },
      document_type: { type: Sequelize.STRING(100), defaultValue: 'invoice' },
      issue_date: { type: Sequelize.DATEONLY, allowNull: false },
      due_date: { type: Sequelize.DATEONLY, allowNull: false },
      credit_days: { type: Sequelize.INTEGER, defaultValue: 30 },
      purchase_order_number: { type: Sequelize.STRING(100), allowNull: true },
      dispatch_number: { type: Sequelize.STRING(100), allowNull: true },
      conditions: { type: Sequelize.STRING(255), allowNull: true },
      currency: { type: Sequelize.STRING(3), defaultValue: 'USD' },
      exchange_rate: { type: Sequelize.DECIMAL(10, 2), defaultValue: 1 },
      subtotal: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      tax_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      total_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      retention_islr: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      retention_iva: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      igtf_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      total_retentions: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      paid_amount: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      balance_due: { type: Sequelize.DECIMAL(12, 2), defaultValue: 0 },
      status: { type: Sequelize.STRING(20), defaultValue: 'pending' },
      priority: { type: Sequelize.STRING(20), defaultValue: 'high' },
      payment_history: { type: Sequelize.JSON, defaultValue: [] },
      approvals: { type: Sequelize.JSON, defaultValue: {} },
      notes: { type: Sequelize.TEXT, allowNull: true },
      is_active: { type: Sequelize.BOOLEAN, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });

    await queryInterface.addIndex('account_receivables', ['tenant_id'], { name: 'account_receivables_tenant_idx' });
    await queryInterface.addIndex('account_receivables', ['customer_id'], { name: 'account_receivables_customer_idx' });
    await queryInterface.addIndex('account_payables', ['tenant_id'], { name: 'account_payables_tenant_idx' });
    await queryInterface.addIndex('account_payables', ['provider_id'], { name: 'account_payables_provider_idx' });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable('account_payables');
    await queryInterface.dropTable('account_receivables');
  }
};
