---
name: task-techlead-assigner
description: Read one project-local task file, analyze it as Tech Lead, assign it to the most appropriate owner among Database Optimizer, Backend Architect, and Frontend Developer, then execute the task as that owner. Use when the user provides a task file path and wants Tech Lead to route the work to Backend, Frontend, or Database and have that agent code the task immediately.
disable-model-invocation: true
allowed-tools: Read Write Edit MultiEdit Grep Glob LS Bash
---

# Task Tech Lead Assigner

Run this skill when the user invokes `/task-techlead-assigner <task-file-path>`.

The argument is one task file inside the current project, for example:

```text
/task-techlead-assigner tasks/003-backend-api.md
```

## Goal

Act as Tech Lead first. Read the task, decide which specialist should own it, update the task file so execution is unambiguous, then switch into the assigned owner role and implement the task.

## Role References

Read these files before assigning:

- `agents_docs/engineering-tech-lead.md`
- `agents_docs/engineering-database-optimizer.md`
- `agents_docs/engineering-backend-architect.md`
- `agents_docs/engineering-frontend-developer.md`

## Owner Options

Use exactly one owner:

- `Database Optimizer`
- `Backend Architect`
- `Frontend Developer`

Use exactly one label:

- `Database`
- `Backend`
- `Frontend`

## Assignment Rules

Assign `Database Optimizer` with label `Database` when the task is mainly about:

- PostgreSQL schema.
- Migrations.
- Indexes.
- Constraints.
- Seed/fake data.
- Query plans.
- Database performance.
- Data modeling.

Assign `Backend Architect` with label `Backend` when the task is mainly about:

- Node.js backend setup.
- Express/API routes.
- Controllers, services, repositories.
- Auth, validation, middleware.
- Query optimization in backend code.
- Tests for backend APIs.
- Infrastructure shared by backend and project setup when no better owner exists.

Assign `Frontend Developer` with label `Frontend` when the task is mainly about:

- React TypeScript screens.
- UI components.
- Routing.
- Forms, tables, modals, state management.
- Ant Design implementation.
- Frontend API integration.
- Frontend build and UX states.

If the task crosses multiple areas, choose the owner responsible for the first executable deliverable and add handoff notes for the next owner. Do not split the task unless the user explicitly asks.

## Workflow

1. Resolve `$ARGUMENTS` relative to the project root.
2. Read the task file.
3. Read role references.
4. Determine the best label and owner.
5. Update the task file frontmatter:
   - `label`
   - `owner`
   - keep `id`, `status`, and `depends_on` unless they are missing.
6. Add or replace an `## Tech Lead Assignment` section near the top of the task body.
7. If `tasks/000-task-index.md` exists, update the matching row's Label and Owner.
8. Switch to the assigned owner role and implement the task:
   - `Database Optimizer`: implement database files, migrations, indexes, seed data, query/performance checks.
   - `Backend Architect`: implement Node.js backend files, APIs, services, validation, middleware, tests, and backend setup.
   - `Frontend Developer`: implement React TypeScript UI, routing, components, state, API integration, and Ant Design screens.
9. Run the task's verification commands when feasible.
10. Update the task frontmatter `status`:
   - `completed` when implementation and verification pass.
   - `blocked` when required context or dependencies are missing.
   - `in_progress` only if work is partially done and cannot be safely completed in the current run.
11. Add or replace an `## Implementation Result` section in the task file.
12. If `tasks/000-task-index.md` exists and includes status data, sync it.
13. Report files changed, verification results, and any blockers.

## Tech Lead Assignment Section

Add this section after the task title:

```markdown
## Tech Lead Assignment

- Assigned label: `Backend`
- Assigned owner: `Backend Architect`
- Reason: This task primarily creates Node.js API routes, services, validation, and integration tests.
- Handoff notes:
  - Requires TASK-002 database migrations and models.
  - Frontend should consume the API contracts after this task is complete.
```

Use concise, concrete reasons. Mention dependencies and handoffs only when relevant.

## Implementation Result Section

Add this section near the end of the task file after implementation:

```markdown
## Implementation Result

- Status: `completed`
- Implemented by: `Backend Architect`
- Files changed:
  - `packages/backend/src/app.ts`
  - `packages/backend/src/routes/campaigns.ts`
- Verification:
  - `yarn workspace backend build` passed
  - `yarn workspace backend test` passed
- Notes:
  - Any remaining follow-up or blocker.
```

## Frontmatter Contract

Task frontmatter should look like:

```yaml
---
id: TASK-003
label: Backend
owner: Backend Architect
status: pending
depends_on: [TASK-001, TASK-002]
---
```

Preserve the existing task ID, status, and dependencies.

## Quality Checks

Before finishing:

- The task file has exactly one valid `label`.
- The task file has exactly one matching `owner`.
- The assignment section explains why this owner is correct.
- `tasks/000-task-index.md` matches the task file when an index exists.
- The assigned owner role was used for implementation.
- The implementation stays inside the task scope.
- Verification commands were run when available, or the reason they could not run is recorded.
- The task status reflects the real outcome.
