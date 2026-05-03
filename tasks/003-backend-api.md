---
id: TASK-003
label: Backend
owner: Backend Architect
status: completed
depends_on: [TASK-001, TASK-002]
---

# TASK-003 — Backend REST API Implementation

## Tech Lead Assignment

- Assigned label: `Backend`
- Assigned owner: `Backend Architect`
- Reason: This task implements Node.js Express routes, controllers, services, JWT middleware, Zod validation, and integration tests — pure backend API layer work.
- Handoff notes:
  - Requires TASK-001 monorepo scaffold and TASK-002 Sequelize models/migrations.
  - Frontend (TASK-004) consumes all `/api/...` endpoints defined here.
  - Send endpoint returns 202 immediately; frontend should poll status.

## Objective

Implement the full Express REST API for the Campaign Manager inside `packages/backend/src/`. Cover all endpoints from the requirements: auth, campaigns, recipients, stats, schedule, and async send simulation. Enforce all business rules in the service layer. Add JWT middleware, Zod validation, error handling, and at least 3 meaningful integration tests.

## Context

The Express app is in `packages/backend/`. Sequelize models and the DB instance are available from `src/models/index.ts`. The backend listens on port 4000. The frontend proxies `/api` → `localhost:4000`, so routes should be registered under the `/api` prefix or the app should prefix all routes with `/api`.

## Inputs
- `solutions.md` — API surface, business rules, domain model
- `tasks/002-database-schema.md` — model files, associations, DB config
- `tasks/001-backend-monorepo-setup.md` — project structure, `package.json` dependencies

## Scope

- `src/index.ts` — server entry point (connect DB, start server).
- `src/app.ts` — Express app factory (middleware registration, route mounting).
- `src/middleware/auth.ts` — JWT authentication middleware.
- `src/middleware/errorHandler.ts` — centralized error handler.
- `src/routes/` — one file per resource: `auth.ts`, `campaigns.ts`, `recipients.ts`.
- `src/controllers/` — one file per resource, thin, delegates to services.
- `src/services/` — business logic: `authService.ts`, `campaignService.ts`, `recipientService.ts`.
- `src/types/` — shared TypeScript interfaces.
- `src/__tests__/` — at least 3 integration test files.

## Out Of Scope

- Frontend code.
- Database migrations (TASK-002).
- Monorepo/Docker setup (TASK-001).

## Implementation Steps

### 1. Entry Point and App Factory

**`src/index.ts`:**
```ts
import dotenv from 'dotenv';
dotenv.config();
import sequelize from './database/sequelize';
import app from './app';

const PORT = process.env.PORT || 4000;

sequelize.authenticate()
  .then(() => {
    app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('DB connection failed', err);
    process.exit(1);
  });
```

**`src/app.ts`:**
```ts
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/auth';
import campaignRoutes from './routes/campaigns';
import recipientRoutes from './routes/recipients';
import { errorHandler } from './middleware/errorHandler';

const app = express();
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/recipients', recipientRoutes);

app.use(errorHandler);
export default app;
```

### 2. Auth Middleware

**`src/middleware/auth.ts`:**
```ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  userId?: string;
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token', code: 'UNAUTHORIZED' });
  }
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET!) as { userId: string };
    req.userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token', code: 'INVALID_TOKEN' });
  }
}
```

### 3. Error Handler

**`src/middleware/errorHandler.ts`:**
```ts
import { Request, Response, NextFunction } from 'express';

export class AppError extends Error {
  constructor(public statusCode: number, public code: string, message: string) {
    super(message);
  }
}

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message, code: err.code });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error', code: 'INTERNAL_ERROR' });
}
```

### 4. Auth Routes and Service

**`src/routes/auth.ts`** — POST /api/auth/register, POST /api/auth/login.

**`src/services/authService.ts`:**
```ts
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models';
import { AppError } from '../middleware/errorHandler';

export async function register(email: string, name: string, password: string) {
  const existing = await User.findOne({ where: { email } });
  if (existing) throw new AppError(409, 'EMAIL_TAKEN', 'Email already in use');
  const password_hash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, name, password_hash });
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: '7d' });
  return { token, user: { id: user.id, email: user.email, name: user.name } };
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ where: { email } });
  if (!user) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid email or password');
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: '7d' });
  return { token, user: { id: user.id, email: user.email, name: user.name } };
}
```

**Zod schemas for auth (in `src/routes/auth.ts`):**
```ts
import { z } from 'zod';
const registerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(255),
  password: z.string().min(6),
});
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
```

### 5. Campaign Routes and Service

**`src/routes/campaigns.ts`** — mount all campaign endpoints, all require `authenticate` except none. All routes use `authenticate` middleware.

**Endpoints and Zod schemas:**

```ts
// POST /api/campaigns
const createCampaignSchema = z.object({
  name: z.string().min(1).max(255),
  subject: z.string().min(1).max(500),
  body: z.string().min(1),
  recipientIds: z.array(z.string().uuid()).min(1),
});

// PATCH /api/campaigns/:id
const updateCampaignSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  subject: z.string().min(1).max(500).optional(),
  body: z.string().min(1).optional(),
  recipientIds: z.array(z.string().uuid()).min(1).optional(),
});

// POST /api/campaigns/:id/schedule
const scheduleSchema = z.object({
  scheduled_at: z.string().datetime().refine(v => new Date(v) > new Date(), {
    message: 'scheduled_at must be a future timestamp',
  }),
});
```

**`src/services/campaignService.ts`** — implement:

- `listCampaigns(userId, page, limit, status?)` — paginated, filtered by `created_by = userId`. Returns `{ data, total, page, limit }`. Use `Campaign.findAndCountAll`.
- `createCampaign(userId, data)` — create campaign, then `CampaignRecipient.bulkCreate` for each recipientId. Transaction recommended.
- `getCampaignById(userId, id)` — find campaign by id + created_by, include stats via raw query.
- `updateCampaign(userId, id, data)` — find campaign, assert status === 'draft', update fields. If `recipientIds` provided, delete existing CRs and insert new ones in a transaction.
- `deleteCampaign(userId, id)` — find campaign, assert status === 'draft', destroy.
- `scheduleCampaign(userId, id, scheduled_at)` — find campaign, assert status === 'draft', set scheduled_at and status = 'scheduled'.
- `sendCampaign(userId, id)` — find campaign, assert status === 'scheduled', set status = 'sending', then trigger async send simulation. Return 202 immediately.
- `getStats(userId, id)` — raw SQL aggregate query.

**Stats query (raw SQL for performance):**
```sql
SELECT
  COUNT(*) AS total,
  COUNT(*) FILTER (WHERE status = 'sent') AS sent,
  COUNT(*) FILTER (WHERE status = 'failed') AS failed,
  COUNT(*) FILTER (WHERE opened_at IS NOT NULL) AS opened
FROM campaign_recipients
WHERE campaign_id = :campaignId
```
Compute `open_rate = opened / total` and `send_rate = sent / total` in JS after query.

**Async send simulation:**
```ts
async function simulateSend(campaignId: string) {
  const recipients = await CampaignRecipient.findAll({ where: { campaign_id: campaignId } });
  for (const cr of recipients) {
    const status = Math.random() > 0.1 ? 'sent' : 'failed';
    await cr.update({ status, sent_at: new Date() });
    // Small delay to simulate async work
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  await Campaign.update({ status: 'sent', updated_at: new Date() }, { where: { id: campaignId } });
}
```
Call `simulateSend` without await in the route handler after setting status to 'sending'. Use `setImmediate` or `process.nextTick` to detach.

### 6. Recipient Routes and Service

**`src/routes/recipients.ts`** — GET /api/recipients (paginated), POST /api/recipients.

**Zod schema:**
```ts
const createRecipientSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(255),
});
```

**`src/services/recipientService.ts`:**
- `listRecipients(page, limit)` — `Recipient.findAndCountAll` with offset/limit.
- `createRecipient(email, name)` — check uniqueness, throw 409 if taken.

### 7. Response Shapes

Standardize all responses:
```ts
// Success list
{ data: [...], total: 100, page: 1, limit: 20 }

// Success single
{ data: { ... } }

// Error
{ error: "message", code: "ERROR_CODE" }
```

### 8. Integration Tests

Create at least 3 test files in `packages/backend/src/__tests__/`:

**`auth.test.ts`** — Tests:
1. `POST /api/auth/register` with valid data returns 201 + token.
2. `POST /api/auth/register` with duplicate email returns 409.
3. `POST /api/auth/login` with wrong password returns 401.

**`campaigns.test.ts`** — Tests:
1. `POST /api/campaigns` creates a campaign and returns 201 with recipientIds.
2. `PATCH /api/campaigns/:id` returns 403/400 when campaign is not draft.
3. `DELETE /api/campaigns/:id` on a scheduled campaign returns 400.
4. `POST /api/campaigns/:id/schedule` with a past `scheduled_at` returns 400.
5. `POST /api/campaigns/:id/send` sets status to 'sending' and returns 202.

**`stats.test.ts`** — Tests:
1. `GET /api/campaigns/:id/stats` returns correct shape `{ total, sent, failed, opened, open_rate, send_rate }`.
2. Stats values are accurate for a campaign with known recipient data.

**Test setup:**
- Use `supertest` against the Express `app` (not a live server).
- Before each test suite: run migrations against a test DB (`campaign_db_test`), seed minimal data.
- After each suite: truncate tables.
- Set `NODE_ENV=test` to use test DB config.

**`src/__tests__/setup.ts`:**
```ts
import sequelize from '../database/sequelize';
import { User, Campaign, Recipient, CampaignRecipient } from '../models';

export async function resetDb() {
  await CampaignRecipient.destroy({ where: {}, truncate: true, cascade: true });
  await Campaign.destroy({ where: {}, truncate: true, cascade: true });
  await Recipient.destroy({ where: {}, truncate: true, cascade: true });
  await User.destroy({ where: {}, truncate: true, cascade: true });
}
```

## Acceptance Criteria

- [ ] `yarn workspace backend dev` starts without errors on port 4000.
- [ ] `POST /api/auth/register` → 201 with `{ token, user }`.
- [ ] `POST /api/auth/login` → 200 with `{ token, user }`.
- [ ] Authenticated `GET /api/campaigns` → 200 with paginated list.
- [ ] `POST /api/campaigns` with valid body → 201.
- [ ] `PATCH /api/campaigns/:id` on a non-draft → 400 with code `CAMPAIGN_NOT_DRAFT`.
- [ ] `DELETE /api/campaigns/:id` on a non-draft → 400.
- [ ] `POST /api/campaigns/:id/schedule` with past timestamp → 400.
- [ ] `POST /api/campaigns/:id/send` on a scheduled campaign → 202, campaign status becomes 'sending' immediately.
- [ ] `GET /api/campaigns/:id/stats` → `{ total, sent, failed, opened, open_rate, send_rate }`.
- [ ] `yarn workspace backend test` — all tests pass.
- [ ] No unauthenticated access to protected routes (returns 401).

## Verification

```bash
cd packages/backend
yarn dev &
# Register
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","name":"Test User","password":"password123"}'
# Login
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}' | jq -r '.token')
# List campaigns
curl http://localhost:4000/api/campaigns \
  -H "Authorization: Bearer $TOKEN"
# Run tests
yarn test
```

## Handoff Notes

- Frontend (TASK-004) calls all endpoints under `/api/...` via Vite proxy.
- The send endpoint returns 202 immediately — the frontend should poll `GET /campaigns/:id` or `GET /campaigns/:id/stats` to detect when status changes from 'sending' to 'sent'.
- JWT payload shape: `{ userId: string }`.
- All paginated list endpoints accept `?page=1&limit=20` query params.
- Campaign list accepts optional `?status=draft|scheduled|sending|sent` filter.

## Implementation Result

- Status: `completed`
- Implemented by: `Backend Architect`
- Files changed:
  - `packages/backend/src/index.ts`
  - `packages/backend/src/app.ts`
  - `packages/backend/src/database/sequelize.ts` (added test DB URL switching)
  - `packages/backend/src/middleware/auth.ts`
  - `packages/backend/src/middleware/errorHandler.ts`
  - `packages/backend/src/services/authService.ts`
  - `packages/backend/src/services/campaignService.ts`
  - `packages/backend/src/services/recipientService.ts`
  - `packages/backend/src/controllers/authController.ts`
  - `packages/backend/src/controllers/campaignController.ts`
  - `packages/backend/src/controllers/recipientController.ts`
  - `packages/backend/src/routes/auth.ts`
  - `packages/backend/src/routes/campaigns.ts`
  - `packages/backend/src/routes/recipients.ts`
  - `packages/backend/src/__tests__/setup.ts`
  - `packages/backend/src/__tests__/jestEnv.ts`
  - `packages/backend/src/__tests__/auth.test.ts`
  - `packages/backend/src/__tests__/campaigns.test.ts`
  - `packages/backend/src/__tests__/stats.test.ts`
  - `packages/backend/jest.config.js`
- Verification:
  - `npx tsc --noEmit` — passed (0 errors)
  - `npx jest --runInBand` — 13/13 tests passed across 3 test suites
- Notes:
  - `simulateSend` fires via `setImmediate` and logs a benign connection error in tests when the DB pool closes before the background task finishes — expected, not a bug.
  - Test DB `campaign_db_test` must exist with migrations applied before running tests.
