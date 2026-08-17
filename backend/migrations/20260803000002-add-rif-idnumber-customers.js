'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('customers', 'rif', {
      type: Sequelize.STRING(100),
      allowNull: true
    });
    await queryInterface.addColumn('customers', 'id_number', {
      type: Sequelize.STRING(100),
      allowNull: true
    });
    await queryInterface.addIndex('customers', ['rif'], { name: 'customers_rif_idx' });
    await queryInterface.addIndex('customers', ['id_number'], { name: 'customers_id_number_idx' });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex('customers', 'customers_rif_idx');
    await queryInterface.removeIndex('customers', 'customers_id_number_idx');
    await queryInterface.removeColumn('customers', 'rif');
    await queryInterface.removeColumn('customers', 'id_number');
  }
};
