'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const addColumnIfMissing = async (tableName, columnName, definition) => {
      const table = await queryInterface.describeTable(tableName).catch(() => null);
      if (!table || table[columnName]) return;

      await queryInterface.sequelize.query(`
        ALTER TABLE "${tableName}"
        ADD COLUMN "${columnName}" ${definition}
      `);
    };

    await addColumnIfMissing('customers', 'business_name', 'VARCHAR(150)');
    await addColumnIfMissing('customers', 'fiscal_address', 'TEXT');
    await addColumnIfMissing('customers', 'sector', 'VARCHAR(100)');
    await addColumnIfMissing('customers', 'special_contributor', 'BOOLEAN DEFAULT FALSE');
    await addColumnIfMissing('customers', 'payment_terms_days', 'INTEGER DEFAULT 30');
    await addColumnIfMissing('customers', 'credit_limit', 'DECIMAL(12, 2) DEFAULT 0');
    await addColumnIfMissing('customers', 'risk_level', 'VARCHAR(20) DEFAULT \'low\'');
    await addColumnIfMissing('customers', 'notes', 'TEXT');
    await addColumnIfMissing('customers', 'contact_name', 'VARCHAR(150)');

    await addColumnIfMissing('providers', 'business_name', 'VARCHAR(150)');
    await addColumnIfMissing('providers', 'fiscal_address', 'TEXT');
    await addColumnIfMissing('providers', 'sector', 'VARCHAR(100)');
    await addColumnIfMissing('providers', 'special_contributor', 'BOOLEAN DEFAULT FALSE');
    await addColumnIfMissing('providers', 'payment_terms_days', 'INTEGER DEFAULT 30');
    await addColumnIfMissing('providers', 'credit_limit', 'DECIMAL(12, 2) DEFAULT 0');
    await addColumnIfMissing('providers', 'risk_level', 'VARCHAR(20) DEFAULT \'low\'');
    await addColumnIfMissing('providers', 'notes', 'TEXT');
    await addColumnIfMissing('providers', 'contact_name', 'VARCHAR(150)');
  },

  down: async (queryInterface, Sequelize) => {
    const removeColumnIfExists = async (tableName, columnName) => {
      const table = await queryInterface.describeTable(tableName).catch(() => null);
      if (!table || !table[columnName]) return;
      await queryInterface.removeColumn(tableName, columnName);
    };

    await removeColumnIfExists('customers', 'business_name');
    await removeColumnIfExists('customers', 'fiscal_address');
    await removeColumnIfExists('customers', 'sector');
    await removeColumnIfExists('customers', 'special_contributor');
    await removeColumnIfExists('customers', 'payment_terms_days');
    await removeColumnIfExists('customers', 'credit_limit');
    await removeColumnIfExists('customers', 'risk_level');
    await removeColumnIfExists('customers', 'notes');
    await removeColumnIfExists('customers', 'contact_name');

    await removeColumnIfExists('providers', 'business_name');
    await removeColumnIfExists('providers', 'fiscal_address');
    await removeColumnIfExists('providers', 'sector');
    await removeColumnIfExists('providers', 'special_contributor');
    await removeColumnIfExists('providers', 'payment_terms_days');
    await removeColumnIfExists('providers', 'credit_limit');
    await removeColumnIfExists('providers', 'risk_level');
    await removeColumnIfExists('providers', 'notes');
    await removeColumnIfExists('providers', 'contact_name');
  }
};
