# Task Index

## Source
- Project file: `tasks/full-task.md`

## Execution Rule
Tasks must be executed sequentially in numeric order. Do not start a task until all tasks it depends on are complete.

## Tasks

| Order | Task ID  | Label    | Owner              | File                                  | Depends On      |
|-------|----------|----------|--------------------|---------------------------------------|-----------------|
| 1     | TASK-001 ✅ | Backend  | Backend Architect  | tasks/001-backend-monorepo-setup.md   | []              |
| 2     | TASK-002 ✅ | Database | Database Optimizer | tasks/002-database-schema.md          | [TASK-001]      |
| 3     | TASK-003 ✅ | Backend  | Backend Architect  | tasks/003-backend-api.md              | [TASK-001, TASK-002] |
| 4     | TASK-004 ✅ | Frontend | Frontend Developer | tasks/004-frontend-ui.md              | [TASK-001, TASK-003] |

## Summary

- **TASK-001** scaffolds the yarn-workspace monorepo, docker-compose, and package skeletons for backend and frontend.
- **TASK-002** defines the PostgreSQL schema via Sequelize models and CLI migrations, adds all indexes, and seeds 1,000+ records.
- **TASK-003** implements the full Express REST API: auth, campaigns, recipients, business rules, and 3+ integration tests.
- **TASK-004** builds the React TypeScript frontend: Login, Register, Campaign List, Create Campaign, and Campaign Detail pages using Ant Design, React Query, and Zustand.
