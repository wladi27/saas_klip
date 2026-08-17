const { Op } = require('sequelize');
const { User } = require('../models');
const TokenManager = require('../utils/tokenManager');
const MailService = require('../utils/mailService');
const logger = require('../utils/logger');

class AuthController {
  // ==================== REGISTRO ====================
  static async register(req, res, next) {
    try {
      const { name, email, password } = req.body;

      // Verificar si el usuario ya existe
      const existingUser = await User.findOne({
        where: { email: email.toLowerCase() }
      });

      if (existingUser) {
        logger.security('Intento de registro con email existente', {
          email,
          ip: req.ip
        });

        return res.status(409).json({
          success: false,
          message: 'El email ya está registrado'
        });
      }

      // Crear usuario
      const user = await User.create({
        name,
        email,
        password,
        email_verified: false
      });

      // Generar token de verificación de email y enviar correo
      const verificationToken = user.createEmailVerificationToken();
      await user.save({ fields: ['email_verification_token', 'email_verification_expires'] });
      await MailService.sendVerificationEmail(user, verificationToken);

      // Generar tokens y enviar respuesta
      await TokenManager.sendTokenResponse(user, 201, res);

      logger.audit('Nuevo usuario registrado', user, {
        ip: req.ip,
        userAgent: req.headers['user-agent']
      });

    } catch (error) {
      logger.error('Error en registro:', error);
      next(error);
    }
  }

  // ==================== LOGIN ====================
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const normalizedEmail = email.toLowerCase().trim();

      // Buscar usuario con contraseña
      const user = await User.scope('withPassword').findOne({
        where: {
          email: normalizedEmail,
          is_active: true
        }
      });

      // Verificar si el usuario existe
      if (!user) {
        logger.security('Intento de login con email no existente', {
          email: normalizedEmail,
          ip: req.ip
        });

        return res.status(401).json({
          success: false,
          message: 'Credenciales inválidas'
        });
      }

      // Verificar si la cuenta está bloqueada
      const lockStatus = user.isLocked();
      if (lockStatus.locked) {
        logger.security('Intento de login en cuenta bloqueada', {
          userId: user.id,
          email: normalizedEmail,
          minutesLeft: lockStatus.minutesLeft
        });

        return res.status(423).json({
          success: false,
          message: `Cuenta bloqueada. Intente nuevamente en ${lockStatus.minutesLeft} minutos`
        });
      }

      // Verificar contraseña
      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        // Incrementar intentos fallidos
        await user.incrementLoginAttempts();

        logger.security('Intento de login fallido (contraseña incorrecta)', {
          userId: user.id,
          email: normalizedEmail,
          attempts: user.login_attempts + 1,
          ip: req.ip
        });

        return res.status(401).json({
          success: false,
          message: 'Credenciales inválidas'
        });
      }

      // Login exitoso - Resetear intentos
      await user.resetLoginAttempts();

      // Generar tokens y enviar respuesta
      await TokenManager.sendTokenResponse(user, 200, res);

      logger.audit('Login exitoso', user, {
        ip: req.ip,
        userAgent: req.headers['user-agent']
      });

    } catch (error) {
      logger.error('Error en login:', error);
      next(error);
    }
  }

  // ==================== LOGOUT ====================
  static async logout(req, res, next) {
    try {
      const user = req.user;

      // Invalidar todos los tokens
      await TokenManager.invalidateAllTokens(user);

      const cookieSecure = process.env.NODE_ENV === 'production';
      const cookieOptions = {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
      };

      res.clearCookie('accessToken', {
        ...cookieOptions,
        path: '/'
      });
      res.clearCookie('refreshToken', {
        ...cookieOptions,
        path: '/api/auth/refresh-token'
      });

      logger.audit('Logout exitoso', user);

      res.status(200).json({
        success: true,
        message: 'Sesión cerrada exitosamente'
      });

    } catch (error) {
      logger.error('Error en logout:', error);
      next(error);
    }
  }

  // ==================== REFRESH TOKEN ====================
  static async refreshToken(req, res, next) {
    try {
      // Obtener refresh token de la cookie o del body
      const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;

      if (!refreshToken) {
        return res.status(400).json({
          success: false,
          message: 'Refresh token no proporcionado'
        });
      }

      // Verificar refresh token
      const decoded = TokenManager.verifyRefreshToken(refreshToken);

      if (!decoded) {
        // Limpiar cookie inválida
        const cookieSecure = process.env.NODE_ENV === 'production';
        res.clearCookie('refreshToken', {
          httpOnly: true,
          secure: cookieSecure,
          sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
          path: '/api/auth/refresh-token'
        });

        return res.status(401).json({
          success: false,
          message: 'Refresh token inválido o expirado'
        });
      }

      // Buscar usuario con el refresh token
      const user = await User.scope('withRefreshToken').findOne({
        where: {
          id: decoded.id,
          refresh_token: refreshToken,
          is_active: true
        }
      });

      if (!user) {
        logger.security('Intento de refresh con token no válido', {
          userId: decoded.id,
          ip: req.ip
        });

        return res.status(401).json({
          success: false,
          message: 'Token no válido o usuario no encontrado'
        });
      }

      // Verificar si el refresh token expiró
      if (user.refresh_token_expires && new Date() > user.refresh_token_expires) {
        await TokenManager.invalidateAllTokens(user);
        
        return res.status(401).json({
          success: false,
          message: 'Refresh token expirado'
        });
      }

      // Verificar versión del token
      if (decoded.version && user.token_version && decoded.version !== user.token_version) {
        return res.status(401).json({
          success: false,
          message: 'Token invalidado'
        });
      }

      // Generar nuevos tokens
      await TokenManager.sendTokenResponse(user, 200, res);

      logger.audit('Token refrescado exitosamente', user);

    } catch (error) {
      logger.error('Error en refresh token:', error);
      next(error);
    }
  }

  // ==================== OBTENER PERFIL ====================
  static async verifyEmail(req, res, next) {
    try {
      const { token } = req.params;
      if (!token) {
        return res.status(400).json({ success: false, message: 'Token de verificación inválido' });
      }

      const hashedToken = require('crypto')
        .createHash('sha256')
        .update(token)
        .digest('hex');

      const user = await User.findOne({
        where: {
          email_verification_token: hashedToken,
          email_verification_expires: { [Op.gt]: new Date() }
        }
      });

      if (!user) {
        return res.status(400).json({ success: false, message: 'Token de verificación inválido o expirado' });
      }

      user.email_verified = true;
      user.email_verification_token = null;
      user.email_verification_expires = null;
      await user.save({ fields: ['email_verified', 'email_verification_token', 'email_verification_expires'] });

      res.status(200).json({
        success: true,
        message: 'Correo verificado correctamente',
        data: {
          user: user.toPublicJSON()
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async getProfile(req, res, next) {
    try {
      const user = req.user;

      res.status(200).json({
        success: true,
        data: {
          user: user.toPublicJSON()
        }
      });

    } catch (error) {
      logger.error('Error al obtener perfil:', error);
      next(error);
    }
  }

  // ==================== CAMBIAR CONTRASEÑA ====================
  static async changePassword(req, res, next) {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user.id;

      // Obtener usuario con contraseña
      const user = await User.scope('withPassword').findByPk(userId);

      // Verificar contraseña actual
      const isPasswordValid = await user.comparePassword(currentPassword);

      if (!isPasswordValid) {
        logger.security('Intento de cambio de contraseña fallido', {
          userId,
          email: user.email,
          ip: req.ip
        });

        return res.status(401).json({
          success: false,
          message: 'Contraseña actual incorrecta'
        });
      }

      // Verificar que la nueva contraseña sea diferente
      const isSamePassword = await user.comparePassword(newPassword);
      if (isSamePassword) {
        return res.status(400).json({
          success: false,
          message: 'La nueva contraseña debe ser diferente a la actual'
        });
      }

      // Actualizar contraseña
      await user.update({ password: newPassword });

      // Invalidar todos los tokens existentes
      await TokenManager.invalidateAllTokens(user);

      // Generar nuevos tokens (mantener sesión iniciada)
      await TokenManager.sendTokenResponse(user, 200, res);

      logger.audit('Contraseña cambiada exitosamente', user);

    } catch (error) {
      logger.error('Error al cambiar contraseña:', error);
      next(error);
    }
  }

  // ==================== ACTUALIZAR PERFIL ====================
  static async updateProfile(req, res, next) {
    try {
      const { name } = req.body;
      const user = req.user;

      if (name) {
        user.name = name;
        await user.save();
      }

      logger.audit('Perfil actualizado', user);

      res.status(200).json({
        success: true,
        data: {
          user: user.toPublicJSON()
        },
        message: 'Perfil actualizado exitosamente'
      });

    } catch (error) {
      logger.error('Error al actualizar perfil:', error);
      next(error);
    }
  }

  // ==================== VERIFICAR TOKEN ====================
  static async verifyToken(req, res, next) {
    try {
      // Si llega aquí, el token es válido (middleware auth ya lo verificó)
      res.status(200).json({
        success: true,
        message: 'Token válido',
        data: {
          user: req.user.toPublicJSON()
        }
      });

    } catch (error) {
      logger.error('Error al verificar token:', error);
      next(error);
    }
  }
}

module.exports = AuthController;