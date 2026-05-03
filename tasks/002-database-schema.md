---
id: TASK-002
label: Database
owner: Database Optimizer
status: completed
depends_on: [TASK-001]
---

# TASK-002 — Database Schema, Migrations, Indexes & Seed Data

## Tech Lead Assignment

- Assigned label: `Database`
- Assigned owner: `Database Optimizer`
- Reason: This task is entirely about PostgreSQL schema design, Sequelize CLI migrations, index strategy, and seed data — the canonical Database Optimizer scope.
- Handoff notes:
  - TASK-003 imports all models from `src/models/index.ts` and depends on these migrations being applied first.
  - Stats aggregation queries in TASK-003 should use raw SQL via `sequelize.query`, not ORM chains.

## Objective

Define the PostgreSQL schema for the Campaign Manager using Sequelize CLI migrations. Create all four core tables with proper constraints, indexes, and a seed script that inserts realistic data (5 users, 20 campaigns, 1,000 recipients, ~15,000 campaign_recipient rows).

## Context

Sequelize CLI is configured via `.sequelizerc` in `packages/backend/`. All work goes inside `packages/backend/src/database/` and `packages/backend/src/models/`. The database runs via Docker Compose (`docker compose up postgres`). This task provides the data foundation for the TASK-003 backend API.

## Inputs
- `solutions.md` — domain model, index strategy, seed requirements
- `tasks/001-backend-monorepo-setup.md` — `.sequelizerc` config, directory structure

## Scope

- Sequelize database config (`src/database/config.js`).
- Sequelize CLI migration files (4 migrations, one per table).
- Sequelize model files (4 models: User, Campaign, Recipient, CampaignRecipient).
- Indexes defined both in migrations and on Sequelize model options.
- One seed file that inserts all required data using `bulkCreate`.
- `Sequelize` singleton instance exported from `src/database/sequelize.ts`.

## Out Of Scope

- API routes or Express middleware (TASK-003).
- Frontend code (TASK-004).

## Implementation Steps

### 1. Database Config

Create `packages/backend/src/database/config.js`:
```js
require('dotenv').config();

module.exports = {
  development: {
    url: process.env.DATABASE_URL,
    dialect: 'postgres',
    dialectOptions: { ssl: false },
    logging: false,
  },
  test: {
    url: process.env.DATABASE_URL || 'postgres://campaign_user:campaign_pass@localhost:5432/campaign_db_test',
    dialect: 'postgres',
    logging: false,
  },
  production: {
    url: process.env.DATABASE_URL,
    dialect: 'postgres',
    dialectOptions: { ssl: { rejectUnauthorized: false } },
    logging: false,
  },
};
```

Create `packages/backend/src/database/sequelize.ts`:
```ts
import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
dotenv.config();

const sequelize = new Sequelize(process.env.DATABASE_URL!, {
  dialect: 'postgres',
  logging: false,
  pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
});

export default sequelize;
```

### 2. Migrations

Create 4 migration files in `packages/backend/src/database/migrations/`. Prefix each with a timestamp (e.g., `20240101000001-create-users.js`).

**Migration 1 — create-users:**
```js
'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('users', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.literal('gen_random_uuid()'), primaryKey: true },
      email: { type: Sequelize.STRING(255), allowNull: false, unique: true },
      name: { type: Sequelize.STRING(255), allowNull: false },
      password_hash: { type: Sequelize.STRING(255), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('NOW()') },
    });
    await queryInterface.addIndex('users', ['email'], { unique: true, name: 'idx_users_email' });
    await queryInterface.addIndex('users', ['created_at'], { name: 'idx_users_created_at' });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('users');
  },
};
```

**Migration 2 — create-recipients:**
```js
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
```

**Migration 3 — create-campaigns:**
```js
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
    // Index scheduled_at for scheduler queries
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
```

**Migration 4 — create-campaign-recipients:**
```js
'use strict';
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
    // Index sent_at for time-range queries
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
```

### 3. Sequelize Models

Create `packages/backend/src/models/index.ts` — initializes all models and sets up associations.

Create `packages/backend/src/models/User.ts`:
```ts
import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../database/sequelize';

interface UserAttributes {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at?: Date;
}
type UserCreationAttributes = Optional<UserAttributes, 'id' | 'created_at'>;

class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  public id!: string;
  public email!: string;
  public name!: string;
  public password_hash!: string;
  public created_at!: Date;
}

User.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true, validate: { isEmail: true } },
  name: { type: DataTypes.STRING(255), allowNull: false },
  password_hash: { type: DataTypes.STRING(255), allowNull: false },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  sequelize,
  tableName: 'users',
  timestamps: false,
  underscored: true,
});

export default User;
```

Create `packages/backend/src/models/Recipient.ts`:
```ts
import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../database/sequelize';

interface RecipientAttributes {
  id: string;
  email: string;
  name: string;
  created_at?: Date;
}
type RecipientCreationAttributes = Optional<RecipientAttributes, 'id' | 'created_at'>;

class Recipient extends Model<RecipientAttributes, RecipientCreationAttributes> implements RecipientAttributes {
  public id!: string;
  public email!: string;
  public name!: string;
  public created_at!: Date;
}

Recipient.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true, validate: { isEmail: true } },
  name: { type: DataTypes.STRING(255), allowNull: false },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  sequelize,
  tableName: 'recipients',
  timestamps: false,
  underscored: true,
});

export default Recipient;
```

Create `packages/backend/src/models/Campaign.ts`:
```ts
import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../database/sequelize';

export type CampaignStatus = 'draft' | 'scheduled' | 'sending' | 'sent';

interface CampaignAttributes {
  id: string;
  name: string;
  subject: string;
  body: string;
  status: CampaignStatus;
  scheduled_at: Date | null;
  created_by: string;
  created_at?: Date;
  updated_at?: Date;
}
type CampaignCreationAttributes = Optional<CampaignAttributes, 'id' | 'status' | 'scheduled_at' | 'created_at' | 'updated_at'>;

class Campaign extends Model<CampaignAttributes, CampaignCreationAttributes> implements CampaignAttributes {
  public id!: string;
  public name!: string;
  public subject!: string;
  public body!: string;
  public status!: CampaignStatus;
  public scheduled_at!: Date | null;
  public created_by!: string;
  public created_at!: Date;
  public updated_at!: Date;
}

Campaign.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  subject: { type: DataTypes.STRING(500), allowNull: false },
  body: { type: DataTypes.TEXT, allowNull: false },
  status: {
    type: DataTypes.ENUM('draft', 'scheduled', 'sending', 'sent'),
    allowNull: false, defaultValue: 'draft',
  },
  scheduled_at: { type: DataTypes.DATE, allowNull: true },
  created_by: { type: DataTypes.UUID, allowNull: false },
  created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  updated_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  sequelize,
  tableName: 'campaigns',
  timestamps: false,
  underscored: true,
});

export default Campaign;
```

Create `packages/backend/src/models/CampaignRecipient.ts`:
```ts
import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../database/sequelize';

export type CRStatus = 'pending' | 'sent' | 'failed';

interface CRAttributes {
  campaign_id: string;
  recipient_id: string;
  status: CRStatus;
  sent_at: Date | null;
  opened_at: Date | null;
}
type CRCreationAttributes = Optional<CRAttributes, 'status' | 'sent_at' | 'opened_at'>;

class CampaignRecipient extends Model<CRAttributes, CRCreationAttributes> implements CRAttributes {
  public campaign_id!: string;
  public recipient_id!: string;
  public status!: CRStatus;
  public sent_at!: Date | null;
  public opened_at!: Date | null;
}

CampaignRecipient.init({
  campaign_id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
  recipient_id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
  status: {
    type: DataTypes.ENUM('pending', 'sent', 'failed'),
    allowNull: false, defaultValue: 'pending',
  },
  sent_at: { type: DataTypes.DATE, allowNull: true },
  opened_at: { type: DataTypes.DATE, allowNull: true },
}, {
  sequelize,
  tableName: 'campaign_recipients',
  timestamps: false,
  underscored: true,
});

export default CampaignRecipient;
```

Create `packages/backend/src/models/index.ts` — define associations:
```ts
import User from './User';
import Campaign from './Campaign';
import Recipient from './Recipient';
import CampaignRecipient from './CampaignRecipient';

// Associations
User.hasMany(Campaign, { foreignKey: 'created_by', as: 'campaigns' });
Campaign.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

Campaign.belongsToMany(Recipient, {
  through: CampaignRecipient, foreignKey: 'campaign_id', otherKey: 'recipient_id', as: 'recipients',
});
Recipient.belongsToMany(Campaign, {
  through: CampaignRecipient, foreignKey: 'recipient_id', otherKey: 'campaign_id', as: 'campaigns',
});

export { User, Campaign, Recipient, CampaignRecipient };
```

### 4. Seed File

Create `packages/backend/src/database/seeders/20240101000001-demo-data.js`:

The seeder must:
- Insert 5 users (bcrypt-hash passwords with cost 10).
- Insert 1,000 recipients with unique emails (e.g., `recipient_1@example.com` … `recipient_1000@example.com`).
- Insert 20 campaigns across the 5 users in varied statuses (5 draft, 5 scheduled, 5 sending, 5 sent).
- Insert campaign_recipients: for each campaign, attach 50 random recipients (~1,000 total rows). For `sent` campaigns, set random `sent` or `failed` status and `sent_at` timestamps.
- Use `bulkInsert` (raw SQL bulk insert) for performance.
- Include a `down` method that truncates all tables in reverse FK order.

Key seed logic:
```js
// Generate 1000 recipients
const recipients = Array.from({ length: 1000 }, (_, i) => ({
  id: uuidv4(),
  email: `recipient_${i + 1}@example.com`,
  name: `Recipient ${i + 1}`,
  created_at: new Date(),
}));
await queryInterface.bulkInsert('recipients', recipients);

// Generate campaign_recipients — 50 per campaign
for (const campaign of campaigns) {
  const shuffled = [...recipients].sort(() => Math.random() - 0.5).slice(0, 50);
  const rows = shuffled.map(r => ({
    campaign_id: campaign.id,
    recipient_id: r.id,
    status: campaign.status === 'sent' ? (Math.random() > 0.1 ? 'sent' : 'failed') : 'pending',
    sent_at: campaign.status === 'sent' ? new Date() : null,
    opened_at: null,
  }));
  await queryInterface.bulkInsert('campaign_recipients', rows);
}
```

### 5. Index Rationale Documentation

Add a comment block at the top of the campaign_recipients migration explaining index choices:
```
-- idx_cr_campaign_status: supports the stats aggregation query (GROUP BY campaign_id, COUNT by status)
-- idx_cr_recipient_id: supports reverse lookup (which campaigns a recipient appears in)
-- idx_cr_sent_at: partial index for time-range queries on sent records
-- idx_campaigns_created_by_status: supports paginated list filtered by user + status
```

## Acceptance Criteria

- [ ] `yarn workspace backend db:migrate` runs all 4 migrations without errors.
- [ ] `\d users` in psql shows correct columns, constraints, and indexes.
- [ ] `\d campaigns` shows `status` ENUM with 4 values, FK on `created_by`, and all 5 indexes.
- [ ] `\d campaign_recipients` shows composite PK and 3 indexes.
- [ ] `yarn workspace backend db:seed` inserts 5 users, 1,000 recipients, 20 campaigns, ~1,000 campaign_recipient rows (50 × 20).
- [ ] `EXPLAIN ANALYZE SELECT * FROM campaign_recipients WHERE campaign_id = $1;` shows Index Scan on `idx_cr_campaign_status`.
- [ ] All migration `down` functions cleanly drop tables without FK errors.

## Verification

```bash
# From repo root
docker compose up postgres -d
cd packages/backend && yarn install
yarn db:migrate
yarn db:seed
psql $DATABASE_URL -c "\d users"
psql $DATABASE_URL -c "\d campaigns"
psql $DATABASE_URL -c "\d campaign_recipients"
psql $DATABASE_URL -c "SELECT status, COUNT(*) FROM campaigns GROUP BY status;"
psql $DATABASE_URL -c "SELECT COUNT(*) FROM recipients;"
psql $DATABASE_URL -c "SELECT COUNT(*) FROM campaign_recipients;"
```

## Handoff Notes

- TASK-003 imports models from `src/models/index.ts`.
- The stats query in TASK-003 should use raw SQL via `sequelize.query` for aggregate performance, not ORM method chains.
- The `CampaignRecipient` model's composite PK means Sequelize `findOrCreate` won't work — use `upsert` or direct `create`/`update`.
- The `send` simulation in TASK-003 uses `CampaignRecipient.update()` in bulk with a loop or single SQL UPDATE with CASE WHEN for performance.

## Implementation Result

- Status: `completed`
- Implemented by: `Database Optimizer`
- Files changed:
  - `packages/backend/src/database/config.js`
  - `packages/backend/src/database/sequelize.ts`
  - `packages/backend/src/database/migrations/20240101000001-create-users.js`
  - `packages/backend/src/database/migrations/20240101000002-create-recipients.js`
  - `packages/backend/src/database/migrations/20240101000003-create-campaigns.js`
  - `packages/backend/src/database/migrations/20240101000004-create-campaign-recipients.js`
  - `packages/backend/src/models/User.ts`
  - `packages/backend/src/models/Recipient.ts`
  - `packages/backend/src/models/Campaign.ts`
  - `packages/backend/src/models/CampaignRecipient.ts`
  - `packages/backend/src/models/index.ts`
  - `packages/backend/src/database/seeders/20240101000001-demo-data.js`
- Verification:
  - All 4 migrations applied successfully via `sequelize-cli db:migrate`
  - `\d users` — correct columns, unique email index, created_at index
  - `\d campaigns` — ENUM status (4 values), FK on created_by, 5 indexes including composite and partial
  - `\d campaign_recipients` — composite PK, 3 indexes (idx_cr_campaign_status, idx_cr_recipient_id, idx_cr_sent_at partial)
  - Seed: 5 users, 1000 recipients, 20 campaigns (5 per status), 1000 campaign_recipient rows (50 × 20)
  - `EXPLAIN ANALYZE` on campaign_recipients confirmed `Bitmap Index Scan on idx_cr_campaign_status`
- Notes:
  - Local macOS PostgreSQL (PID 9067) intercepts `localhost:5432`; use host IP (`192.168.1.189:5432`) or run commands via `docker compose exec` when running migrations outside the container.
