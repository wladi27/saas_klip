const { body, param, validationResult } = require('express-validator');
const PlanService = require('../utils/planService');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Error de validación',
      errors: errors.array().map((err) => ({ field: err.path, message: err.msg }))
    });
  }
  next();
};

const validateStore = [
  body('name').trim().notEmpty().withMessage('El nombre de la tienda es requerido').isLength({ max: 150 }),
  body('slug').trim().notEmpty().withMessage('El slug es requerido').matches(/^[a-z0-9-]+$/).withMessage('El slug solo puede contener letras minúsculas, números y guiones'),
  body('templateKey').optional().trim().isIn(['minimal', 'boutique', 'studio', 'commerce']).withMessage('La plantilla seleccionada no es válida'),
  handleValidationErrors
];

const validateTenant = [
  body('name').trim().notEmpty().withMessage('El nombre del negocio es requerido').isLength({ max: 150 }),
  body('slug').trim().notEmpty().withMessage('El slug es requerido').matches(/^[a-z0-9-]+$/).withMessage('El slug solo puede contener letras minúsculas, números y guiones'),
  body('plan')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('El plan no puede estar vacío cuando se proporciona')
    .bail()
    .custom((value) => {
      if (!PlanService.getPlanByName(value)) {
        throw new Error('Plan no válido');
      }
      return true;
    }),
  handleValidationErrors
];

const validateProduct = [
  body('name').trim().notEmpty().withMessage('El nombre del producto es requerido'),
  body('slug').trim().notEmpty().withMessage('El slug es requerido').matches(/^[a-z0-9-]+$/).withMessage('El slug solo puede contener letras minúsculas, números y guiones'),
  body('price').optional().isDecimal().withMessage('El precio debe ser numérico'),
  body('stockQuantity').optional().isInt({ min: 0 }).withMessage('El stock debe ser un número entero positivo'),
  body('status').optional().isIn(['draft', 'active', 'inactive']).withMessage('El estado del producto es inválido'),
  body('currency').optional().isIn(['USD', 'VES']).withMessage('La moneda debe ser USD o VES'),
  body('barcode').optional().trim().isLength({ max: 100 }).withMessage('El código de barras es inválido'),
  body('metadata').optional().isObject().withMessage('Los metadatos deben ser un objeto'),
  body('metadata.variants').optional().isArray().withMessage('Las variantes deben ser un arreglo de texto'),
  body('storeId').trim().notEmpty().withMessage('La tienda es requerida').isUUID().withMessage('El identificador de tienda es inválido'),
  body('categoryId').optional().isUUID().withMessage('El identificador de categoría es inválido'),
  handleValidationErrors
];

const validateProductUpdate = [
  body('name').optional().trim().notEmpty().withMessage('El nombre del producto es requerido'),
  body('slug').optional().trim().notEmpty().withMessage('El slug es requerido').matches(/^[a-z0-9-]+$/).withMessage('El slug solo puede contener letras minúsculas, números y guiones'),
  body('price').optional().isDecimal().withMessage('El precio debe ser numérico'),
  body('stockQuantity').optional().isInt({ min: 0 }).withMessage('El stock debe ser un número entero positivo'),
  body('status').optional().isIn(['draft', 'active', 'inactive']).withMessage('El estado del producto es inválido'),
  body('currency').optional().isIn(['USD', 'VES']).withMessage('La moneda debe ser USD o VES'),
  body('barcode').optional().trim().isLength({ max: 100 }).withMessage('El código de barras es inválido'),
  body('metadata').optional().isObject().withMessage('Los metadatos deben ser un objeto'),
  body('metadata.variants').optional().isArray().withMessage('Las variantes deben ser un arreglo de texto'),
  body('storeId').optional().isUUID().withMessage('El identificador de tienda es inválido'),
  body('categoryId').optional().isUUID().withMessage('El identificador de categoría es inválido'),
  handleValidationErrors
];

const validateCategory = [
  body('name').trim().notEmpty().withMessage('El nombre de la categoría es requerido'),
  body('slug').trim().notEmpty().withMessage('El slug es requerido').matches(/^[a-z0-9-]+$/).withMessage('El slug solo puede contener letras minúsculas, números y guiones'),
  body('isActive').optional().isBoolean().withMessage('El estado activo debe ser booleano'),
  handleValidationErrors
];

const validateCategoryUpdate = [
  body('name').optional().trim().notEmpty().withMessage('El nombre de la categoría es requerido'),
  body('slug').optional().trim().notEmpty().withMessage('El slug es requerido').matches(/^[a-z0-9-]+$/).withMessage('El slug solo puede contener letras minúsculas, números y guiones'),
  body('isActive').optional().isBoolean().withMessage('El estado activo debe ser booleano'),
  handleValidationErrors
];

const validateStoreUpdate = [
  body('name').optional().trim().notEmpty().withMessage('El nombre de la tienda es requerido').isLength({ max: 150 }),
  body('slug').optional().trim().notEmpty().withMessage('El slug es requerido').matches(/^[a-z0-9-]+$/).withMessage('El slug solo puede contener letras minúsculas, números y guiones'),
  body('templateKey').optional().trim().isIn(['minimal', 'boutique', 'studio', 'commerce']).withMessage('La plantilla seleccionada no es válida'),
  body('is_active').optional().isBoolean().withMessage('El estado de la tienda debe ser booleano'),
  handleValidationErrors
];

const validateOrder = [
  body('customerName').trim().notEmpty().withMessage('El nombre del cliente es requerido'),
  body('storeId').trim().notEmpty().withMessage('La tienda es requerida').isUUID().withMessage('El identificador de tienda es inválido'),
  body('totalAmount')
    .optional()
    .isDecimal()
    .withMessage('El total debe ser numérico')
    .bail()
    .custom((value, { req }) => {
      if (value == null && req.body.total == null) {
        throw new Error('El total es requerido');
      }
      return true;
    }),
  body('total')
    .optional()
    .isDecimal()
    .withMessage('El total debe ser numérico'),
  body('currency').optional().trim().isLength({ min: 3, max: 3 }).withMessage('La moneda debe tener 3 letras'),
  handleValidationErrors
];

const validateOrderUpdate = [
  body('customerName').optional().trim().notEmpty().withMessage('El nombre del cliente no puede estar vacío'),
  body('storeId').optional().isUUID().withMessage('El identificador de tienda es inválido'),
  body('totalAmount').optional().isDecimal().withMessage('El total debe ser numérico'),
  body('total').optional().isDecimal().withMessage('El total debe ser numérico'),
  body('status').optional().isIn(['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled']).withMessage('Estado de orden inválido'),
  body('paymentStatus').optional().isIn(['pending', 'paid', 'refunded', 'failed']).withMessage('Estatus de pago inválido'),
  body('currency').optional().trim().isLength({ min: 3, max: 3 }).withMessage('La moneda debe tener 3 letras'),
  handleValidationErrors
];

const validateOptionalPlanName = [
  body('plan')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('El plan no puede estar vacío cuando se proporciona')
    .bail()
    .custom((value) => {
      if (!PlanService.getPlanByName(value)) {
        throw new Error('Plan no válido');
      }
      return true;
    }),
  handleValidationErrors
];

const validateMemberRole = [
  param('userId').isUUID().withMessage('El identificador del usuario es inválido'),
  body('role').isIn(['owner', 'admin', 'manager', 'cashier', 'user']).withMessage('Rol no válido'),
  handleValidationErrors
];

const validateStockUpdate = [
  body('stockQuantity').isInt({ min: 0 }).withMessage('El stock debe ser un número entero positivo'),
  handleValidationErrors
];

const validatePlanName = [
  body('plan')
    .trim()
    .notEmpty()
    .withMessage('El plan es requerido')
    .custom((value) => {
      if (!PlanService.getPlanByName(value)) {
        throw new Error('Plan no válido');
      }
      return true;
    }),
  handleValidationErrors
];

const validateContact = [
  body('name').trim().notEmpty().withMessage('El nombre es requerido').isLength({ max: 150 }),
  body('email').optional().isEmail().withMessage('Email inválido'),
  body('phone').optional().trim().isLength({ max: 50 }).withMessage('Teléfono demasiado largo'),
  body('rif').optional().trim().isLength({ max: 100 }).withMessage('RIF demasiado largo'),
  body('id_number').optional().trim().isLength({ max: 100 }).withMessage('Documento demasiado largo'),
  body('address').optional().trim().isLength({ max: 500 }).withMessage('Dirección demasiado larga'),
  handleValidationErrors
];

const validateContactUpdate = [
  body('name').optional().trim().notEmpty().withMessage('El nombre no puede estar vacío').isLength({ max: 150 }),
  body('email').optional().isEmail().withMessage('Email inválido'),
  body('phone').optional().trim().isLength({ max: 50 }).withMessage('Teléfono demasiado largo'),
  body('rif').optional().trim().isLength({ max: 100 }).withMessage('RIF demasiado largo'),
  body('id_number').optional().trim().isLength({ max: 100 }).withMessage('Documento demasiado largo'),
  body('address').optional().trim().isLength({ max: 500 }).withMessage('Dirección demasiado larga'),
  handleValidationErrors
];

module.exports = {
  validateTenant,
  validateStore,
  validateStoreUpdate,
  validateProduct,
  validateProductUpdate,
  validateCategory,
  validateCategoryUpdate,
  validateOrder,
  validateOrderUpdate,
  validateMemberRole,
  validateStockUpdate,
  validatePlanName
};
module.exports.validateContact = validateContact;
module.exports.validateContactUpdate = validateContactUpdate;
