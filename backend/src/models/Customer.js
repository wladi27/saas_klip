const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Customer = sequelize.define('Customer', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: { isEmail: true }
  },
  phone: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  rif: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  id_number: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  business_name: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  fiscal_address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  sector: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  special_contributor: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  payment_terms_days: {
    type: DataTypes.INTEGER,
    defaultValue: 30
  },
  credit_limit: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  risk_level: {
    type: DataTypes.STRING(20),
    defaultValue: 'low'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  contact_name: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  tenant_id: {
    type: DataTypes.UUID,
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'customers',
  timestamps: true,
  underscored: true
});

Customer.associate = (models) => {
  if (models.Tenant) {
    Customer.belongsTo(models.Tenant, { foreignKey: 'tenant_id', as: 'tenant' });
  }
};

module.exports = Customer;
