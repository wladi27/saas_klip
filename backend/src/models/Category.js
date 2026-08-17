const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Category = sequelize.define('Category', {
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
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre de la categoría es requerido' }
    }
  },
  slug: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El slug es requerido' }
    }
  },
  parent_id: {
    type: DataTypes.UUID
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'categories',
  timestamps: true,
  underscored: true
});

Category.associate = (models) => {
  Category.belongsTo(models.Tenant, { foreignKey: 'tenant_id', as: 'tenant' });
  Category.hasMany(models.Product, { foreignKey: 'category_id', as: 'products' });
};

module.exports = Category;
