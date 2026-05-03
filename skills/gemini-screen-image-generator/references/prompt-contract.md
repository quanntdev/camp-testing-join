# Gemini Image Prompt Contract

Use this file when writing `design/gemini-image-prompts.md`.

## File Header

```markdown
# Gemini Image Prompts

Source documents:
- `solutions.md`
- `design/design.md`

Shared frame:
- App shell:
- Navigation:
- Page header:
- Content density:
- Ant Design theme:
- Accessibility notes:
```

## Per-Screen Section

```markdown
## [SCREEN-001] Screen Name

### Screen Summary
- Route:
- Purpose:
- User goal:
- Primary data:
- Primary action:
- Secondary actions:

### Visual Composition
- App shell:
- Header:
- Main content:
- Tables/forms/cards:
- Feedback states:

### Ant Design Components
- Layout:
- Menu:
- Breadcrumb:
- Button:
- Table:
- Form:
- Modal/Drawer:
- Tag:
- Pagination:

### Gemini Prompt
[One complete prompt that can be pasted into Gemini.]

### Negative Prompt
[Things Gemini should avoid.]

### Implementation Notes
- Frontend mapping:
- Data dependencies:
- Edge states:
```

## Checklist Section

End the file with:

```markdown
## Generation Checklist

- [ ] All screens use one shared frame.
- [ ] Every prompt includes Ant Design components.
- [ ] Every prompt includes page actions.
- [ ] Every prompt includes realistic non-sensitive data.
- [ ] Every prompt avoids marketing/hero treatment unless explicitly required.
- [ ] Every prompt can map to React TypeScript components.
```
