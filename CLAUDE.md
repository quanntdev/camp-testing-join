# Claude Project Setting

## Claude Code Skills

Use the project-local Claude Code skill:

```text
/task-link-techlead-planner <project-file-path>
```

This reads a requirements/task file inside the project, asks Tech Lead to analyze it, creates `solutions.md`, then creates sequential `tasks/*.md` files labeled `Database`, `Backend`, or `Frontend`.

Use this project-local Claude Code skill to assign and execute one existing task:

```text
/task-techlead-assigner <task-file-path>
```

This reads one task file, lets Tech Lead decide the correct owner, updates the task frontmatter, then switches into that owner role and implements the task. It adds assignment and implementation result notes, and syncs `tasks/000-task-index.md` when present.

Use this project-local Claude Code skill to QA the implemented app:

```text
/solution-playwright-tester [app-url]
```

This reads `solutions.md`, acts as `QA Tester`, opens the app with Playwright, targets UI elements according to the required screens/actions, and creates `report.md` when bugs or blockers are found.

Use this project-local Claude Code skill to fix QA bugs by owner:

```text
/bug-owner-fixer [report.md] [BUG-001]
```

This reads `report.md`, lets Tech Lead classify each selected bug, then switches into `Backend Architect`, `Frontend Developer`, or `Database Optimizer` to implement the fix and update the report with verification results.

## Default Workflow For New Tasks

For every new product, feature, or codebase-generation task, execute this workflow sequentially. Do not skip ahead to implementation.

### 1. Tech Lead First

Activate `agents_docs/engineering-tech-lead.md`.

Create `solutions.md` at the project root before any design or code task is created.

`solutions.md` must include:

- Summary of user requirements.
- System-first optimal approach.
- Screen inventory.
- Detailed actions for every screen.
- Backend, frontend, database, performance, and security direction.
- Handoff notes for Designer.

### 2. Designer Second

Activate `agents_docs/design-ui-designer.md`.

Consume `solutions.md` and create:

- `design/design.md`
- `design/screens/*.md`
- `design/gemini-image-prompts.md`
- `design/image-generation-checklist.md`

Design requirements:

- Use Ant Design.
- Use one shared design frame across all screens.
- Define the number of design tasks based on the Tech Lead screen inventory.
- Use `skills/gemini-screen-image-generator` to write Gemini prompts for images for every required screen.

### 3. Task Generation Third

After design is complete, create a `tasks/` directory.

Generate task files in sequential execution order:

- `tasks/000-task-index.md`
- `tasks/001-database-*.md`
- `tasks/002-backend-*.md`
- `tasks/003-frontend-*.md`
- Continue numbering in exact execution order.

Each task must include:

- Owner agent: Database Optimizer, Backend Architect, or Frontend Developer.
- Objective.
- Inputs.
- Files/modules to create or edit.
- Step-by-step implementation instructions.
- Acceptance criteria.
- Verification commands.
- Dependencies on previous task IDs.

### 4. Database Task Rules

Database tasks must:

- Design PostgreSQL schema.
- Add appropriate indexes for joins, filters, sorting, pagination, and high-volume reads.
- Include migration strategy.
- Include scripts to fake 1,000,000 records for each table.
- Treat the system as a large-data problem by default.
- Require query-plan thinking and performance checks.

### 5. Backend Task Rules

Backend tasks must:

- Use Node.js.
- Optimize APIs for large data and efficient queries.
- Avoid N+1 patterns.
- Include validation, error handling, pagination, filtering, sorting, and security concerns.
- Follow the database contract instead of inventing data shapes ad hoc.

### 6. Frontend Task Rules

Frontend tasks must:

- Use React TypeScript.
- Follow the Ant Design shared frame from Designer.
- Keep code clean, typed, and componentized.
- Match the design outputs and screen action specs.
- Include loading, empty, error, and permission states where relevant.

### 7. Codebase Generation

Assume no codebase exists unless files prove otherwise.

When implementation starts, generate the codebase using:

- Backend: Node.js
- Frontend: React TypeScript
- Database: PostgreSQL
- UI: Ant Design

Implementation tasks must run sequentially in task-number order. Do not work on multiple tasks at the same time unless the user explicitly overrides this project rule.
