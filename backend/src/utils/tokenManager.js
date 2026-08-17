const jwt = require('jsonwebtoken');
const secretsManager = require('../config/secrets');
const logger = require('./logger');

class TokenManager {
  // Generar Access Token
  static generateAccessToken(user) {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      type: 'access'
    };

    return jwt.sign(
      payload,
      secretsManager.getJwtSecret(),
      {
        expiresIn: process.env.JWT_EXPIRE || '15m',
        algorithm: 'HS256',
        issuer: 'login-api',
        audience: 'api-users'
      }
    );
  }

  // Generar Refresh Token
  static generateRefreshToken(user) {
    const payload = {
      id: user.id,
      type: 'refresh',
      version: user.token_version || 1
    };

    return jwt.sign(
      payload,
      secretsManager.getJwtRefreshSecret(),
      {
        expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
        algorithm: 'HS256',
        issuer: 'login-api',
        audience: 'api-users'
      }
    );
  }

  // Verificar Access Token
  static verifyAccessToken(token) {
    try {
      return jwt.verify(token, secretsManager.getJwtSecret(), {
        algorithms: ['HS256'],
        issuer: 'login-api',
        audience: 'api-users'
      });
    } catch (error) {
      logger.warn('Access token verification failed:', {
        error: error.message,
        token: token.substring(0, 10) + '...'
      });
      return null;
    }
  }

  // Verificar Refresh Token
  static verifyRefreshToken(token) {
    try {
      return jwt.verify(token, secretsManager.getJwtRefreshSecret(), {
        algorithms: ['HS256'],
        issuer: 'login-api',
        audience: 'api-users'
      });
    } catch (error) {
      logger.warn('Refresh token verification failed:', {
        error: error.message
      });
      return null;
    }
  }

  // Decodificar token sin verificar (para debug)
  static decodeToken(token) {
    try {
      return jwt.decode(token);
    } catch (error) {
      return null;
    }
  }

  // Enviar respuesta con tokens
  static async sendTokenResponse(user, statusCode, res) {
    try {
      // Generar tokens
      const accessToken = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);

      // Calcular fecha de expiración del refresh token
      const refreshExpiresIn = 7 * 24 * 60 * 60 * 1000; // 7 días en ms
      const refreshExpiresAt = new Date(Date.now() + refreshExpiresIn);

      // Guardar refresh token en la base de datos
      await user.update({
        refresh_token: refreshToken,
        refresh_token_expires: refreshExpiresAt,
        last_login: new Date(),
        login_attempts: 0,
        lock_until: null
      });

      // Configurar cookies seguras para permitir el flujo de auth cross-site desde el frontend
      const isProduction = process.env.NODE_ENV === 'production';
      const cookieSecure = isProduction;
      const sameSiteMode = isProduction ? 'none' : 'lax';
      
      const accessTokenCookieOptions = {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: sameSiteMode,
        maxAge: 15 * 60 * 1000, // 15 minutos
        path: '/'
      };

      const refreshTokenCookieOptions = {
        httpOnly: true,
        secure: cookieSecure,
        sameSite: sameSiteMode,
        maxAge: refreshExpiresIn,
        path: '/api/auth/refresh-token' // Solo accesible en ruta de refresh
      };

      // Establecer cookies
      res.cookie('accessToken', accessToken, accessTokenCookieOptions);
      res.cookie('refreshToken', refreshToken, refreshTokenCookieOptions);

      // Preparar datos del usuario (sin información sensible)
      const userData = user.toPublicJSON();

      // Enviar respuesta
      res.status(statusCode).json({
        success: true,
        data: {
          user: userData,
          accessToken, // También enviar en response body
          expiresIn: 15 * 60 // 15 minutos en segundos
        }
      });

      logger.audit('Token response sent', user, {
        statusCode,
        hasRefreshToken: true
      });

    } catch (error) {
      logger.error('Error sending token response:', error);
      throw error;
    }
  }

  // Invalidar todos los tokens de un usuario
  static async invalidateAllTokens(user) {
    try {
      await user.update({
        refresh_token: null,
        refresh_token_expires: null,
        token_version: (user.token_version || 0) + 1
      });
      
      logger.audit('All tokens invalidated', user);
    } catch (error) {
      logger.error('Error invalidating tokens:', error);
      throw error;
    }
  }

  // Verificar si un token está próximo a expirar
  static isTokenExpiringSoon(token, minutesThreshold = 5) {
    try {
      const decoded = this.decodeToken(token);
      if (!decoded || !decoded.exp) return true;
      
      const expirationTime = decoded.exp * 1000; // Convertir a ms
      const threshold = minutesThreshold * 60 * 1000;
      
      return (expirationTime - Date.now()) < threshold;
    } catch {
      return true;
    }
  }

  // Obtener tiempo restante del token
  static getTokenRemainingTime(token) {
    try {
      const decoded = this.decodeToken(token);
      if (!decoded || !decoded.exp) return 0;
      
      const remaining = (decoded.exp * 1000) - Date.now();
      return Math.max(0, remaining);
    } catch {
      return 0;
    }
  }
}

module.exports = TokenManager;