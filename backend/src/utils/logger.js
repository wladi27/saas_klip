const winston = require('winston');
const path = require('path');
const fs = require('fs');

// Crear directorio de logs si no existe
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Formato personalizado para logs
const customFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss.SSS'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    let log = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    
    // Agregar metadata si existe
    if (Object.keys(meta).length > 0 && meta.service) {
      log += ` | ${JSON.stringify(meta)}`;
    }
    
    // Agregar stack trace en desarrollo
    if (stack && process.env.NODE_ENV === 'development') {
      log += `\n${stack}`;
    }
    
    return log;
  })
);

// Crear logger
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: customFormat,
  defaultMeta: { service: 'login-api' },
  transports: [
    // Archivo de errores
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      tailable: true
    }),
    // Archivo combinado
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      maxsize: 5242880,
      maxFiles: 10,
      tailable: true
    }),
    // Archivo de seguridad (login, registro, etc.)
    new winston.transports.File({
      filename: path.join(logsDir, 'security.log'),
      level: 'info',
      maxsize: 5242880,
      maxFiles: 5
    })
  ]
});

// Transporte de consola para desarrollo
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple(),
      winston.format.printf(({ timestamp, level, message }) => {
        return `${level}: ${message}`;
      })
    )
  }));
}

// Logger específico para eventos de seguridad
logger.security = (message, meta = {}) => {
  logger.info(message, { 
    ...meta, 
    category: 'security',
    timestamp: new Date().toISOString()
  });
};

// Logger específico para auditoría
logger.audit = (action, user, meta = {}) => {
  logger.info(`${action}`, {
    ...meta,
    category: 'audit',
    userId: user?.id,
    userEmail: user?.email,
    action,
    timestamp: new Date().toISOString()
  });
};

// Capturar excepciones no controladas
logger.exceptions.handle(
  new winston.transports.File({ 
    filename: path.join(logsDir, 'exceptions.log'),
    maxsize: 5242880,
    maxFiles: 3
  })
);

// Capturar rechazos de promesas
logger.rejections.handle(
  new winston.transports.File({ 
    filename: path.join(logsDir, 'rejections.log'),
    maxsize: 5242880,
    maxFiles: 3
  })
);

module.exports = logger;