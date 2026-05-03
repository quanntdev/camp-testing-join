---
name: task-link-techlead-planner
description: Analyze a project-local task file through the Tech Lead workflow, then create solutions.md and sequential task files labeled for Database, Backend, and Frontend owners. Use when the user provides a file path or project-local file link to tasks or requirements and wants technical analysis plus implementation task breakdown, without starting coding yet.
---

# Task Link Tech Lead Planner

## Overview

Use this skill when the user gives a project-local file path or file link to a task, PRD, markdown document, or requirements file and asks for Tech Lead analysis plus task generation. The output is planning artifacts only: `solutions.md` and `tasks/*.md`.

Do not implement code while using this skill unless the user explicitly asks to start a task after planning is complete.

## Inputs

Accept only project-local task sources:

- Relative file path, such as `docs/task.md`, `tasks/source.md`, or `requirements/prd.md`.
- Absolute file path inside the current project.
- Markdown link pointing to a file inside the current project.
- A pasted task body only when the referenced project file is missing or unreadable.

Do not browse external URLs for this skill. If the provided value is an external URL, ask the user to provide the project-local file path instead.

If the local file cannot be read, ask the user to confirm the path or paste the content. If partial content is available, continue and mark missing context in `solutions.md`.

## Required Agents

Use the project agents as role references:

- Tech Lead: `agents_docs/engineering-tech-lead.md`
- Database: `agents_docs/engineering-database-optimizer.md`
- Backend: `agents_docs/engineering-backend-architect.md`
- Frontend: `agents_docs/engineering-frontend-developer.md`

The Tech Lead owns analysis and task decomposition. Database, Backend, and Frontend are labels for generated task ownership unless implementation is explicitly requested.

## Workflow

1. Resolve the provided file link relative to the project root.
2. Read the linked local task content.
3. Extract the actual requirements, constraints, user flows, data needs, API needs, UI needs, acceptance criteria, and open questions.
4. Activate the Tech Lead role and create `solutions.md`.
5. Create `tasks/` if it does not exist.
6. Create `tasks/000-task-index.md`.
7. Create sequential task files with owner labels:
   - `tasks/001-database-*.md`
   - `tasks/002-backend-*.md`
   - `tasks/003-frontend-*.md`
   - Continue in dependency order.
8. Do not create parallel work items unless the source task explicitly requires parallelization.
9. Stop after planning artifacts are complete and report the generated files.

## `solutions.md` Contract

Write `solutions.md` at the project root with this structure:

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
- Source task link/content
- Previous task outputs, if any

## Scope

## Out Of Scope

## Implementation Steps

## Acceptance Criteria

## Verification

## Handoff Notes
```

Allowed labels:

- `Database`
- `Backend`
- `Frontend`

Use exactly one label per task. If work crosses boundaries, split it into multiple sequential tasks.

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

Use `Database` for:

- PostgreSQL schema design.
- Indexes, constraints, migrations.
- Seed/fake data strategy.
- Query-plan and large-data performance concerns.

Use `Backend` for:

- Node.js API design and implementation tasks.
- Validation, auth, pagination, filtering, sorting.
- Query optimization at service/repository level.
- Integration with PostgreSQL.

Use `Frontend` for:

- React TypeScript screens and components.
- UI state, forms, tables, actions, routing.
- Integration with backend APIs.
- Clean component structure and design consistency.

## Default Technical Assumptions

Unless the linked task says otherwise:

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
- The task order is executable from database foundation to backend APIs to frontend UI.
- Open questions are captured instead of silently guessed when they affect architecture.

## References

Read `references/task-examples.md` when you need concrete examples for task labels and file naming.
