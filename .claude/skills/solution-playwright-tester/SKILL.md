---
name: solution-playwright-tester
description: Read solutions.md, run Playwright-based QA against the implemented app, target UI elements according to required screens and actions, and create report.md when bugs are found. Use when the user wants a tester agent to validate the product after development or before acceptance.
disable-model-invocation: true
allowed-tools: Read Write Edit MultiEdit Grep Glob LS Bash
---

# Solution Playwright Tester

Run this skill when the user invokes:

```text
/solution-playwright-tester
```

Optional argument:

```text
/solution-playwright-tester http://localhost:5173
```

If `$ARGUMENTS` is provided, treat it as the app URL. If not provided, discover the likely dev URL from running servers, package scripts, or common defaults.

## Goal

Act as `QA Tester`. Read `solutions.md`, open the app with Playwright, test the required screens and actions, and create `report.md` if bugs are found.

Do not fix bugs while using this skill unless the user explicitly asks for fixes after the report.

## Required Role Reference

Read:

- `agents_docs/engineering-qa-tester.md`

Also read when present:

- `solutions.md`
- `tasks/000-task-index.md`
- `tasks/*.md` only when needed to clarify expected behavior

If `solutions.md` is missing, stop and ask the user to generate it first.

## Workflow

1. Read `solutions.md`.
2. Extract:
   - required screens/routes
   - user flows
   - actions per screen
   - validation rules
   - empty/loading/error states
   - expected data behavior
3. Determine app URL:
   - use `$ARGUMENTS` if present
   - otherwise inspect project scripts and running processes
   - if no app is running, start the appropriate dev server when feasible
4. Use Playwright to open the app.
5. Target elements based on `solutions.md`:
   - prefer `getByRole`
   - then `getByLabel`
   - then `getByPlaceholder`
   - then stable text or `data-testid`
6. Execute scenarios in requirement order.
7. Record pass/fail/blocker results.
8. If bugs exist, create or replace `report.md`.
9. If no bugs exist, do not create `report.md`; report that QA found no issues and list tested scenarios.

## Playwright Execution Guidance

Prefer a lightweight Playwright script when the project has no test harness yet.

Suggested temporary script path:

```text
tmp/qa-playwright-check.ts
```

The script should:

- launch Chromium
- navigate to the app URL
- assert required screen elements
- perform required actions
- log scenario results
- save screenshots for failed scenarios under `tmp/qa-artifacts/`

If the project already has Playwright configured, use the project test setup instead of creating a temporary script.

## Scenario Template

For each requirement, test:

```markdown
## Scenario
- ID:
- Requirement:
- Route/screen:
- Steps:
- Expected:
- Selector strategy:
- Result: pass | fail | blocked
- Evidence:
```

## `report.md` Contract

Create `report.md` only when bugs or blockers exist:

```markdown
# QA Report

## Source
- Solution file: `solutions.md`
- Tested URL:
- Tested at:
- Tester: `QA Tester`

## Summary
- Total scenarios:
- Passed:
- Failed:
- Blocked:

## Bugs

### BUG-001 - Bug Title
- Severity: Critical | High | Medium | Low
- Requirement:
- Expected:
- Actual:
- Steps to reproduce:
- Evidence:
- Suspected area:
- Suggested owner: Backend | Frontend | Database

## Blockers

## Passed Scenarios

## Notes
```

## Bug Rules

- Every bug must cite the exact requirement or expected behavior from `solutions.md`.
- Every bug must include reproduction steps.
- Every bug must include expected vs actual behavior.
- Include screenshot/video/log paths when generated.
- Assign a suggested owner:
  - `Frontend` for UI, routing, form, state, accessibility, layout, client validation, API integration display issues.
  - `Backend` for API response, auth, validation, data mutation, server error, pagination/filtering/sorting behavior.
  - `Database` for schema, constraints, seed data, query performance, or incorrect persistence behavior.

## Quality Checks

Before finishing:

- `solutions.md` was read.
- Playwright opened the target app, or the blocker is documented.
- Tests target elements based on solution requirements.
- `report.md` exists when bugs or blockers exist.
- `report.md` does not exist solely for a successful run unless the user asks for a full report.
- No implementation fixes were made.
