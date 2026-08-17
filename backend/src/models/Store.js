const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Store = sequelize.define('Store', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  tenant_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(150),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre de la tienda es requerido' }
    }
  },
  slug: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El slug de la tienda es requerido' }
    }
  },
  description: {
    type: DataTypes.TEXT
  },
  domain: {
    type: DataTypes.STRING(255)
  },
  custom_domain: {
    type: DataTypes.STRING(255)
  },
  theme: {
    type: DataTypes.JSON,
    defaultValue: {}
  },
  template_key: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'minimal'
  },
  seo_title: {
    type: DataTypes.STRING(255)
  },
  seo_description: {
    type: DataTypes.TEXT
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'stores',
  timestamps: true,
  underscored: true
});

Store.associate = (models) => {
  Store.belongsTo(models.Tenant, { foreignKey: 'tenant_id', as: 'tenant' });
  Store.hasMany(models.Product, { foreignKey: 'store_id', as: 'products' });
  Store.hasMany(models.Order, { foreignKey: 'store_id', as: 'orders' });
};

module.exports = Store;
