// Cargar variables de entorno
require('dotenv').config();

const app = require('./src/app');
const { connectDB, closeDB } = require('./src/config/database');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 3000;

// ==================== MANEJO DE EXCEPCIONES ====================

// Excepciones no controladas
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  logger.error(err.name, err.message);
  logger.error(err.stack);
  
  // Salir con error
  process.exit(1);
});

// ==================== INICIAR SERVIDOR ====================

const startServer = async () => {
  try {
    // Conectar a la base de datos
    await connectDB();
    logger.info('✅ Base de datos conectada');

    // Iniciar servidor
    const server = app.listen(PORT, () => {
      logger.info(`🚀 Servidor corriendo en modo ${process.env.NODE_ENV || 'development'}`);
      logger.info(`📍 URL: http://localhost:${PORT}`);
      logger.info(`🏥 Health check: http://localhost:${PORT}/health`);
      logger.info(`📡 API: http://localhost:${PORT}/api`);
    });

    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        logger.error(`❌ El puerto ${PORT} ya está en uso. Cierra la instancia que lo está usando o cambia PORT en .env.`);
      } else {
        logger.error('❌ Error del servidor HTTP:', err);
      }
      process.exit(1);
    });

    // ==================== MANEJO DE CIERRE GRACEFUL ====================

    // Promesas rechazadas no controladas
    process.on('unhandledRejection', (err) => {
      logger.error('UNHANDLED REJECTION! 💥 Shutting down...');
      logger.error(err.name, err.message);
      logger.error(err.stack);
      
      // Cerrar servidor gracefully
      server.close(async () => {
        await closeDB();
        process.exit(1);
      });
    });

    // Señal SIGTERM (terminación normal)
    process.on('SIGTERM', async () => {
      logger.info('👋 SIGTERM RECEIVED. Shutting down gracefully');
      
      server.close(async () => {
        logger.info('💥 Process terminated!');
        await closeDB();
        process.exit(0);
      });
    });

    // Señal SIGINT (Ctrl+C)
    process.on('SIGINT', async () => {
      logger.info('👋 SIGINT RECEIVED. Shutting down gracefully');
      
      server.close(async () => {
        logger.info('💥 Process terminated!');
        await closeDB();
        process.exit(0);
      });
    });

  } catch (error) {
    logger.error('❌ Error al iniciar el servidor:', error);
    console.error('❌ Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

// Iniciar
startServer();