'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('account_receivables', 'items', {
      type: Sequelize.JSON,
      allowNull: false,
      defaultValue: []
    });
    await queryInterface.addColumn('account_payables', 'items', {
      type: Sequelize.JSON,
      allowNull: false,
      defaultValue: []
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('account_receivables', 'items');
    await queryInterface.removeColumn('account_payables', 'items');
  }
};
