const User = require('./User');
const Tenant = require('./Tenant');
const Store = require('./Store');
const Category = require('./Category');
const Product = require('./Product');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Provider = require('./Provider');
const Customer = require('./Customer');
const Receivable = require('./Receivable');
const Payable = require('./Payable');

// Exportar todos los modelos
const models = {
  User,
  Tenant,
  Store,
  Category,
  Product,
  Order,
  OrderItem,
  Provider,
  Customer,
  Receivable,
  Payable
};

// Configurar asociaciones aquí si hay más modelos
Object.keys(models).forEach(modelName => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

module.exports = models;