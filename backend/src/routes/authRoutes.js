const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { auth } = require('../middleware/auth');
const { 
  loginLimiter, 
  registerLimiter, 
  refreshTokenLimiter,
  apiLimiter 
} = require('../middleware/rateLimiter');
const {
  validateRegistration,
  validateLogin,
  validateRefreshToken,
  validateChangePassword
} = require('../middleware/validator');

// ==================== RUTAS PÚBLICAS ====================

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Registrar nuevo usuario
 *     description: Crea una cuenta nueva y devuelve tokens de acceso. La contraseña debe cumplir con los requisitos de seguridad.
 *     operationId: register
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *           examples:
 *             registro_basico:
 *               summary: Registro de usuario estándar
 *               value:
 *                 name: "Juan Pérez"
 *                 email: "juan@example.com"
 *                 password: "SecurePass1@"
 *             registro_admin:
 *               summary: Registro de administrador
 *               value:
 *                 name: "Admin Sistema"
 *                 email: "admin@example.com"
 *                 password: "AdminPass1@"
 *     responses:
 *       201:
 *         description: Usuario registrado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *         headers:
 *           Set-Cookie:
 *             description: Refresh token en cookie httpOnly
 *             schema:
 *               type: string
 *       400:
 *         description: Error de validación en los datos enviados
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Error de validación"
 *               errors:
 *                 - field: "password"
 *                   message: "La contraseña debe contener mayúsculas, minúsculas, números y caracteres especiales"
 *       409:
 *         description: El email ya está registrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "El email ya está registrado"
 *       429:
 *         description: Rate limit excedido (3 registros por hora)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Demasiados registros desde esta IP. Intente nuevamente en 1 hora"
 */
router.post(
  '/register',
  registerLimiter,
  validateRegistration,
  AuthController.register
);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Iniciar sesión
 *     description: Autentica un usuario con email y contraseña. Después de 5 intentos fallidos, la cuenta se bloquea por 30 minutos.
 *     operationId: login
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           examples:
 *             login_correcto:
 *               summary: Credenciales válidas
 *               value:
 *                 email: "juan@example.com"
 *                 password: "SecurePass1@"
 *             login_incorrecto:
 *               summary: Credenciales inválidas (genera error)
 *               value:
 *                 email: "juan@example.com"
 *                 password: "WrongPass1@"
 *     responses:
 *       200:
 *         description: Login exitoso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Credenciales inválidas
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Credenciales inválidas"
 *       423:
 *         description: Cuenta bloqueada temporalmente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Cuenta bloqueada. Intente nuevamente en 30 minutos"
 *       429:
 *         description: Rate limit excedido (5 intentos por 15 minutos)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Demasiados intentos de inicio de sesión. Intente nuevamente en 15 minutos"
 */
router.post(
  '/login',
  loginLimiter,
  validateLogin,
  AuthController.login
);

/**
 * @swagger
 * /api/auth/refresh-token:
 *   post:
 *     tags: [Auth]
 *     summary: Refrescar token de acceso
 *     description: Obtiene un nuevo accessToken usando el refreshToken almacenado en cookie o enviado en el body.
 *     operationId: refreshToken
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Refresh token (también se acepta por cookie)
 *     responses:
 *       200:
 *         description: Token refrescado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Refresh token no proporcionado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Refresh token inválido o expirado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       429:
 *         description: Rate limit excedido (10 refrescos por 5 minutos)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  '/refresh-token',
  refreshTokenLimiter,
  validateRefreshToken,
  AuthController.refreshToken
);

/**
 * @swagger
 * /api/auth/verify-email/{token}:
 *   get:
 *     tags: [Auth]
 *     summary: Verificar email
 *     description: Verifica un token de correo enviado al usuario y marca el email como verificado.
 *     operationId: verifyEmail
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: Token de verificación de email
 *     responses:
 *       200:
 *         description: Email verificado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Correo verificado correctamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       400:
 *         description: Token inválido o expirado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/verify-email/:token', AuthController.verifyEmail);

// ==================== RUTAS PROTEGIDAS ====================

/**
 * @swagger
 * /api/auth/verify:
 *   get:
 *     tags: [Auth]
 *     summary: Verificar token
 *     description: Verifica si el token de acceso actual es válido y retorna los datos del usuario.
 *     operationId: verifyToken
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Token válido - Retorna datos del usuario
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Token válido"
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       401:
 *         description: Token inválido o expirado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/verify', auth, AuthController.verifyToken);

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     tags: [Users]
 *     summary: Obtener perfil
 *     description: Retorna los datos del perfil del usuario autenticado.
 *     operationId: getProfile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil del usuario
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/profile', auth, apiLimiter, AuthController.getProfile);

/**
 * @swagger
 * /api/auth/profile:
 *   put:
 *     tags: [Users]
 *     summary: Actualizar perfil
 *     description: Actualiza los datos del perfil del usuario autenticado.
 *     operationId: updateProfile
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: Nuevo nombre
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: "Juan Pérez Actualizado"
 *     responses:
 *       200:
 *         description: Perfil actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Perfil actualizado exitosamente"
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       $ref: '#/components/schemas/User'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put('/profile', auth, apiLimiter, AuthController.updateProfile);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Cerrar sesión
 *     description: Invalida todos los tokens activos del usuario y limpia las cookies.
 *     operationId: logout
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sesión cerrada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *             example:
 *               success: true
 *               message: "Sesión cerrada exitosamente"
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/logout', auth, AuthController.logout);

/**
 * @swagger
 * /api/auth/change-password:
 *   post:
 *     tags: [Auth]
 *     summary: Cambiar contraseña
 *     description: Cambia la contraseña del usuario autenticado. Requiere la contraseña actual.
 *     operationId: changePassword
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePasswordRequest'
 *           examples:
 *             cambio_password:
 *               summary: Cambio de contraseña válido
 *               value:
 *                 currentPassword: "OldPass1@"
 *                 newPassword: "NewPass2@"
 *     responses:
 *       200:
 *         description: Contraseña actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Contraseña actual incorrecta
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Contraseña actual incorrecta"
 */
router.post(
  '/change-password',
  auth,
  validateChangePassword,
  AuthController.changePassword
);

module.exports = router;