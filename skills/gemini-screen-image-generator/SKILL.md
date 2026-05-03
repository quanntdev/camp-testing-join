---
name: gemini-screen-image-generator
description: Generate consistent Gemini image prompts and screen mockup briefs from Tech Lead and Designer screen specifications. Use when a task needs product UI images, Ant Design screen concepts, shared design frames, visual references for React TypeScript implementation, or image-generation prompts for dashboard/admin/SaaS application screens.
---

# Gemini Screen Image Generator

## Overview

Use this skill after the Tech Lead has produced `solutions.md` and the Designer has defined the screen list, shared frame, Ant Design direction, and user actions. The skill turns those inputs into Gemini-ready image prompts and implementation-facing visual briefs for every required screen.

## Required Inputs

Read these files when they exist:

- `solutions.md`: Tech Lead summary, system direction, screen inventory, and action requirements.
- `design/design.md`: Designer's design system, Ant Design usage, shared layout frame, and screen specs.
- `design/screens/*.md`: One detailed brief per screen, if present.

If a required input is missing, create the missing brief from the user request before writing Gemini prompts.

## Output Files

Create or update:

- `design/gemini-image-prompts.md`: all Gemini prompts, grouped by screen.
- `design/image-generation-checklist.md`: ordered checklist for generating and reviewing images.

Do not generate bitmap images directly unless the user explicitly asks for actual image creation. Default to producing high-quality Gemini prompts that the user or another tool can run.

## Workflow

1. Extract screen inventory from `solutions.md` and `design/design.md`.
2. Confirm the shared design frame:
   - Ant Design components and layout conventions.
   - Navigation model, sidebar/header/footer rules, content width, table density, forms, modals, empty states, loading states, error states.
   - Reusable visual language across all screens.
3. Write one Gemini prompt per screen.
4. Include screen actions in the prompt so generated images show the right UI affordances.
5. Keep prompts implementation-friendly: tables, filters, forms, drawers, cards, status tags, charts, and navigation must map cleanly to React TypeScript + Ant Design.
6. Keep the visual system consistent across all prompts. Use the same frame, palette, spacing, typography, density, and component treatment unless the Designer explicitly defines a variant.

## Prompt Rules

- Generate desktop-first application screens unless the Designer asks for mobile.
- Use a single shared frame for all screens: app shell, sidebar, top bar, content area, and page header.
- Use Ant Design visual conventions: clean enterprise UI, compact but readable tables, clear forms, status tags, cards only for repeated items or framed tools.
- Avoid marketing hero layouts, decorative gradients, or illustration-heavy screens for operational SaaS/admin tools.
- Include realistic business data, but never include real secrets, credentials, or personal data.
- Preserve clear hierarchy: page title, primary action, secondary actions, filters/search, content, pagination, and feedback states.
- Include accessibility cues: sufficient contrast, visible focus states where relevant, readable font sizes, and non-color-only status meaning.

## Gemini Prompt Template

Use this structure for every screen:

```markdown
## [Screen ID] - [Screen Name]

### Implementation Brief
- Route:
- Purpose:
- Primary user:
- Main actions:
- Core Ant Design components:
- Data shown:
- States to represent:

### Gemini Prompt
Create a high-fidelity desktop web application screen for [screen name].
Use a consistent enterprise SaaS app shell with [shared frame details].
Use Ant Design style components: [component list].
The screen must show [data/actions/states].
Visual direction: [palette, density, typography, spacing].
Make the UI production-ready, clean, accessible, and suitable for direct React TypeScript implementation.
Do not create a marketing landing page, decorative illustration, or abstract mockup.

### Negative Prompt
Avoid: dark blurred backgrounds, oversized hero sections, decorative gradients, unrealistic data, mobile layout unless requested, non-Ant components, overlapping text, unreadable tables.
```

## Review Criteria

Before finishing, verify:

- Every screen from the Tech Lead/Designer appears in `design/gemini-image-prompts.md`.
- Every prompt uses the same design frame.
- Every screen includes its required actions and states.
- Prompts are specific enough for Gemini to produce usable UI references.
- Generated visual intent can be implemented with React TypeScript and Ant Design without inventing a second design system.

## References

Read `references/prompt-contract.md` for the required `design/gemini-image-prompts.md` structure when exact output formatting matters.
