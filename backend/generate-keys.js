const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

class KeyGenerator {
  // Generar clave segura aleatoria en hexadecimal
  static generateSecureKey(length = 64) {
    return crypto.randomBytes(length).toString('hex');
  }

  // Generar clave base64 (más compacta, útil para cookies)
  static generateBase64Key(length = 48) {
    return crypto.randomBytes(length).toString('base64')
      .replace(/[+/=]/g, '') // Remover caracteres problemáticos
      .substring(0, length);
  }

  // Generar todas las claves necesarias
  static generateAllKeys() {
    const timestamp = new Date().toISOString();
    const envPath = path.join(__dirname, '.env');
    const existingEnv = fs.existsSync(envPath)
      ? require('dotenv').parse(fs.readFileSync(envPath))
      : {};

    const defaultKeys = {
      // Configuración del servidor
      PORT: 3000,
      NODE_ENV: 'development',
      
      // Base de datos
      DB_HOST: 'localhost',
      DB_PORT: 5432,
      DB_NAME: 'secure_login_db',
      DB_USER: 'postgres',
      DB_PASSWORD: this.generateSecureKey(16),
      
      // JWT
      JWT_SECRET: this.generateSecureKey(64),
      JWT_REFRESH_SECRET: this.generateSecureKey(64),
      JWT_EXPIRE: '15m',
      JWT_REFRESH_EXPIRE: '7d',
      
      // Seguridad
      BCRYPT_SALT_ROUNDS: 12,
      COOKIE_SECRET: this.generateBase64Key(32),
      
      // CORS
      CORS_ORIGIN: 'http://localhost:5173',
      
      // Rate Limiting
      RATE_LIMIT_WINDOW_MS: 900000,
      RATE_LIMIT_MAX: 100,
    };

    const keys = {
      ...defaultKeys,
      ...existingEnv,
    };

    // Mostrar en consola con formato
    console.log('\n' + '='.repeat(70));
    console.log('🔑  CLAVES SEGURAS GENERADAS');
    console.log('='.repeat(70));
    console.log(`📅  Fecha de generación: ${timestamp}`);
    console.log('⚠️   GUARDAR ESTAS CLAVES EN UN LUGAR SEGURO');
    console.log('⚠️   NO COMPARTIR NI SUBIR AL REPOSITORIO');
    console.log('='.repeat(70) + '\n');
    
    Object.entries(keys).forEach(([key, value]) => {
      console.log(`${key}=${value}`);
    });
    
    console.log('\n' + '='.repeat(70));

    // Guardar en archivo .env
    const envContent = `# Generado el: ${timestamp}
# ⚠️  NO SUBIR ESTE ARCHIVO AL REPOSITORIO

${Object.entries(keys).map(([key, value]) => `${key}=${value}`).join('\n')}
`;

    const envPath = path.join(__dirname, '.env');
    fs.writeFileSync(envPath, envContent);
    
    console.log(`\n✅  Claves guardadas en: ${envPath}`);
    console.log('✅  El archivo .env está en .gitignore por seguridad');
    
    // Instrucciones adicionales
    console.log('\n📋  INSTRUCCIONES DE SEGURIDAD:');
    console.log('1. 🔒  No compartir estas claves con nadie');
    console.log('2. 🔄  Usar diferentes claves para cada entorno (dev/staging/prod)');
    console.log('3. 🔐  Rotar las claves periódicamente (cada 3-6 meses)');
    console.log('4. 🏗️   En producción, usar un gestor de secretos:');
    console.log('   - AWS Secrets Manager');
    console.log('   - HashiCorp Vault');
    console.log('   - Azure Key Vault');
    console.log('   - Google Secret Manager');
    console.log('5. 📝  Mantener un backup seguro de las claves de producción');
    console.log('6. 🔍  Monitorear el uso de las claves en busca de anomalías\n');
    
    return keys;
  }

  // Verificar fortaleza de claves existentes
  static validateExistingKeys() {
    require('dotenv').config();
    
    console.log('\n🔍  VERIFICACIÓN DE CLAVES EXISTENTES\n');
    
    const checks = [
      { 
        name: 'JWT_SECRET', 
        minLength: 64, 
        message: 'Debe tener al menos 64 caracteres' 
      },
      { 
        name: 'JWT_REFRESH_SECRET', 
        minLength: 64, 
        message: 'Debe tener al menos 64 caracteres' 
      },
      { 
        name: 'COOKIE_SECRET', 
        minLength: 32, 
        message: 'Debe tener al menos 32 caracteres' 
      },
      { 
        name: 'DB_PASSWORD', 
        minLength: 8, 
        message: 'Debe tener al menos 8 caracteres' 
      }
    ];

    let allValid = true;

    checks.forEach(({ name, minLength, message }) => {
      const value = process.env[name];
      
      if (!value) {
        console.log(`❌  ${name}: NO ENCONTRADA`);
        allValid = false;
      } else if (value.length < minLength) {
        console.log(`⚠️   ${name}: ${value.length} caracteres - ${message}`);
        console.log(`   Valor actual: ${value.substring(0, 10)}...`);
        allValid = false;
      } else if (value.includes('your-') || value.includes('change-in-production')) {
        console.log(`⚠️   ${name}: PARECE SER UN VALOR POR DEFECTO - CAMBIAR`);
        allValid = false;
      } else {
        console.log(`✅  ${name}: ${value.length} caracteres - Parece segura`);
        console.log(`   Valor: ${value.substring(0, 10)}...${value.substring(value.length - 10)}`);
      }
    });

    if (allValid) {
      console.log('\n✅  Todas las claves parecen seguras');
    } else {
      console.log('\n❌  Algunas claves necesitan ser actualizadas');
      console.log('Ejecuta: node generate-keys.js para generar nuevas claves');
    }
    
    console.log('');
  }
}

// Manejo de argumentos de línea de comandos
const command = process.argv[2];

if (command === 'validate') {
  KeyGenerator.validateExistingKeys();
} else if (command === 'help' || command === '--help') {
  console.log('\n🔐  Generador de Claves Seguras\n');
  console.log('Uso:');
  console.log('  node generate-keys.js           # Generar nuevas claves');
  console.log('  node generate-keys.js validate  # Verificar claves existentes');
  console.log('  node generate-keys.js help      # Mostrar esta ayuda\n');
} else {
  KeyGenerator.generateAllKeys();
}