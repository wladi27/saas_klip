const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Tenant = sequelize.define('Tenant', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(150),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre del negocio es requerido' }
    }
  },
  slug: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: { msg: 'El slug es requerido' }
    }
  },
  plan: {
    type: DataTypes.ENUM('emprendedor', 'crecimiento', 'avanzado'),
    defaultValue: 'emprendedor'
  },
  status: {
    type: DataTypes.ENUM('trial', 'active', 'suspended', 'cancelled'),
    defaultValue: 'trial'
  },
  trial_ends_at: {
    type: DataTypes.DATE
  },
  settings: {
    type: DataTypes.JSON,
    defaultValue: {}
  }
}, {
  tableName: 'tenants',
  timestamps: true,
  underscored: true
});

Tenant.associate = (models) => {
  Tenant.hasMany(models.Store, { foreignKey: 'tenant_id', as: 'stores' });
  Tenant.hasMany(models.Category, { foreignKey: 'tenant_id', as: 'categories' });
  Tenant.hasMany(models.Product, { foreignKey: 'tenant_id', as: 'products' });
  Tenant.hasMany(models.Order, { foreignKey: 'tenant_id', as: 'orders' });
  Tenant.hasMany(models.User, { foreignKey: 'tenant_id', as: 'members' });
  Tenant.hasMany(models.Receivable, { foreignKey: 'tenant_id', as: 'receivables' });
  Tenant.hasMany(models.Payable, { foreignKey: 'tenant_id', as: 'payables' });
};

module.exports = Tenant;
