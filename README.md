# Mini Campaign Manager

A full-stack email campaign management app — create campaigns, manage recipients, track delivery status.

**Stack:** Node.js · Express · PostgreSQL 16 · React 18 · TypeScript · Ant Design · Docker

---

## Local Setup

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose v2+
- Node.js 20+ and Yarn 1.x (only needed for seed data)

### 1. Clone and start

```bash
git clone <repo-url>
cd trail
docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:4000 |
| PostgreSQL | localhost:5433 |

### 2. Configure environment

The backend reads from `packages/backend/.env`. A working default is already committed:

```env
DATABASE_URL=postgres://campaign_user:campaign_pass@localhost:5433/campaign_db
JWT_SECRET=your_jwt_secret_here
PORT=4000
NODE_ENV=development
```

> **Port note:** PostgreSQL is mapped to `5433` to avoid conflicts with a local Postgres installation. Change to `5432` in both `docker-compose.yml` and `.env` if you have no local Postgres running.

### 3. Run migrations

```bash
yarn install
cd packages/backend
npx sequelize-cli db:migrate
```

That's it — open http://localhost:3000 and log in.

---

## Seed Data

Load realistic demo data with one command:

```bash
cd packages/backend
npx sequelize-cli db:seed:all
```

This inserts:

| Data | Count |
|---|---|
| Users | 5 |
| Recipients | 1,000 |
| Campaigns | 1,000 (250 per status) |
| Campaign–recipient rows | 10,000 |

**Demo login:**
```
Email:    user1@example.com
Password: password123
```

To reset and re-seed:

```bash
npx sequelize-cli db:seed:undo:all
npx sequelize-cli db:seed:all
```

---

## Development Mode (hot-reload)

If you prefer local hot-reload instead of Docker for the app:

```bash
# Terminal 1 — database only
docker compose up -d postgres

# Terminal 2 — backend
yarn dev:backend        # http://localhost:4000

# Terminal 3 — frontend
yarn dev:frontend       # http://localhost:5173
```

---

## How I Used Claude Code

This project was built end-to-end using Claude Code's multi-agent workflow. Rather than prompting a single AI, the work was split across specialized agents — each with a defined role, scope, and handoff contract.

### The agent team

| Agent | Role |
|---|---|
| **Tech Lead** | Analyzed requirements, produced `solutions.md`, defined the task list |
| **Designer** | Created screen specs, Ant Design layout, and image prompts |
| **Database Optimizer** | Designed PostgreSQL schema, migrations, indexes, and seed data |
| **Backend Architect** | Built Express API, auth, validation, pagination, and tests |
| **Frontend Developer** | Implemented React TypeScript UI with Ant Design |
| **QA Tester** | Ran Playwright tests, filed `report.md` with bugs and severity |

### The workflow

```
/task-link-techlead-planner req/full-task.md
    → Tech Lead reads requirements
    → creates solutions.md
    → generates tasks/001..004.md

/task-techlead-assigner tasks/001-database-schema.md
/task-techlead-assigner tasks/002-backend-monorepo-setup.md
/task-techlead-assigner tasks/003-backend-api.md
/task-techlead-assigner tasks/004-frontend-ui.md
    → Tech Lead assigns each task to the right owner
    → owner agent implements and verifies the task
    → task status updated to completed / blocked

/solution-playwright-tester http://localhost:5173
    → QA Tester opens the app with Playwright
    → tests every screen and flow from solutions.md
    → writes report.md with bugs, severity, and reproduction steps

/bug-owner-fixer report.md
    → Tech Lead classifies each bug by owner
    → owner agent implements the fix
    → report.md updated with fix status
```

### Why this approach works

- Each agent only sees its own scope — no context bleed between roles.
- `solutions.md` acts as the single source of truth shared across all agents.
- Tasks run sequentially; each one declares its dependencies explicitly.
- QA is independent — the tester never wrote the code it tests.

All agent role definitions live in `agents_docs/`. All skill definitions live in `.claude/skills/`.
