'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('campaigns', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      name: { type: Sequelize.STRING(255), allowNull: false },
      subject: { type: Sequelize.STRING(500), allowNull: false },
      body: { type: Sequelize.TEXT, allowNull: false },
      status: {
        type: Sequelize.ENUM('draft', 'scheduled', 'sending', 'sent'),
        allowNull: false,
        defaultValue: 'draft',
      },
      scheduled_at: { type: Sequelize.DATE, allowNull: true },
      created_by: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
      },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    // Index FK for joins (campaigns per user)
    await queryInterface.addIndex('campaigns', ['created_by'], { name: 'idx_campaigns_created_by' });
    // Index status for filter queries
    await queryInterface.addIndex('campaigns', ['status'], { name: 'idx_campaigns_status' });
    // Composite: user + status (most common list filter)
    await queryInterface.addIndex('campaigns', ['created_by', 'status'], { name: 'idx_campaigns_created_by_status' });
    // Index created_at for sorting
    await queryInterface.addIndex('campaigns', ['created_at'], { name: 'idx_campaigns_created_at' });
    // Partial index: scheduled_at for scheduler queries — only non-null rows
    await queryInterface.addIndex('campaigns', ['scheduled_at'], {
      name: 'idx_campaigns_scheduled_at',
      where: { scheduled_at: { [Sequelize.Op.ne]: null } },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('campaigns');
    await queryInterface.sequelize.query("DROP TYPE IF EXISTS enum_campaigns_status;");
  },
};
