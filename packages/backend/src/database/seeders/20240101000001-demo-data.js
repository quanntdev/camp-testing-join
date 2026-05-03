'use strict';
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    // 5 users
    const passwordHash = await bcrypt.hash('password123', 10);
    const users = Array.from({ length: 5 }, (_, i) => ({
      id: uuidv4(),
      email: `user${i + 1}@example.com`,
      name: `User ${i + 1}`,
      password_hash: passwordHash,
      created_at: new Date(),
    }));
    await queryInterface.bulkInsert('users', users);

    // 1000 recipients
    const recipients = Array.from({ length: 1000 }, (_, i) => ({
      id: uuidv4(),
      email: `recipient_${i + 1}@example.com`,
      name: `Recipient ${i + 1}`,
      created_at: new Date(),
    }));
    await queryInterface.bulkInsert('recipients', recipients);

    // 1000 campaigns — 250 per status
    const statuses = ['draft', 'scheduled', 'sending', 'sent'];
    const campaignNames = [
      'Black Friday Sale', 'Welcome Series', 'Product Launch', 'Monthly Newsletter',
      'Re-engagement', 'Holiday Promo', 'Flash Sale', 'Customer Loyalty',
      'Onboarding', 'Upsell Campaign', 'Winback', 'Weekly Digest',
      'New Arrival', 'Summer Sale', 'Year-End Review', 'Feature Announcement',
    ];
    const campaigns = [];
    statuses.forEach((status, si) => {
      for (let i = 0; i < 250; i++) {
        const idx = si * 250 + i + 1;
        const nameBase = campaignNames[idx % campaignNames.length];
        const createdAt = new Date(Date.now() - Math.random() * 90 * 86400000);
        campaigns.push({
          id: uuidv4(),
          name: `${nameBase} #${idx}`,
          subject: `[${status.toUpperCase()}] ${nameBase} — Issue ${idx}`,
          body: `<p>Body of campaign ${idx}. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>`,
          status,
          scheduled_at: status === 'scheduled' ? new Date(Date.now() + Math.random() * 7 * 86400000) : null,
          created_by: users[i % users.length].id,
          created_at: createdAt,
          updated_at: createdAt,
        });
      }
    });
    await queryInterface.bulkInsert('campaigns', campaigns);

    // campaign_recipients — 10 per campaign (1000 campaigns × 10 = 10k rows, fast insert)
    const crRows = [];
    for (const campaign of campaigns) {
      const shuffled = [...recipients].sort(() => Math.random() - 0.5).slice(0, 10);
      for (const r of shuffled) {
        crRows.push({
          campaign_id: campaign.id,
          recipient_id: r.id,
          status: campaign.status === 'sent' ? (Math.random() > 0.1 ? 'sent' : 'failed') : 'pending',
          sent_at: campaign.status === 'sent' ? new Date() : null,
          opened_at: null,
        });
      }
    }
    // Insert in batches of 1000 to avoid query size limits
    for (let i = 0; i < crRows.length; i += 1000) {
      await queryInterface.bulkInsert('campaign_recipients', crRows.slice(i, i + 1000));
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('campaign_recipients', null, {});
    await queryInterface.bulkDelete('campaigns', null, {});
    await queryInterface.bulkDelete('recipients', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
