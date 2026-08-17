'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('stores', 'template_key', {
      type: Sequelize.STRING(50),
      allowNull: false,
      defaultValue: 'minimal'
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('stores', 'template_key');
  }
};
