require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize } = require('./src/config/database');
const { User, Tenant, Store } = require('./src/models');

const DEMO_USER_ID = 'd23cb123-542c-4f01-8320-8363695d8c7f';
const DEMO_TENANT_ID = 'c23cb123-542c-4f01-8320-8363695d8c7f';
const DEMO_STORE_ID = 'b23cb123-542c-4f01-8320-8363695d8c7f';
const DEMO_PASSWORD = 'Admin123!';

(async () => {
  try {
    await sequelize.authenticate();

    const [tenant] = await Tenant.findOrCreate({
      where: { id: DEMO_TENANT_ID },
      defaults: {
        name: 'Demo Tenant',
        slug: 'demo-tenant',
        plan: 'emprendedor',
        status: 'active',
        trial_ends_at: null,
        settings: {}
      }
    });

    const [store] = await Store.findOrCreate({
      where: { id: DEMO_STORE_ID },
      defaults: {
        tenant_id: tenant.id,
        name: 'Demo Store',
        slug: 'demo-store',
        description: 'Tienda demo para pruebas',
        domain: null,
        custom_domain: null,
        theme: {},
        seo_title: null,
        seo_description: null,
        is_active: true
      }
    });

    let user = await User.findByPk(DEMO_USER_ID);
    if (!user) {
      user = await User.create({
        id: DEMO_USER_ID,
        email: 'figuerawladimir@gmail.com',
        password: await bcrypt.hash(DEMO_PASSWORD, 12),
        name: 'Wladimir Figuera',
        role: 'owner',
        tenant_id: tenant.id,
        is_active: true,
        email_verified: true,
        last_login: new Date(),
        login_attempts: 0,
        lock_until: null,
        refresh_token: null,
        refresh_token_expires: null,
        token_version: 1,
        password_changed_at: new Date(),
        password_reset_token: null,
        password_reset_expires: null,
        email_verification_token: null,
        email_verification_expires: null
      });
    } else {
      await user.update({
        email: 'figuerawladimir@gmail.com',
        role: 'owner',
        tenant_id: tenant.id,
        is_active: true,
        email_verified: true,
        last_login: new Date(),
        login_attempts: 0,
        lock_until: null,
        token_version: user.token_version || 1,
        password_changed_at: user.password_changed_at || new Date(),
        email_verification_token: null,
        email_verification_expires: null
      });
    }

    console.log('✅ Demo owner setup complete');
    console.log('Tenant ID:', tenant.id);
    console.log('Store ID:', store.id);
    console.log('User ID:', user.id);
    console.log('User role:', user.role);
    console.log('Tenant ID on user:', user.tenant_id);
  } catch (error) {
    console.error('Error during demo owner setup:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
})();
