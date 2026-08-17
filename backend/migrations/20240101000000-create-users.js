'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Habilitar extensión UUID
    await queryInterface.sequelize.query(
      'CREATE EXTENSION IF NOT EXISTS "uuid-ossp";'
    );

    // Crear tipo ENUM para roles
    await queryInterface.sequelize.query(`
      DO $$ BEGIN
        CREATE TYPE "enum_users_role" AS ENUM ('user', 'admin');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // Crear tabla users
    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        primaryKey: true,
        allowNull: false
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true
      },
      password: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      role: {
        type: 'enum_users_role',
        defaultValue: 'user',
        allowNull: false
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: false
      },
      email_verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      last_login: {
        type: Sequelize.DATE
      },
      login_attempts: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false
      },
      lock_until: {
        type: Sequelize.DATE
      },
      refresh_token: {
        type: Sequelize.TEXT
      },
      refresh_token_expires: {
        type: Sequelize.DATE
      },
      token_version: {
        type: Sequelize.INTEGER,
        defaultValue: 1
      },
      password_changed_at: {
        type: Sequelize.DATE
      },
      password_reset_token: {
        type: Sequelize.STRING(255)
      },
      password_reset_expires: {
        type: Sequelize.DATE
      },
      email_verification_token: {
        type: Sequelize.STRING(255)
      },
      email_verification_expires: {
        type: Sequelize.DATE
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Crear índices
    await queryInterface.addIndex('users', ['email'], {
      unique: true,
      name: 'users_email_unique_idx'
    });

    await queryInterface.addIndex('users', ['refresh_token'], {
      name: 'users_refresh_token_idx'
    });

    await queryInterface.addIndex('users', ['is_active'], {
      name: 'users_is_active_idx'
    });

    await queryInterface.addIndex('users', ['role'], {
      name: 'users_role_idx'
    });

    await queryInterface.addIndex('users', ['lock_until'], {
      name: 'users_lock_until_idx'
    });

    // Trigger para actualizar updated_at automáticamente
    await queryInterface.sequelize.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);

    await queryInterface.sequelize.query(`
      DROP TRIGGER IF EXISTS update_users_updated_at ON users;
      CREATE TRIGGER update_users_updated_at
        BEFORE UPDATE ON users
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);
  },

  down: async (queryInterface, Sequelize) => {
    // Eliminar triggers
    await queryInterface.sequelize.query(
      'DROP TRIGGER IF EXISTS update_users_updated_at ON users;'
    );
    await queryInterface.sequelize.query(
      'DROP FUNCTION IF EXISTS update_updated_at_column();'
    );
    
    // Eliminar tabla
    await queryInterface.dropTable('users');
    
    // Eliminar tipo ENUM
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS enum_users_role;'
    );
  }
};