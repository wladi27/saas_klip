'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('providers', 'rif', {
      type: Sequelize.STRING(100),
      allowNull: true
    });
    await queryInterface.addColumn('providers', 'id_number', {
      type: Sequelize.STRING(100),
      allowNull: true
    });
    await queryInterface.addIndex('providers', ['rif'], { name: 'providers_rif_idx' });
    await queryInterface.addIndex('providers', ['id_number'], { name: 'providers_id_number_idx' });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex('providers', 'providers_rif_idx');
    await queryInterface.removeIndex('providers', 'providers_id_number_idx');
    await queryInterface.removeColumn('providers', 'rif');
    await queryInterface.removeColumn('providers', 'id_number');
  }
};
