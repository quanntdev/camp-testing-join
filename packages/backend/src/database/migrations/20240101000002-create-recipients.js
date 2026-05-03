'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('recipients', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      email: { type: Sequelize.STRING(255), allowNull: false, unique: true },
      name: { type: Sequelize.STRING(255), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    await queryInterface.addIndex('recipients', ['email'], { unique: true, name: 'idx_recipients_email' });
    await queryInterface.addIndex('recipients', ['created_at'], { name: 'idx_recipients_created_at' });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('recipients');
  },
};
