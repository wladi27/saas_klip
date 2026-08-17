const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Payable = sequelize.define('Payable', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  tenant_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  provider_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  document_number: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  control_number: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  document_type: {
    type: DataTypes.STRING(100),
    defaultValue: 'invoice'
  },
  issue_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  due_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  credit_days: {
    type: DataTypes.INTEGER,
    defaultValue: 30
  },
  purchase_order_number: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  dispatch_number: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  conditions: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  currency: {
    type: DataTypes.STRING(3),
    defaultValue: 'USD'
  },
  exchange_rate: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 1
  },
  subtotal: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  items: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  tax_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  total_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  retention_islr: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  retention_iva: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  igtf_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  total_retentions: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  paid_amount: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  balance_due: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  status: {
    type: DataTypes.STRING(20),
    defaultValue: 'pending'
  },
  priority: {
    type: DataTypes.STRING(20),
    defaultValue: 'high'
  },
  payment_history: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  approvals: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'account_payables',
  timestamps: true,
  underscored: true
});

Payable.associate = (models) => {
  if (models.Tenant) {
    Payable.belongsTo(models.Tenant, { foreignKey: 'tenant_id', as: 'tenant' });
  }
  if (models.Provider) {
    Payable.belongsTo(models.Provider, { foreignKey: 'provider_id', as: 'provider' });
  }
};

module.exports = Payable;
