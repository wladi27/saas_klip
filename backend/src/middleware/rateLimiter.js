const rateLimit = require('express-rate-limit');

// Rate limiter general para todas las rutas
const generalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutos
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100, // máximo de solicitudes por ventana
  message: {
    success: false,
    message: 'Demasiadas solicitudes desde esta IP, intente nuevamente en 15 minutos'
  },
  standardHeaders: true, // Retornar info de rate limit en headers `RateLimit-*`
  legacyHeaders: false, // Deshabilitar headers `X-RateLimit-*`
  skipSuccessfulRequests: false,
  handler: (req, res, next, options) => {
    res.status(429).json(options.message);
  }
});

// Rate limiter específico para login (más restrictivo)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // 5 intentos por ventana
  message: {
    success: false,
    message: 'Demasiados intentos de inicio de sesión. Intente nuevamente en 15 minutos'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // No contar logins exitosos
  keyGenerator: (req) => {
    // Usar email + IP para identificar intentos
    const email = req.body.email || 'unknown';
    const ip = req.ip || req.connection.remoteAddress;
    return `${email}_${ip}`;
  },
  handler: (req, res, next, options) => {
    res.status(429).json(options.message);
  }
});

// Rate limiter para registro
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 3, // 3 registros por hora desde la misma IP
  message: {
    success: false,
    message: 'Demasiados registros desde esta IP. Intente nuevamente en 1 hora'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Rate limiter para refresh token
const refreshTokenLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutos
  max: 10, // 10 refrescos por ventana
  message: {
    success: false,
    message: 'Demasiadas solicitudes de refresh token. Intente nuevamente en 5 minutos'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Rate limiter para rutas protegidas (más permisivo)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300, // 300 solicitudes por 15 minutos para usuarios autenticados
  message: {
    success: false,
    message: 'Límite de solicitudes alcanzado'
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Usar ID de usuario si está autenticado, sino IP
    return req.user?.id || req.ip;
  }
});

module.exports = {
  generalLimiter,
  loginLimiter,
  registerLimiter,
  refreshTokenLimiter,
  apiLimiter
};