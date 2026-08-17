const models = require('../models');
const { requireTenantContext, getTenantScope } = require('../utils/tenantAccess');

const Receivable = models.Receivable;
const { Op } = require('sequelize');

exports.create = async (req, res, next) => {
  try {
    if (!requireTenantContext(req, res)) return;

    const payload = {
      ...req.body,
      tenant_id: req.user.tenant_id,
      balance_due: req.body.total_amount || req.body.balance_due || 0,
      paid_amount: req.body.paid_amount || 0,
      status: req.body.status || 'pending'
    };

    const receivable = await Receivable.create(payload);
    res.status(201).json({ success: true, data: receivable });
  } catch (error) {
    next(error);
  }
};

exports.list = async (req, res, next) => {
  try {
    if (!req.user?.tenant_id) {
      return res.json({ success: true, data: [], meta: { total: 0, page: 1, limit: 20, pages: 0 } });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 200);
    const offset = (page - 1) * limit;
    const q = req.query.q ? String(req.query.q).trim() : null;

    const where = { tenant_id: req.user.tenant_id, is_active: true };
    if (q) {
      where[Op.or] = [{ document_number: { [Op.iLike]: `%${q}%` } }, { control_number: { [Op.iLike]: `%${q}%` } }];
    }

    const { rows, count } = await Receivable.findAndCountAll({ where, limit, offset, order: [['created_at', 'DESC']] });
    res.json({ success: true, data: rows, meta: { total: count, page, limit, pages: Math.ceil(count / limit) } });
  } catch (error) {
    next(error);
  }
};

exports.get = async (req, res, next) => {
  try {
    if (!requireTenantContext(req, res)) return;
    const receivable = await Receivable.findOne({ where: { id: req.params.id, tenant_id: req.user.tenant_id } });
    if (!receivable) return res.status(404).json({ success: false, message: 'Cuenta por cobrar no encontrada' });
    res.json({ success: true, data: receivable });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    if (!requireTenantContext(req, res)) return;
    const receivable = await Receivable.findOne({ where: { id: req.params.id, tenant_id: req.user.tenant_id } });
    if (!receivable) return res.status(404).json({ success: false, message: 'Cuenta por cobrar no encontrada' });
    await receivable.update(req.body);
    res.json({ success: true, data: receivable });
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    if (!requireTenantContext(req, res)) return;
    const receivable = await Receivable.findOne({ where: { id: req.params.id, tenant_id: req.user.tenant_id } });
    if (!receivable) return res.status(404).json({ success: false, message: 'Cuenta por cobrar no encontrada' });
    // Instead of deleting, mark the document as cancelled to preserve audit trail
    await receivable.update({ status: 'cancelled' });
    res.json({ success: true, message: 'Cuenta por cobrar anulada correctamente', data: receivable });
  } catch (error) {
    next(error);
  }
};
