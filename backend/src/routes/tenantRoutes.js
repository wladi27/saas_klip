const express = require('express');
const router = express.Router();
const TenantController = require('../controllers/tenantController');
const { auth, authorize } = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');
const {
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
} = require('../middleware/tenantValidator');

router.get('/plans', apiLimiter, TenantController.listPlans);
router.put('/tenants/plan', auth, authorize('owner', 'admin'), validatePlanName, TenantController.updateTenantPlan);
router.post('/tenants', auth, authorize('owner', 'admin'), validateTenant, TenantController.createTenant);
router.get('/tenants/me', auth, TenantController.getMyTenant);
router.post('/stores', auth, authorize('owner', 'admin', 'manager'), validateStore, TenantController.createStore);
router.get('/stores', auth, TenantController.listStores);
router.get('/stores/templates', auth, TenantController.listStoreTemplates);
router.put('/stores/:storeId', auth, authorize('owner', 'admin', 'manager'), validateStoreUpdate, TenantController.updateStore);
router.delete('/stores/:storeId', auth, authorize('owner', 'admin'), TenantController.deleteStore);
router.get('/categories', auth, TenantController.listCategories);
router.post('/categories', auth, authorize('owner', 'admin', 'manager'), validateCategory, TenantController.createCategory);
router.put('/categories/:categoryId', auth, authorize('owner', 'admin', 'manager'), validateCategoryUpdate, TenantController.updateCategory);
router.delete('/categories/:categoryId', auth, authorize('owner', 'admin'), TenantController.deleteCategory);
router.post('/products', auth, authorize('owner', 'admin', 'manager'), validateProduct, TenantController.createProduct);
router.get('/products', auth, TenantController.listProducts);
router.put('/products/:productId', auth, authorize('owner', 'admin', 'manager'), validateProductUpdate, TenantController.updateProduct);
router.patch('/products/:productId/stock', auth, authorize('owner', 'admin', 'manager'), validateStockUpdate, TenantController.updateProductStock);
router.delete('/products/:productId', auth, authorize('owner', 'admin'), TenantController.deleteProduct);
router.post('/orders', auth, authorize('owner', 'admin', 'manager', 'cashier'), validateOrder, TenantController.createOrder);
router.get('/orders', auth, TenantController.listOrders);
router.put('/orders/:orderId', auth, authorize('owner', 'admin', 'manager', 'cashier'), validateOrderUpdate, TenantController.updateOrder);
router.delete('/orders/:orderId', auth, authorize('owner', 'admin'), TenantController.deleteOrder);
router.patch('/members/:userId/role', auth, authorize('owner', 'admin'), validateMemberRole, TenantController.assignMemberRole);

module.exports = router;
