const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Secure Login API',
      version: '1.0.0',
      description: `
# API de Autenticación Segura

API REST profesional para gestión de usuarios con autenticación JWT y PostgreSQL.

## 🔐 Características de Seguridad

- **JWT** con Access y Refresh Tokens (HS256)
- **bcrypt** para hash de contraseñas (12 salt rounds)
- **Rate Limiting** contra fuerza bruta y DDoS
- **Validación** de datos de entrada con sanitización
- **Helmet** para headers de seguridad HTTP
- **Cookies seguras** httpOnly, Secure, SameSite
- **Bloqueo** de cuentas tras 5 intentos fallidos
- **Logging** completo de seguridad y auditoría

## 📊 Límites de Rate

| Endpoint | Límite | Ventana |
|----------|--------|---------|
| General | 100 req | 15 min |
| Login | 5 intentos | 15 min |
| Registro | 3 registros | 1 hora |
| Refresh Token | 10 refrescos | 5 min |

## 🔑 Requisitos de Contraseña

- Mínimo 8 caracteres
- Al menos 1 mayúscula
- Al menos 1 minúscula
- Al menos 1 número
- Al menos 1 carácter especial (@$!%*?&)

## 🔄 Flujo de Autenticación

1. **Registro/Login** → Obtienes accessToken + refreshToken (cookie)
2. **Peticiones** → Envías accessToken en header Authorization
3. **Expiración** → Usas refreshToken para obtener nuevo accessToken
4. **Logout** → Invalidas todos los tokens

## ⚠️ Códigos de Error

- **400**: Error de validación
- **401**: No autorizado / Credenciales inválidas
- **403**: Sin permisos
- **409**: Conflicto (email duplicado)
- **423**: Cuenta bloqueada
- **429**: Rate limit excedido
- **500**: Error interno del servidor
      `,
      contact: {
        name: 'Equipo de Soporte',
        email: 'soporte@securelogin.com',
        url: 'https://github.com/securelogin'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Desarrollo Local'
      },
      {
        url: 'https://api.securelogin.com',
        description: 'Producción'
      }
    ],
    tags: [
      {
        name: 'Auth',
        description: 'Autenticación - Registro, Login, Logout, Refresh Token'
      },
      {
        name: 'Users',
        description: 'Usuarios - Perfil y gestión de cuenta'
      },
      {
        name: 'Health',
        description: 'Monitoreo - Health check del servidor'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Ingresa el accessToken obtenido en login/registro'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              format: 'uuid',
              description: 'ID único del usuario (UUID v4)',
              example: '550e8400-e29b-41d4-a716-446655440000'
            },
            name: {
              type: 'string',
              description: 'Nombre completo del usuario',
              example: 'Juan Pérez',
              minLength: 2,
              maxLength: 100
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Correo electrónico único',
              example: 'juan@example.com'
            },
            role: {
              type: 'string',
              enum: ['user', 'admin'],
              description: 'Rol del usuario en el sistema',
              example: 'user'
            },
            emailVerified: {
              type: 'boolean',
              description: 'Indica si el email fue verificado',
              example: false
            },
            lastLogin: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha del último inicio de sesión',
              example: '2026-07-31T21:00:00.000Z'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación de la cuenta',
              example: '2026-07-31T20:00:00.000Z'
            }
          }
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: {
              type: 'string',
              description: 'Nombre completo',
              example: 'Juan Pérez',
              minLength: 2,
              maxLength: 100
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Correo electrónico',
              example: 'juan@example.com'
            },
            password: {
              type: 'string',
              format: 'password',
              description: 'Contraseña segura (8+ caracteres, mayúscula, minúscula, número, especial)',
              example: 'SecurePass1@',
              minLength: 8
            }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              description: 'Correo electrónico registrado',
              example: 'juan@example.com'
            },
            password: {
              type: 'string',
              format: 'password',
              description: 'Contraseña de la cuenta',
              example: 'SecurePass1@'
            }
          }
        },
        ChangePasswordRequest: {
          type: 'object',
          required: ['currentPassword', 'newPassword'],
          properties: {
            currentPassword: {
              type: 'string',
              format: 'password',
              description: 'Contraseña actual',
              example: 'OldPass1@'
            },
            newPassword: {
              type: 'string',
              format: 'password',
              description: 'Nueva contraseña (debe ser diferente)',
              example: 'NewPass2@',
              minLength: 8
            }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            data: {
              type: 'object',
              properties: {
                user: {
                  $ref: '#/components/schemas/User'
                },
                accessToken: {
                  type: 'string',
                  description: 'JWT Access Token para autorización',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjU1MGU4NDAwLWUyOWItNDFkNC1hNzE2LTQ0NjY1NTQ0MDAwMCIsImVtYWlsIjoianVhbkBleGFtcGxlLmNvbSIsInJvbGUiOiJ1c2VyIiwidHlwZSI6ImFjY2VzcyIsImlhdCI6MTY5MDgyMDAwMCwiZXhwIjoxNjkwODIwOTAwLCJpc3MiOiJsb2dpbi1hcGkiLCJhdWQiOiJhcGktdXNlcnMifQ.signature'
                },
                expiresIn: {
                  type: 'integer',
                  description: 'Tiempo de expiración del token en segundos',
                  example: 900
                }
              }
            }
          }
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              description: 'Mensaje descriptivo del error',
              example: 'Credenciales inválidas'
            },
            errors: {
              type: 'array',
              description: 'Lista de errores de validación',
              items: {
                type: 'object',
                properties: {
                  field: {
                    type: 'string',
                    description: 'Campo que falló',
                    example: 'email'
                  },
                  message: {
                    type: 'string',
                    description: 'Descripción del error',
                    example: 'Email inválido'
                  }
                }
              }
            }
          }
        },
        MessageResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Operación exitosa'
            }
          }
        }
      }
    }
  },
  apis: ['./src/routes/*.js', './src/app.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;