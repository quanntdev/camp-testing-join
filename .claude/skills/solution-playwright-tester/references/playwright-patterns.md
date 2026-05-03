# Playwright Patterns

Prefer robust selectors:

```ts
await page.getByRole('button', { name: /create/i }).click();
await page.getByLabel(/email/i).fill('qa@example.com');
await page.getByPlaceholder(/search/i).fill('campaign');
await expect(page.getByRole('heading', { name: /campaigns/i })).toBeVisible();
```

Avoid brittle selectors:

```ts
await page.locator('.ant-btn-primary').click();
await page.locator('div > div:nth-child(3)').click();
```

Capture evidence:

```ts
await page.screenshot({ path: 'tmp/qa-artifacts/BUG-001.png', fullPage: true });
```

Use explicit scenario logging:

```ts
const results = [];
results.push({
  id: 'SCENARIO-001',
  requirement: 'User can create a campaign',
  result: 'fail',
  evidence: 'tmp/qa-artifacts/BUG-001.png',
});
```
