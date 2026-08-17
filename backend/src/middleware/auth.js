const TokenManager = require('../utils/tokenManager');
const { User } = require('../models');
const logger = require('../utils/logger');

// Middleware de autenticación
const auth = async (req, res, next) => {
  try {
    let tokenFromHeader;
    let tokenFromCookie;

    // 1. Obtener token de diferentes fuentes
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      tokenFromHeader = req.headers.authorization.split(' ')[1];
    }

    if (req.cookies && req.cookies.accessToken) {
      tokenFromCookie = req.cookies.accessToken;
    }

    if (!tokenFromHeader && !tokenFromCookie) {
      return res.status(401).json({
        success: false,
        message: 'No autorizado. Token no proporcionado'
      });
    }

    // 2. Verificar token
    let decoded = null;

    if (tokenFromHeader) {
      decoded = TokenManager.verifyAccessToken(tokenFromHeader);
      if (!decoded && tokenFromCookie) {
        decoded = TokenManager.verifyAccessToken(tokenFromCookie);
      }
    } else if (tokenFromCookie) {
      decoded = TokenManager.verifyAccessToken(tokenFromCookie);
    }

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'No autorizado. Token inválido o expirado'
      });
    }

    // 3. Verificar tipo de token
    if (decoded.type !== 'access') {
      return res.status(401).json({
        success: false,
        message: 'Tipo de token no válido'
      });
    }

    // 4. Buscar usuario
    const user = await User.scope('withPassword').findByPk(decoded.id);
    
    const authenticatedToken = tokenFromHeader || tokenFromCookie;

    if (!user) {
      logger.security('Intento de acceso con token de usuario inexistente', {
        userId: decoded.id,
        token: authenticatedToken ? authenticatedToken.substring(0, 10) + '...' : null
      });
      
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    // 5. Verificar si el usuario está activo
    if (!user.is_active) {
      logger.security('Intento de acceso a cuenta desactivada', {
        userId: user.id,
        email: user.email
      });
      
      return res.status(401).json({
        success: false,
        message: 'Cuenta desactivada. Contacte al administrador'
      });
    }

    // 6. Verificar si la cuenta está bloqueada
    const lockStatus = user.isLocked();
    if (lockStatus.locked) {
      return res.status(423).json({
        success: false,
        message: `Cuenta bloqueada. Intente nuevamente en ${lockStatus.minutesLeft} minutos`
      });
    }

    // 7. Verificar si la contraseña cambió después de emitir el token
    if (user.changedPasswordAfter(decoded.iat)) {
      logger.security('Token usado después de cambio de contraseña', {
        userId: user.id,
        email: user.email
      });
      
      return res.status(401).json({
        success: false,
        message: 'Contraseña modificada recientemente. Inicie sesión nuevamente'
      });
    }

    // 8. Verificar versión del token
    if (decoded.version && user.token_version && decoded.version !== user.token_version) {
      return res.status(401).json({
        success: false,
        message: 'Token invalidado. Inicie sesión nuevamente'
      });
    }

    // 9. Agregar usuario al request (sin información sensible)
    req.user = user;
    req.accessToken = authenticatedToken;
    
    // 10. Registrar acceso exitoso
    logger.debug('Autenticación exitosa', {
      userId: user.id,
      email: user.email,
      method: req.method,
      path: req.path
    });

    next();
    
  } catch (error) {
    logger.error('Error en middleware de autenticación:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Error interno de autenticación'
    });
  }
};

// Middleware de autorización por roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'No autenticado'
      });
    }

    if (!roles.includes(req.user.role)) {
      logger.security('Intento de acceso no autorizado', {
        userId: req.user.id,
        email: req.user.email,
        userRole: req.user.role,
        requiredRoles: roles,
        method: req.method,
        path: req.path
      });
      
      return res.status(403).json({
        success: false,
        message: 'No tiene permisos para realizar esta acción'
      });
    }

    next();
  };
};

// Middleware para verificar si el token está próximo a expirar
const checkTokenExpiration = async (req, res, next) => {
  try {
    if (req.accessToken && TokenManager.isTokenExpiringSoon(req.accessToken, 5)) {
      // Agregar header para que el cliente sepa que debe refrescar
      res.setHeader('X-Token-Expiring', 'true');
      res.setHeader('X-Token-Expires-In', TokenManager.getTokenRemainingTime(req.accessToken));
    }
    next();
  } catch (error) {
    next();
  }
};

// Middleware opcional de autenticación (no requiere token pero lo usa si existe)
const optionalAuth = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (token) {
      const decoded = TokenManager.verifyAccessToken(token);
      if (decoded) {
        const user = await User.findByPk(decoded.id);
        if (user && user.is_active) {
          req.user = user;
          req.accessToken = token;
        }
      }
    }

    next();
  } catch (error) {
    // Continuar sin autenticación
    next();
  }
};

module.exports = { 
  auth, 
  authorize, 
  checkTokenExpiration, 
  optionalAuth 
};