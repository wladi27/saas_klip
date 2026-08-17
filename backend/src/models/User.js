const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: {
      msg: 'Este email ya está registrado'
    },
    validate: {
      isEmail: {
        msg: 'Email inválido'
      },
      notEmpty: {
        msg: 'El email es requerido'
      },
      len: {
        args: [5, 255],
        msg: 'El email debe tener entre 5 y 255 caracteres'
      }
    }
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'La contraseña es requerida'
      },
      len: {
        args: [8, 255],
        msg: 'La contraseña debe tener al menos 8 caracteres'
      }
    }
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'El nombre es requerido'
      },
      len: {
        args: [2, 100],
        msg: 'El nombre debe tener entre 2 y 100 caracteres'
      }
    }
  },
  role: {
    type: DataTypes.ENUM('owner', 'admin', 'manager', 'cashier', 'user'),
    defaultValue: 'user',
    validate: {
      isIn: {
        args: [['owner', 'admin', 'manager', 'cashier', 'user']],
        msg: 'Rol no válido'
      }
    }
  },
  tenant_id: {
    type: DataTypes.UUID,
    allowNull: true
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  email_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  last_login: {
    type: DataTypes.DATE
  },
  login_attempts: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 20
    }
  },
  lock_until: {
    type: DataTypes.DATE
  },
  refresh_token: {
    type: DataTypes.TEXT
  },
  refresh_token_expires: {
    type: DataTypes.DATE
  },
  password_changed_at: {
    type: DataTypes.DATE
  },
  password_reset_token: {
    type: DataTypes.STRING
  },
  password_reset_expires: {
    type: DataTypes.DATE
  },
  email_verification_token: {
    type: DataTypes.STRING
  },
  email_verification_expires: {
    type: DataTypes.DATE
  }
}, {
  tableName: 'users',
  timestamps: true,
  paranoid: false, // No usar soft deletes para usuarios
  
  // Hooks
  hooks: {
    beforeCreate: async (user) => {
      await hashPassword(user);
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        await hashPassword(user);
        user.password_changed_at = new Date(Date.now() - 1000); // Restar 1 segundo por timing
      }
    },
    afterCreate: (user) => {
      // Eliminar datos sensibles después de crear
      delete user.dataValues.password;
      delete user.dataValues.refresh_token;
    }
  },
  
  // Scopes para controlar qué datos se incluyen
  defaultScope: {
    attributes: {
      exclude: ['password', 'refresh_token', 'password_reset_token']
    }
  },
  scopes: {
    withPassword: {
      attributes: {
        include: ['password']
      }
    },
    withRefreshToken: {
      attributes: {
        include: ['refresh_token', 'refresh_token_expires']
      }
    },
    withResetToken: {
      attributes: {
        include: ['password_reset_token', 'password_reset_expires']
      }
    },
    active: {
      where: {
        is_active: true
      }
    }
  }
});

// Función para hashear contraseña
async function hashPassword(user) {
  if (!user.password) return;
  
  try {
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const salt = await bcrypt.genSalt(saltRounds);
    user.password = await bcrypt.hash(user.password, salt);
  } catch (error) {
    throw new Error('Error al procesar la contraseña');
  }
}

// Método de instancia: Comparar contraseñas
User.prototype.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Error al verificar la contraseña');
  }
};

// Método de instancia: Verificar si la contraseña cambió después de emitir el token
User.prototype.changedPasswordAfter = function(JWTTimestamp) {
  if (this.password_changed_at) {
    const changedTimestamp = parseInt(this.password_changed_at.getTime() / 1000, 10);
    return JWTTimestamp < changedTimestamp;
  }
  return false;
};

// Método de instancia: Crear token de reseteo de contraseña
User.prototype.createPasswordResetToken = function() {
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  // Hash del token para almacenar en BD
  this.password_reset_token = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  
  // Expira en 1 hora
  this.password_reset_expires = new Date(Date.now() + 60 * 60 * 1000);
  
  // Retornar token sin hash para enviar al usuario
  return resetToken;
};

// Método de instancia: Crear token de verificación de email
User.prototype.createEmailVerificationToken = function() {
  const verificationToken = crypto.randomBytes(32).toString('hex');
  
  this.email_verification_token = crypto
    .createHash('sha256')
    .update(verificationToken)
    .digest('hex');
  
  this.email_verification_expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas
  
  return verificationToken;
};

// Método de instancia: Incrementar intentos de login
User.prototype.incrementLoginAttempts = async function() {
  const attempts = this.login_attempts + 1;
  const updateData = { login_attempts: attempts };
  
  // Bloquear después de 5 intentos fallidos
  if (attempts >= 5) {
    updateData.lock_until = new Date(Date.now() + 30 * 60 * 1000); // 30 minutos
  }
  
  await this.update(updateData);
  return updateData;
};

// Método de instancia: Resetear intentos de login
User.prototype.resetLoginAttempts = async function() {
  await this.update({
    login_attempts: 0,
    lock_until: null,
    last_login: new Date()
  });
};

// Método de instancia: Verificar si la cuenta está bloqueada
User.prototype.isLocked = function() {
  if (this.lock_until && this.lock_until > new Date()) {
    const minutesLeft = Math.ceil((this.lock_until - new Date()) / 1000 / 60);
    return {
      locked: true,
      minutesLeft
    };
  }
  return { locked: false };
};

// Método de clase: Buscar por email de forma segura
User.findByEmail = async function(email) {
  return await this.scope('withPassword').findOne({
    where: { email: email.toLowerCase().trim() }
  });
};

// Método de instancia: Obtener datos públicos del usuario
User.prototype.toPublicJSON = function() {
  return {
    id: this.id,
    name: this.name,
    email: this.email,
    role: this.role,
    tenantId: this.tenant_id,
    emailVerified: this.email_verified,
    lastLogin: this.last_login,
    createdAt: this.created_at
  };
};

User.associate = (models) => {
  User.belongsTo(models.Tenant, { foreignKey: 'tenant_id', as: 'tenant' });
};

module.exports = User;