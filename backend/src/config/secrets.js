const crypto = require('crypto');
require('dotenv').config();

class SecretsManager {
  constructor() {
    this.environment = process.env.NODE_ENV || 'development';
    this.validateSecrets();
  }

  // Validar que todas las claves necesarias existan y sean seguras
  validateSecrets() {
    const requiredSecrets = {
      JWT_SECRET: 64,
      JWT_REFRESH_SECRET: 64,
      COOKIE_SECRET: 32,
      DB_PASSWORD: 5
    };

    const missing = [];
    const weak = [];

    Object.entries(requiredSecrets).forEach(([secret, minLength]) => {
      const value = process.env[secret];
      
      if (!value) {
        missing.push(secret);
      } else if (value.length < minLength) {
        weak.push(`${secret} (${value.length}/${minLength} caracteres)`);
      } else if (
        value.includes('your-') || 
        value.includes('change-in-production') ||
        value.includes('super-secret')
      ) {
        weak.push(`${secret} (parece ser un valor por defecto)`);
      }
    });

    if (missing.length > 0) {
      throw new Error(
        `❌ Faltan variables de entorno requeridas:\n${missing.join('\n')}\n` +
        'Ejecuta: node generate-keys.js para generar claves seguras'
      );
    }

    if (weak.length > 0) {
      console.warn('\n⚠️  ADVERTENCIA: Claves débiles detectadas:');
      weak.forEach(w => console.warn(`   - ${w}`));
      console.warn('Ejecuta: node generate-keys.js para generar claves seguras\n');
    }

    // Verificación adicional en producción
    if (this.environment === 'production') {
      this.validateProductionSecrets();
    }
  }

  // Validaciones específicas para producción
  validateProductionSecrets() {
    const warnings = [];

    if (process.env.JWT_EXPIRE === '15m') {
      warnings.push('JWT_EXPIRE tiene valor por defecto (15m)');
    }

    if (parseInt(process.env.BCRYPT_SALT_ROUNDS) < 12) {
      warnings.push('BCRYPT_SALT_ROUNDS debería ser al menos 12 en producción');
    }

    if (process.env.CORS_ORIGIN === '*') {
      warnings.push('CORS_ORIGIN no debería ser "*" en producción');
    }

    if (warnings.length > 0) {
      console.warn('\n⚠️  ADVERTENCIAS DE PRODUCCIÓN:');
      warnings.forEach(w => console.warn(`   - ${w}`));
    }
  }

  // Obtener clave JWT como Buffer
  getJwtSecret() {
    return Buffer.from(process.env.JWT_SECRET);
  }

  // Obtener clave de refresh como Buffer
  getJwtRefreshSecret() {
    return Buffer.from(process.env.JWT_REFRESH_SECRET);
  }

  // Obtener clave de cookies
  getCookieSecret() {
    return process.env.COOKIE_SECRET;
  }

  // Obtener configuración de rate limiting
  getRateLimitConfig() {
    return {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
      max: parseInt(process.env.RATE_LIMIT_MAX) || 100
    };
  }

  // Obtener configuración CORS
  getCorsConfig() {
    return {
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      credentials: true
    };
  }

  // Método estático para rotar claves (útil en actualizaciones)
  static rotateKeys() {
    const crypto = require('crypto');
    
    const newKeys = {
      JWT_SECRET: crypto.randomBytes(64).toString('hex'),
      JWT_REFRESH_SECRET: crypto.randomBytes(64).toString('hex'),
      COOKIE_SECRET: crypto.randomBytes(32).toString('hex'),
    };

    console.log('\n🔄 NUEVAS CLAVES GENERADAS PARA ROTACIÓN:');
    Object.entries(newKeys).forEach(([key, value]) => {
      console.log(`${key}=${value}`);
    });

    return newKeys;
  }
}

module.exports = new SecretsManager();