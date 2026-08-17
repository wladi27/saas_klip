const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Product = sequelize.define('Product', {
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
  category_id: {
    type: DataTypes.UUID
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre del producto es requerido' }
    }
  },
  slug: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El slug del producto es requerido' }
    }
  },
  description: {
    type: DataTypes.TEXT
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0
  },
  cost: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  currency: {
    type: DataTypes.STRING(3),
    defaultValue: 'USD'
  },
  stock_quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  sku: {
    type: DataTypes.STRING(100)
  },
  barcode: {
    type: DataTypes.STRING(100)
  },
  status: {
    type: DataTypes.ENUM('draft', 'active', 'inactive'),
    defaultValue: 'draft'
  },
  metadata: {
    type: DataTypes.JSON,
    defaultValue: {}
  }
}, {
  tableName: 'products',
  timestamps: true,
  underscored: true
});

Product.associate = (models) => {
  Product.belongsTo(models.Tenant, { foreignKey: 'tenant_id', as: 'tenant' });
  Product.belongsTo(models.Store, { foreignKey: 'store_id', as: 'store' });
  Product.belongsTo(models.Category, { foreignKey: 'category_id', as: 'category' });
  Product.hasMany(models.OrderItem, { foreignKey: 'product_id', as: 'orderItems' });
};

module.exports = Product;
