const { Sequelize } = require('sequelize');
const logger = require('../utils/logger');

// Configuración de Sequelize para PostgreSQL
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: (msg) => logger.debug(msg),
    pool: {
      max: parseInt(process.env.DB_POOL_MAX) || 10,
      min: parseInt(process.env.DB_POOL_MIN) || 0,
      acquire: parseInt(process.env.DB_POOL_ACQUIRE) || 30000,
      idle: parseInt(process.env.DB_POOL_IDLE) || 10000
    },
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true
    },
    dialectOptions: {
      ssl: process.env.NODE_ENV === 'production' ? {
        require: true,
        rejectUnauthorized: false
      } : false,
      // Configuración adicional de seguridad para PostgreSQL
      statement_timeout: 10000, // 10 segundos máximo por query
      query_timeout: 10000,
      idle_in_transaction_session_timeout: 30000
    }
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    logger.info('✅ PostgreSQL conectado exitosamente');
    
    // Sincronizar modelos en desarrollo sin alterar constraints existentes
    // Para evitar errores de alteración en esquemas ya creados, usamos sync() por defecto.
    // Activa el alter manualmente con DB_SYNC_ALTER=true si necesitas ajustar columnas.
    if (process.env.NODE_ENV === 'development') {
      if (process.env.DB_SYNC_ALTER === 'true') {
        await sequelize.sync({ alter: true });
        logger.info('✅ Modelos sincronizados con alter en la base de datos');
      } else {
        await sequelize.sync();
        logger.info('✅ Modelos sincronizados sin alter en la base de datos');
      }
    }
    
    // Manejar eventos de conexión
    sequelize.afterConnect((connection) => {
      logger.debug('Nueva conexión a PostgreSQL establecida');
    });
    
  } catch (error) {
    logger.error('❌ Error al conectar PostgreSQL:', error);
    throw error;
  }
};

// Manejar cierre graceful
const closeDB = async () => {
  try {
    await sequelize.close();
    logger.info('Conexión a PostgreSQL cerrada correctamente');
  } catch (error) {
    logger.error('Error al cerrar conexión PostgreSQL:', error);
  }
};

module.exports = { sequelize, connectDB, closeDB };