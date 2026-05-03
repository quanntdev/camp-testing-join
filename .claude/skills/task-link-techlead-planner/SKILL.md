---
name: task-link-techlead-planner
description: Analyze a project-local task file through the Tech Lead workflow, then create solutions.md and sequential task files labeled for Database, Backend, and Frontend owners. Use when the user provides a file path or project-local file link to tasks or requirements and wants technical analysis plus implementation task breakdown, without starting coding yet.
disable-model-invocation: true
allowed-tools: Read Write Edit MultiEdit Glob Grep LS Bash
---

# Task Link Tech Lead Planner

Run this skill when the user invokes `/task-link-techlead-planner <project-file-path>`.

The argument is a file path inside the current project, not an external URL.

## Input

Use `$ARGUMENTS` as the project-local task file path.

Accept:

- Relative file paths, such as `docs/task.md`, `tasks/source.md`, or `requirements/prd.md`.
- Absolute file paths inside the current project.
- Markdown file links that point to files inside the current project.

Reject external URLs. Ask the user for a project-local file path instead.

## Role References

Read these project agent docs before planning:

- `agents_docs/engineering-tech-lead.md`
- `agents_docs/engineering-database-optimizer.md`
- `agents_docs/engineering-backend-architect.md`
- `agents_docs/engineering-frontend-developer.md`

Use Tech Lead as the planning role. Use Database, Backend, and Frontend as task labels and owner boundaries.

## Workflow

1. Resolve `$ARGUMENTS` relative to the project root.
2. Read the referenced local file.
3. Extract requirements, constraints, user flows, data needs, API needs, UI needs, acceptance criteria, and open questions.
4. Create or replace `solutions.md`.
5. Create `tasks/` if it does not exist.
6. Create or replace `tasks/000-task-index.md`.
7. Create sequential task files labeled exactly one of:
   - `Database`
   - `Backend`
   - `Frontend`
8. Stop after planning artifacts are created. Do not implement code.

## `solutions.md` Contract

```markdown
# Solution Plan

## Source
- Project file:
- Retrieved at:
- Confidence:

## Requirement Summary

## Goals

## Non-Goals

## Assumptions

## Open Questions

## Recommended System Approach
- Database:
- Backend:
- Frontend:
- Performance:
- Security:
- Observability:

## User Flows And Screens
| ID | Screen/Flow | Purpose | Actions | Data Needed |
|----|-------------|---------|---------|-------------|

## Data Model Direction

## API Direction

## Frontend Direction

## Risks And Tradeoffs

## Task Breakdown Strategy
```

## Task File Contract

Every task file must use this structure:

```markdown
---
id: TASK-001
label: Database
owner: Database Optimizer
status: pending
depends_on: []
---

# TASK-001 - Task Title

## Objective

## Context

## Inputs
- `solutions.md`
- Source project file
- Previous task outputs, if any

## Scope

## Out Of Scope

## Implementation Steps

## Acceptance Criteria

## Verification

## Handoff Notes
```

## Task Index Contract

Create `tasks/000-task-index.md`:

```markdown
# Task Index

## Source
- Project file:

## Execution Rule
Tasks must be executed sequentially in numeric order.

## Tasks
| Order | Task ID | Label | Owner | File | Depends On |
|-------|---------|-------|-------|------|------------|
```

## Labeling Rules

Use `Database` for PostgreSQL schema, indexes, constraints, migrations, seed data, query-plan checks, and large-data performance.

Use `Backend` for Node.js API contracts, services, validation, auth, pagination, filtering, sorting, optimized queries, and PostgreSQL integration.

Use `Frontend` for React TypeScript screens, components, routes, tables, forms, UI state, backend API integration, and clean component structure.

## Default Assumptions

Unless the source file says otherwise:

- Backend: Node.js.
- Frontend: React TypeScript.
- Database: PostgreSQL.
- UI library: Ant Design if UI is needed.
- Execution: sequential task order.
- Planning first, coding later.

## Quality Checks

Before finishing:

- `solutions.md` exists.
- `tasks/000-task-index.md` exists.
- Every task has exactly one allowed label.
- Every task has an owner matching its label.
- Dependencies only point to earlier task IDs.
- Task order moves from database foundation to backend APIs to frontend UI.
- Open questions are captured instead of silently guessed when they affect architecture.

## Examples

Read `references/task-examples.md` when concrete examples are needed.
