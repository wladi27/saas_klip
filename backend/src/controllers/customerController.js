const models = require('../models');
const { requireTenantContext, getTenantScope } = require('../utils/tenantAccess');

const Customer = models.Customer;
const { Op } = require('sequelize');

exports.create = async (req, res, next) => {
  try {
    if (!requireTenantContext(req, res)) return;

    const payload = req.body;
    payload.tenant_id = req.user.tenant_id;
    const customer = await Customer.create(payload);
    res.status(201).json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

exports.list = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 200);
    const q = req.query.q ? String(req.query.q).trim() : null;

    if (!req.user?.tenant_id) {
      return res.json({
        success: true,
        data: [],
        meta: { total: 0, page, limit, pages: 0 }
      });
    }

    const where = { is_active: true, ...getTenantScope(req) };

    if (q) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${q}%` } },
        { email: { [Op.iLike]: `%${q}%` } },
        { phone: { [Op.iLike]: `%${q}%` } },
        { rif: { [Op.iLike]: `%${q}%` } },
        { id_number: { [Op.iLike]: `%${q}%` } },
        { address: { [Op.iLike]: `%${q}%` } }
      ];
    }

    const offset = (page - 1) * limit;
    const { rows, count } = await Customer.findAndCountAll({ where, limit, offset, order: [['created_at', 'DESC']] });

    res.json({ success: true, data: rows, meta: { total: count, page, limit, pages: Math.ceil(count / limit) } });
  } catch (err) {
    next(err);
  }
};

exports.get = async (req, res, next) => {
  try {
    if (!requireTenantContext(req, res)) return;

    const { id } = req.params;
    const customer = await Customer.findByPk(id);
    if (!customer) return res.status(404).json({ success: false, message: 'Cliente no encontrado' });
    if (customer.tenant_id !== req.user.tenant_id) {
      return res.status(403).json({ success: false, message: 'No autorizado para ver este cliente' });
    }
    res.json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    if (!requireTenantContext(req, res)) return;

    const { id } = req.params;
    const customer = await Customer.findByPk(id);
    if (!customer) return res.status(404).json({ success: false, message: 'Cliente no encontrado' });
    if (customer.tenant_id !== req.user.tenant_id) {
      return res.status(403).json({ success: false, message: 'No autorizado para modificar este cliente' });
    }
    await customer.update(req.body);
    res.json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    if (!requireTenantContext(req, res)) return;

    const { id } = req.params;
    const customer = await Customer.findByPk(id);
    if (!customer) return res.status(404).json({ success: false, message: 'Cliente no encontrado' });
    if (customer.tenant_id !== req.user.tenant_id) {
      return res.status(403).json({ success: false, message: 'No autorizado para eliminar este cliente' });
    }
    await customer.update({ is_active: false });
    res.json({ success: true, message: 'Cliente eliminado' });
  } catch (err) {
    next(err);
  }
};
