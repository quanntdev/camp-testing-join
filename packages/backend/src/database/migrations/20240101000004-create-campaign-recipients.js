'use strict';
/*
 * Index rationale:
 * idx_cr_campaign_status  — supports stats aggregation (GROUP BY campaign_id, COUNT by status)
 * idx_cr_recipient_id     — supports reverse lookup (which campaigns a recipient appears in)
 * idx_cr_sent_at          — partial index for time-range queries on sent records
 * idx_campaigns_created_by_status — supports paginated list filtered by user + status (defined in campaigns migration)
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('campaign_recipients', {
      campaign_id: {
        type: Sequelize.UUID, allowNull: false,
        references: { model: 'campaigns', key: 'id' }, onDelete: 'CASCADE',
      },
      recipient_id: {
        type: Sequelize.UUID, allowNull: false,
        references: { model: 'recipients', key: 'id' }, onDelete: 'CASCADE',
      },
      status: {
        type: Sequelize.ENUM('pending', 'sent', 'failed'),
        allowNull: false, defaultValue: 'pending',
      },
      sent_at: { type: Sequelize.DATE, allowNull: true },
      opened_at: { type: Sequelize.DATE, allowNull: true },
    });
    // Composite primary key
    await queryInterface.addConstraint('campaign_recipients', {
      fields: ['campaign_id', 'recipient_id'],
      type: 'primary key',
      name: 'pk_campaign_recipients',
    });
    // Composite index for stats aggregation (most critical query)
    await queryInterface.addIndex('campaign_recipients', ['campaign_id', 'status'], {
      name: 'idx_cr_campaign_status',
    });
    // FK index on recipient_id for reverse lookups
    await queryInterface.addIndex('campaign_recipients', ['recipient_id'], {
      name: 'idx_cr_recipient_id',
    });
    // Partial index for time-range queries on sent records
    await queryInterface.addIndex('campaign_recipients', ['sent_at'], {
      name: 'idx_cr_sent_at',
      where: { sent_at: { [Sequelize.Op.ne]: null } },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('campaign_recipients');
    await queryInterface.sequelize.query("DROP TYPE IF EXISTS enum_campaign_recipients_status;");
  },
};
