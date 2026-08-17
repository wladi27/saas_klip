const { Op } = require('sequelize');
const { Tenant, Store, Category, Product, Order, User } = require('../models');
const logger = require('../utils/logger');
const PlanService = require('../utils/planService');

const normalizePayload = (body) => {
  return {
    ...body,
    plan: body.plan,
    name: body.name,
    slug: body.slug,
    store_id: body.storeId ?? body.store_id,
    category_id: body.categoryId ?? body.category_id,
    stock_quantity: body.stockQuantity ?? body.stock_quantity,
    total_amount: body.totalAmount ?? body.total_amount ?? body.total,
    customer_name: body.customerName ?? body.customer_name,
    customer_email: body.customerEmail ?? body.customer_email,
    customer_phone: body.customerPhone ?? body.customer_phone,
    payment_status: body.paymentStatus ?? body.payment_status,
    notes: body.notes ?? body.note,
    currency: body.currency ?? body.curr,
    is_active: body.isActive ?? body.is_active,
    template_key: body.templateKey ?? body.template_key,
  };
};

class TenantController {
  static async createTenant(req, res, next) {
    try {
      const { name, slug, plan } = req.body;
      const tenant = await Tenant.create({
        name,
        slug,
        plan: plan || 'emprendedor',
        status: 'trial',
        trial_ends_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
      });

      await req.user.update({ tenant_id: tenant.id, role: 'owner' });

      res.status(201).json({
        success: true,
        data: { tenant },
        message: 'Negocio creado correctamente'
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMyTenant(req, res, next) {
    try {
      const tenant = await Tenant.findByPk(req.user.tenant_id, {
        include: [{ model: Store, as: 'stores' }]
      });

      res.status(200).json({ success: true, data: { tenant } });
    } catch (error) {
      next(error);
    }
  }

  static async listPlans(req, res, next) {
    try {
      const plans = PlanService.getPlans();
      res.status(200).json({ success: true, data: { plans } });
    } catch (error) {
      next(error);
    }
  }

  static async updateTenantPlan(req, res, next) {
    try {
      const { plan } = req.body;
      const tenant = await Tenant.findByPk(req.user.tenant_id);

      if (!tenant) {
        return res.status(404).json({ success: false, message: 'Tenant no encontrado' });
      }

      const selectedPlan = PlanService.getPlanByName(plan);
      if (!selectedPlan) {
        return res.status(400).json({ success: false, message: 'Plan inválido' });
      }

      if (tenant.plan === selectedPlan.name) {
        return res.status(200).json({
          success: true,
          data: { tenant },
          message: `El tenant ya pertenece al plan ${selectedPlan.title}`
        });
      }

      tenant.plan = selectedPlan.name;
      tenant.status = 'active';
      tenant.trial_ends_at = null;
      await tenant.save({ fields: ['plan', 'status', 'trial_ends_at'] });

      res.status(200).json({
        success: true,
        data: { tenant },
        message: `Plan actualizado a ${selectedPlan.title} exitosamente`
      });
    } catch (error) {
      next(error);
    }
  }

  static async createStore(req, res, next) {
    try {
      const tenant = await Tenant.findByPk(req.user.tenant_id);
      const plan = PlanService.getPlanByName(tenant.plan);

      const storeCount = await Store.count({ where: { tenant_id: tenant.id } });
      if (plan && storeCount >= plan.limits.maxStores) {
        return res.status(403).json({
          success: false,
          message: `Has alcanzado el límite de tiendas para el plan ${plan.title}. Actualiza tu plan para agregar más tiendas.`
        });
      }

      const payload = normalizePayload(req.body);
      const template = PlanService.getStoreTemplate(payload.template_key || 'minimal');
      if (!template) {
        return res.status(400).json({ success: false, message: 'La plantilla seleccionada no existe.' });
      }
      if (template.premium && tenant.plan !== 'avanzado') {
        return res.status(403).json({ success: false, message: 'Las plantillas premium requieren el plan Avanzado.' });
      }
      const slugExists = await Store.findOne({ where: { slug: payload.slug } });
      if (slugExists) {
        return res.status(409).json({ success: false, message: 'La URL personalizada ya está en uso.' });
      }
      const store = await Store.create({
        tenant_id: req.user.tenant_id,
        ...payload
      });

      res.status(201).json({ success: true, data: { store } });
    } catch (error) {
      next(error);
    }
  }

  static async updateStore(req, res, next) {
    try {
      const { storeId } = req.params;
      const store = await Store.findOne({ where: { id: storeId, tenant_id: req.user.tenant_id } });

      if (!store) {
        return res.status(404).json({ success: false, message: 'Tienda no encontrada' });
      }

      const payload = normalizePayload(req.body);
      if (payload.template_key) {
        const template = PlanService.getStoreTemplate(payload.template_key);
        if (!template) {
          return res.status(400).json({ success: false, message: 'La plantilla seleccionada no existe.' });
        }
        const tenant = await Tenant.findByPk(req.user.tenant_id);
        if (template.premium && tenant.plan !== 'avanzado') {
          return res.status(403).json({ success: false, message: 'Las plantillas premium requieren el plan Avanzado.' });
        }
      }
      if (payload.slug) {
        const slugExists = await Store.findOne({ where: { slug: payload.slug, id: { [Op.ne]: store.id } } });
        if (slugExists) {
          return res.status(409).json({ success: false, message: 'La URL personalizada ya está en uso.' });
        }
      }
      await store.update(payload);

      res.status(200).json({ success: true, data: { store } });
    } catch (error) {
      next(error);
    }
  }

  static async deleteStore(req, res, next) {
    try {
      const { storeId } = req.params;
      const store = await Store.findOne({ where: { id: storeId, tenant_id: req.user.tenant_id } });

      if (!store) {
        return res.status(404).json({ success: false, message: 'Tienda no encontrada' });
      }

      await store.destroy();
      res.status(200).json({ success: true, message: 'Tienda eliminada correctamente' });
    } catch (error) {
      next(error);
    }
  }

  static async listStores(req, res, next) {
    try {
      const stores = await Store.findAll({ where: { tenant_id: req.user.tenant_id } });
      res.status(200).json({ success: true, data: { stores } });
    } catch (error) {
      next(error);
    }
  }

  static async listStoreTemplates(req, res, next) {
    try {
      const tenant = await Tenant.findByPk(req.user.tenant_id);
      const templates = PlanService.getStoreTemplates(tenant?.plan);
      res.status(200).json({ success: true, data: { templates, plan: tenant?.plan } });
    } catch (error) {
      next(error);
    }
  }

  static async createCategory(req, res, next) {
    try {
      const payload = normalizePayload(req.body);
      const category = await Category.create({ tenant_id: req.user.tenant_id, ...payload });
      res.status(201).json({ success: true, data: { category } });
    } catch (error) {
      next(error);
    }
  }

  static async listCategories(req, res, next) {
    try {
      const categories = await Category.findAll({ where: { tenant_id: req.user.tenant_id } });
      res.status(200).json({ success: true, data: { categories } });
    } catch (error) {
      next(error);
    }
  }

  static async updateCategory(req, res, next) {
    try {
      const { categoryId } = req.params;
      const category = await Category.findOne({ where: { id: categoryId, tenant_id: req.user.tenant_id } });

      if (!category) {
        return res.status(404).json({ success: false, message: 'Categoría no encontrada' });
      }

      const payload = normalizePayload(req.body);
      await category.update(payload);
      res.status(200).json({ success: true, data: { category } });
    } catch (error) {
      next(error);
    }
  }

  static async deleteCategory(req, res, next) {
    try {
      const { categoryId } = req.params;
      const category = await Category.findOne({ where: { id: categoryId, tenant_id: req.user.tenant_id } });

      if (!category) {
        return res.status(404).json({ success: false, message: 'Categoría no encontrada' });
      }

      await Product.update({ category_id: null }, { where: { category_id: category.id } });
      await category.destroy();

      res.status(200).json({ success: true, message: 'Categoría eliminada correctamente' });
    } catch (error) {
      next(error);
    }
  }

  static async createProduct(req, res, next) {
    try {
      const tenant = await Tenant.findByPk(req.user.tenant_id);
      const plan = PlanService.getPlanByName(tenant.plan);

      const productCount = await Product.count({ where: { tenant_id: tenant.id } });
      if (plan && productCount >= plan.limits.maxProducts) {
        return res.status(403).json({
          success: false,
          message: `Has alcanzado el límite de productos para el plan ${plan.title}. Actualiza tu plan para agregar más productos.`
        });
      }

      const payload = normalizePayload(req.body);
      const product = await Product.create({ tenant_id: req.user.tenant_id, ...payload });
      res.status(201).json({ success: true, data: { product } });
    } catch (error) {
      next(error);
    }
  }

  static async updateProduct(req, res, next) {
    try {
      const { productId } = req.params;
      const product = await Product.findOne({ where: { id: productId, tenant_id: req.user.tenant_id } });

      if (!product) {
        return res.status(404).json({ success: false, message: 'Producto no encontrado' });
      }

      const payload = normalizePayload(req.body);
      await product.update(payload);

      res.status(200).json({ success: true, data: { product } });
    } catch (error) {
      next(error);
    }
  }

  static async deleteProduct(req, res, next) {
    try {
      const { productId } = req.params;
      const product = await Product.findOne({ where: { id: productId, tenant_id: req.user.tenant_id } });

      if (!product) {
        return res.status(404).json({ success: false, message: 'Producto no encontrado' });
      }

      await product.destroy();
      res.status(200).json({ success: true, message: 'Producto eliminado correctamente' });
    } catch (error) {
      next(error);
    }
  }

  static async listProducts(req, res, next) {
    try {
      const products = await Product.findAll({
        where: { tenant_id: req.user.tenant_id },
        include: [{ model: Category, as: 'category' }]
      });
      res.status(200).json({ success: true, data: { products } });
    } catch (error) {
      next(error);
    }
  }

  static async updateProductStock(req, res, next) {
    try {
      const { productId } = req.params;
      const { stockQuantity } = req.body;
      const product = await Product.findOne({ where: { id: productId, tenant_id: req.user.tenant_id } });

      if (!product) {
        return res.status(404).json({ success: false, message: 'Producto no encontrado' });
      }

      await product.update({ stock_quantity: stockQuantity });
      res.status(200).json({ success: true, data: { product } });
    } catch (error) {
      next(error);
    }
  }

  static async createOrder(req, res, next) {
    try {
      const tenant = await Tenant.findByPk(req.user.tenant_id);
      const plan = PlanService.getPlanByName(tenant.plan);

      const periodStart = new Date();
      periodStart.setDate(periodStart.getDate() - 30);
      const orderCount = await Order.count({
        where: {
          tenant_id: tenant.id,
          created_at: { [Op.gte]: periodStart }
        }
      });

      if (plan && orderCount >= plan.limits.maxOrdersPerMonth) {
        return res.status(403).json({
          success: false,
          message: `Has alcanzado el límite de órdenes mensual para el plan ${plan.title}. Actualiza tu plan para procesar más órdenes.`
        });
      }

      const payload = normalizePayload(req.body);
      const order = await Order.create({ tenant_id: req.user.tenant_id, ...payload });

      res.status(201).json({ success: true, data: { order } });
    } catch (error) {
      next(error);
    }
  }

  static async updateOrder(req, res, next) {
    try {
      const { orderId } = req.params;
      const order = await Order.findOne({ where: { id: orderId, tenant_id: req.user.tenant_id } });

      if (!order) {
        return res.status(404).json({ success: false, message: 'Orden no encontrada' });
      }

      const payload = normalizePayload(req.body);
      await order.update(payload);

      res.status(200).json({ success: true, data: { order } });
    } catch (error) {
      next(error);
    }
  }

  static async deleteOrder(req, res, next) {
    try {
      const { orderId } = req.params;
      const order = await Order.findOne({ where: { id: orderId, tenant_id: req.user.tenant_id } });

      if (!order) {
        return res.status(404).json({ success: false, message: 'Orden no encontrada' });
      }

      await order.destroy();
      res.status(200).json({ success: true, message: 'Orden eliminada correctamente' });
    } catch (error) {
      next(error);
    }
  }

  static async listOrders(req, res, next) {
    try {
      const orders = await Order.findAll({ where: { tenant_id: req.user.tenant_id } });
      res.status(200).json({ success: true, data: { orders } });
    } catch (error) {
      next(error);
    }
  }

  static async assignMemberRole(req, res, next) {
    try {
      const { userId } = req.params;
      const { role } = req.body;
      const member = await User.findOne({ where: { id: userId, tenant_id: req.user.tenant_id } });

      if (!member) {
        return res.status(404).json({ success: false, message: 'Miembro no encontrado' });
      }

      await member.update({ role });
      res.status(200).json({ success: true, data: { member } });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TenantController;
