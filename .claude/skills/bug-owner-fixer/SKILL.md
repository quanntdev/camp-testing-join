---
name: bug-owner-fixer
description: Read report.md or a selected bug, classify each bug by owner, then fix it as Backend Architect, Frontend Developer, or Database Optimizer. Use when QA has found bugs and the user wants the responsible backend, frontend, or database developer to implement fixes and verify them.
disable-model-invocation: true
allowed-tools: Read Write Edit MultiEdit Grep Glob LS Bash
---

# Bug Owner Fixer

Run this skill when the user invokes:

```text
/bug-owner-fixer
```

Optional arguments:

```text
/bug-owner-fixer report.md
/bug-owner-fixer BUG-001
/bug-owner-fixer report.md BUG-001
```

## Goal

Read QA bugs, assign each bug to the correct owner, fix the bug as that owner, run verification, and update the report with fix results.

## Inputs

- Default report file: `report.md`
- Optional bug id: only fix the matching bug, such as `BUG-001`
- Optional explicit report path: use that report instead of `report.md`

If no report exists, stop and ask the user to run `/solution-playwright-tester` first or provide the report path.

## Role References

Read these files before fixing:

- `agents_docs/engineering-tech-lead.md`
- `agents_docs/engineering-backend-architect.md`
- `agents_docs/engineering-frontend-developer.md`
- `agents_docs/engineering-database-optimizer.md`

Read when present:

- `solutions.md`
- `tasks/000-task-index.md`
- relevant task files under `tasks/`

## Owner Routing

Use QA's `Suggested owner` when it is clearly correct. Otherwise, Tech Lead must classify the bug.

Route to `Frontend Developer` for:

- UI rendering bugs.
- Wrong route/page behavior.
- Form interaction or client validation bugs.
- Table/filter/sort display bugs.
- Ant Design layout/state issues.
- Frontend API integration or display mapping bugs.

Route to `Backend Architect` for:

- API status, request, response, auth, validation, or business rule bugs.
- Server errors.
- Incorrect pagination/filtering/sorting from API.
- Missing endpoint behavior.
- Integration tests that should cover API behavior.

Route to `Database Optimizer` for:

- Schema/constraint bugs.
- Migration issues.
- Seed data issues.
- Persistence bugs caused by data model.
- Query performance or index issues.

If ownership is ambiguous, inspect the code path and pick the smallest responsible owner. Do not assign the same bug to multiple owners unless a single-owner fix is impossible.

## Workflow

1. Resolve arguments:
   - report path
   - optional bug id
2. Read the report.
3. Read `solutions.md` and relevant task files for expected behavior.
4. For each selected bug:
   - confirm expected vs actual behavior
   - classify owner
   - add or update a `Fix Owner` note in `report.md`
5. Switch into the selected owner role.
6. Implement the fix in the smallest safe scope.
7. Add or update tests when appropriate:
   - Backend bugs: API/unit/integration tests.
   - Frontend bugs: component/UI test if harness exists, otherwise Playwright/manual verification.
   - Database bugs: migration/model/seed verification.
8. Run relevant verification commands.
9. Update `report.md` with fix status.
10. If verification fails, leave the bug as `in_progress` or `blocked` with the exact failure.
11. Report changed files and verification results.

## Report Update Contract

For each bug fixed, add or update this section inside the bug:

```markdown
#### Fix Result
- Status: fixed | in_progress | blocked
- Fixed by: Backend Architect | Frontend Developer | Database Optimizer
- Files changed:
  - `path/to/file`
- Verification:
  - `command` passed
- Notes:
  - Any remaining risk or follow-up.
```

If the bug is not actually fixed, do not mark it fixed.

## Verification Rules

Run the smallest relevant verification first:

- Backend:
  - `yarn workspace backend build`
  - `yarn workspace backend test`
- Frontend:
  - `yarn workspace frontend build`
  - Playwright scenario for the bug when available
- Database:
  - migration command
  - seed command
  - targeted query/check

If commands differ in the project, inspect package scripts and use the project-native commands.

## Quality Checks

Before finishing:

- Every selected bug has a clear owner.
- Fixes are limited to selected bug scope.
- `report.md` records fix result.
- Verification was run or the blocker is documented.
- No unrelated refactors were made.
