const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const { generalLimiter } = require('./middleware/rateLimiter');
const authRoutes = require('./routes/authRoutes');
const tenantRoutes = require('./routes/tenantRoutes');
const exchangeRoutes = require('./routes/exchangeRoutes');
const providerRoutes = require('./routes/providerRoutes');
const customerRoutes = require('./routes/customerRoutes');
const receivableRoutes = require('./routes/receivableRoutes');
const payableRoutes = require('./routes/payableRoutes');
const accountingRoutes = require('./routes/accountingRoutes');
const storefrontRoutes = require('./routes/storefrontRoutes');
const secretsManager = require('./config/secrets');
const logger = require('./utils/logger');

const app = express();

// ==================== MIDDLEWARE DE SEGURIDAD ====================
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000,http://localhost:3001,http://localhost:3003,http://localhost:3005,http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      callback(null, true);
      return;
    }

    callback(new Error('Origin not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['X-Token-Expiring', 'X-RateLimit-Limit', 'X-RateLimit-Remaining']
}));

// ==================== RATE LIMITING ====================
app.use('/api', generalLimiter);

// ==================== PARSING ====================
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser(secretsManager.getCookieSecret()));

// ==================== LOGGING ====================
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.set('trust proxy', 1);
app.disable('x-powered-by');

// ==================== DOCUMENTACIÓN SWAGGER ====================

const swaggerOptions = {
  customCss: `
    .swagger-ui .topbar { 
      background-color: #1a1a2e; 
      padding: 15px 0;
    }
    .swagger-ui .topbar .download-url-wrapper .select-label {
      color: #fff;
    }
    .swagger-ui .info .title {
      color: #1a1a2e;
      font-size: 36px;
      font-weight: bold;
    }
    .swagger-ui .scheme-container {
      background: #f8f9fa;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .swagger-ui .opblock-tag {
      font-size: 18px;
    }
    .swagger-ui .btn.authorize {
      background-color: #4CAF50;
      border-color: #4CAF50;
      color: white;
    }
    .swagger-ui .btn.authorize:hover {
      background-color: #45a049;
    }
  `,
  customSiteTitle: 'Secure Login API - Documentación',
  customfavIcon: 'https://cdn-icons-png.flaticon.com/512/1006/1006556.png',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    deepLinking: true,
    docExpansion: 'list',
    syntaxHighlight: {
      activate: true,
      theme: 'monokai'
    }
  }
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerOptions));

app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// ==================== RUTAS ====================

/**
 * @swagger
 * /:
 *   get:
 *     tags: [Health]
 *     summary: Página principal
 *     description: Retorna una página HTML con enlaces a la documentación
 *     responses:
 *       200:
 *         description: Página principal
 *         content:
 *           text/html:
 *             schema:
 *               type: string
 */
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Secure Login API</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          color: white;
        }
        .container {
          text-align: center;
          padding: 40px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          backdrop-filter: blur(10px);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
        }
        h1 { font-size: 3em; margin-bottom: 20px; }
        .status {
          display: inline-block;
          width: 12px;
          height: 12px;
          background: #4CAF50;
          border-radius: 50%;
          margin-right: 10px;
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(76, 175, 80, 0); }
          100% { box-shadow: 0 0 0 0 rgba(76, 175, 80, 0); }
        }
        .links {
          margin-top: 30px;
          display: flex;
          gap: 20px;
          justify-content: center;
          flex-wrap: wrap;
        }
        .btn {
          padding: 15px 30px;
          background: white;
          color: #667eea;
          text-decoration: none;
          border-radius: 10px;
          font-weight: bold;
          transition: transform 0.3s, box-shadow 0.3s;
        }
        .btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.3);
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🔐 Secure Login API</h1>
        <p><span class="status"></span> Servidor funcionando</p>
        <div class="links">
          <a href="/api-docs" class="btn">📚 Documentación Swagger</a>
          <a href="/health" class="btn">💚 Health Check</a>
          <a href="/api-docs.json" class="btn">📄 JSON Spec</a>
        </div>
        <p style="margin-top:20px;opacity:0.8;">v1.0.0 | ${process.env.NODE_ENV || 'development'}</p>
      </div>
    </body>
    </html>
  `);
});

/**
 * @swagger
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Health Check
 *     description: Verifica el estado del servidor y retorna información de uptime
 *     responses:
 *       200:
 *         description: Servidor funcionando correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: OK
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 uptime:
 *                   type: number
 *                   description: Tiempo de actividad en segundos
 *                 environment:
 *                   type: string
 *                   enum: [development, production, test]
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api', tenantRoutes);
app.use('/api', exchangeRoutes);
app.use('/api', providerRoutes);
app.use('/api', customerRoutes);
app.use('/api', receivableRoutes);
app.use('/api', payableRoutes);
app.use('/api', accountingRoutes);
app.use('/api', storefrontRoutes);

// ==================== MANEJO DE ERRORES ====================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada'
  });
});

app.use((err, req, res, next) => {
  logger.error('Error:', err);

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      success: false,
      errors: err.errors?.map(e => ({ field: e.path, message: e.message }))
    });
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Token inválido' });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expirado' });
  }

  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Error interno del servidor' : err.message
  });
});

module.exports = app;