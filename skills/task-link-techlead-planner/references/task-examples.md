# Task Examples

## File Naming

Use lowercase, hyphenated names:

- `tasks/001-database-schema-and-indexes.md`
- `tasks/002-database-seed-million-records.md`
- `tasks/003-backend-api-contracts.md`
- `tasks/004-backend-query-optimized-services.md`
- `tasks/005-frontend-app-shell-and-routing.md`
- `tasks/006-frontend-screen-implementation.md`

## Database Task Example

```markdown
---
id: TASK-001
label: Database
owner: Database Optimizer
status: pending
depends_on: []
---

# TASK-001 - Database Schema And Indexes

## Objective
Design PostgreSQL schema, constraints, and indexes for the required domain.

## Acceptance Criteria
- Tables cover all required entities.
- Foreign keys are indexed.
- High-volume list queries have composite indexes.
- Migration plan is reversible.
```

## Backend Task Example

```markdown
---
id: TASK-003
label: Backend
owner: Backend Architect
status: pending
depends_on: [TASK-001]
---

# TASK-003 - Backend API Contracts

## Objective
Define Node.js API routes, request/response schemas, pagination, filtering, and error contracts.

## Acceptance Criteria
- API maps to the database model.
- Large list endpoints use cursor or indexed pagination.
- Validation and error responses are explicit.
```

## Frontend Task Example

```markdown
---
id: TASK-005
label: Frontend
owner: Frontend Developer
status: pending
depends_on: [TASK-003]
---

# TASK-005 - Frontend App Shell And Routing

## Objective
Build the React TypeScript app shell, routes, layout, and shared UI state.

## Acceptance Criteria
- Routes match `solutions.md`.
- Screens handle loading, empty, and error states.
- Components are typed and reusable.
```
