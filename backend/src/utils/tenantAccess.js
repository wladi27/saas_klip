const requireTenantContext = (req, res, message = 'Debe pertenecer a un negocio para realizar esta acción') => {
  if (!req?.user?.tenant_id) {
    res.status(403).json({
      success: false,
      message
    });
    return false;
  }

  return true;
};

const getTenantScope = (req) => ({
  tenant_id: req?.user?.tenant_id
});

module.exports = {
  requireTenantContext,
  getTenantScope
};
