'use strict';

const { Store, Tenant, Product, Category, Order, OrderItem } = require('../models');
const { sequelize } = require('../config/database');

class StorefrontController {
  static async getStore(req, res, next) {
    try {
      const store = await Store.findOne({
        where: { slug: req.params.slug, is_active: true },
        include: [
          { model: Tenant, as: 'tenant', attributes: ['id', 'name', 'slug', 'plan'] },
          {
            model: Product,
            as: 'products',
            where: { status: 'active' },
            required: false,
            include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
            order: [['created_at', 'DESC']]
          }
        ]
      });

      if (!store) {
        return res.status(404).json({ success: false, message: 'Tienda no encontrada.' });
      }

      const rawTheme = store.theme && typeof store.theme === 'object' ? store.theme : {};
      const rawHero = rawTheme.hero && typeof rawTheme.hero === 'object' ? rawTheme.hero : {};
      const theme = {
        primary: rawTheme.primary || rawTheme.primaryColor || rawTheme.accent || '#f97316',
        secondary: rawTheme.secondary || rawTheme.secondaryColor || '#fff7ed',
        background: rawTheme.background || rawTheme.backgroundColor || '#fffaf5',
        accent: rawTheme.primary || rawTheme.primaryColor || rawTheme.accent || '#f97316',
        hero: {
          background: rawHero.background || rawTheme.heroBackground || '#0f766e',
          text: rawHero.text || rawTheme.heroText || '#ffffff',
          accent: rawHero.accent || rawTheme.heroAccent || '#fbbf24'
        }
      };

      res.status(200).json({
        success: true,
        data: {
          store: {
            id: store.id,
            name: store.name,
            slug: store.slug,
            description: store.description,
            templateKey: store.template_key || 'minimal',
            template_key: store.template_key || 'minimal',
            theme,
            seoTitle: store.seo_title,
            seoDescription: store.seo_description,
            tenant: store.tenant,
            products: store.products || []
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async createOrder(req, res, next) {
    const transaction = await sequelize.transaction();
    try {
      const store = await Store.findOne({ where: { slug: req.params.slug, is_active: true }, transaction });
      if (!store) {
        await transaction.rollback();
        return res.status(404).json({ success: false, message: 'Tienda no encontrada.' });
      }

      const { customerName, customerEmail, customerPhone, notes, items = [] } = req.body;
      if (!String(customerName || '').trim() || !Array.isArray(items) || items.length === 0) {
        await transaction.rollback();
        return res.status(400).json({ success: false, message: 'El nombre y al menos un producto son requeridos.' });
      }

      const productIds = items.map((item) => item.productId).filter(Boolean);
      const products = await Product.findAll({
        where: { id: productIds, store_id: store.id, status: 'active' },
        transaction,
        lock: transaction.LOCK.UPDATE
      });
      const productMap = new Map(products.map((product) => [product.id, product]));
      const orderItems = [];

      for (const item of items) {
        const product = productMap.get(item.productId);
        const quantity = Number(item.quantity);
        if (!product || !Number.isInteger(quantity) || quantity < 1) {
          await transaction.rollback();
          return res.status(400).json({ success: false, message: 'Uno de los productos no está disponible.' });
        }
        if (quantity > product.stock_quantity) {
          await transaction.rollback();
          return res.status(409).json({ success: false, message: `Stock insuficiente para ${product.name}.` });
        }
        const unitPrice = Number(product.price);
        orderItems.push({ product, quantity, unitPrice, totalPrice: unitPrice * quantity });
      }

      const totalAmount = orderItems.reduce((total, item) => total + item.totalPrice, 0);
      const currency = orderItems[0].product.currency || 'USD';
      const order = await Order.create({
        tenant_id: store.tenant_id,
        store_id: store.id,
        customer_name: String(customerName).trim(),
        customer_email: customerEmail ? String(customerEmail).trim() : null,
        customer_phone: customerPhone ? String(customerPhone).trim() : null,
        notes: notes ? String(notes).trim() : null,
        total_amount: totalAmount,
        currency
      }, { transaction });

      for (const item of orderItems) {
        await OrderItem.create({
          order_id: order.id,
          product_id: item.product.id,
          quantity: item.quantity,
          unit_price: item.unitPrice,
          total_price: item.totalPrice
        }, { transaction });
        await item.product.decrement('stock_quantity', { by: item.quantity, transaction });
      }

      await transaction.commit();
      res.status(201).json({ success: true, data: { order: { id: order.id, totalAmount, currency } }, message: 'Pedido recibido correctamente.' });
    } catch (error) {
      await transaction.rollback();
      next(error);
    }
  }
}

module.exports = StorefrontController;
