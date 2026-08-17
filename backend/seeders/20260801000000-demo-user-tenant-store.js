'use strict';

const bcrypt = require('bcryptjs');

const DEMO_USER_ID = 'd23cb123-542c-4f01-8320-8363695d8c7f';
const DEMO_TENANT_ID = 'c23cb123-542c-4f01-8320-8363695d8c7f';
const DEMO_STORE_ID = 'b23cb123-542c-4f01-8320-8363695d8c7f';
const DEMO_PASSWORD = 'Admin123!';

module.exports = {
  up: async (queryInterface) => {
    const now = new Date();
    const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 12);

    await queryInterface.bulkInsert('tenants', [
      {
        id: DEMO_TENANT_ID,
        name: 'Demo Tenant',
        slug: 'demo-tenant',
        plan: 'emprendedor',
        status: 'active',
        trial_ends_at: null,
        settings: {},
        created_at: now,
        updated_at: now
      }
    ], {});

    await queryInterface.bulkInsert('stores', [
      {
        id: DEMO_STORE_ID,
        tenant_id: DEMO_TENANT_ID,
        name: 'Demo Store',
        slug: 'demo-store',
        description: 'Tienda demo para pruebas',
        domain: null,
        custom_domain: null,
        theme: {},
        seo_title: null,
        seo_description: null,
        is_active: true,
        created_at: now,
        updated_at: now
      }
    ], {});

    await queryInterface.bulkInsert('users', [
      {
        id: DEMO_USER_ID,
        email: 'figuerawladimir@gmail.com',
        password: passwordHash,
        name: 'Wladimir Figuera',
        role: 'owner',
        tenant_id: DEMO_TENANT_ID,
        is_active: true,
        email_verified: true,
        last_login: now,
        login_attempts: 0,
        lock_until: null,
        refresh_token: null,
        refresh_token_expires: null,
        token_version: 1,
        password_changed_at: now,
        password_reset_token: null,
        password_reset_expires: null,
        email_verification_token: null,
        email_verification_expires: null,
        created_at: now,
        updated_at: now
      }
    ], {});
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('users', { id: DEMO_USER_ID }, {});
    await queryInterface.bulkDelete('stores', { id: DEMO_STORE_ID }, {});
    await queryInterface.bulkDelete('tenants', { id: DEMO_TENANT_ID }, {});
  }
};
