const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  tenant_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  store_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  customer_name: {
    type: DataTypes.STRING(150),
    allowNull: false
  },
  customer_email: {
    type: DataTypes.STRING(255)
  },
  customer_phone: {
    type: DataTypes.STRING(50)
  },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'),
    defaultValue: 'pending'
  },
  payment_status: {
    type: DataTypes.ENUM('pending', 'paid', 'refunded', 'failed'),
    defaultValue: 'pending'
  },
  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  currency: {
    type: DataTypes.STRING(3),
    defaultValue: 'USD'
  },
  notes: {
    type: DataTypes.TEXT
  }
}, {
  tableName: 'orders',
  timestamps: true,
  underscored: true
});

Order.associate = (models) => {
  Order.belongsTo(models.Tenant, { foreignKey: 'tenant_id', as: 'tenant' });
  Order.belongsTo(models.Store, { foreignKey: 'store_id', as: 'store' });
  Order.hasMany(models.OrderItem, { foreignKey: 'order_id', as: 'items' });
};

module.exports = Order;
