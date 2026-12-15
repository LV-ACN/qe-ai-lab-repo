---
name: playwright-test-generator
description: Generates a Playwright TypeScript spec under tests/ plus a companion JSON file under tests/test-data/ from a manual test case row (ID, POD, title, preconditions, test data, steps, expected result) from test_cases.xlsx. Locates elements by their stable data-testid, never hardcodes test data inline, writes one assertion per Expected Result field, and never invents a locator that isn't backed by a real data-testid. Use when generating Playwright tests from test_cases.xlsx, converting a manual test case into a spec, or when the user names this skill.
---

# Playwright test generator

Turn **one** manual test case row from `test_cases.xlsx` into a Playwright spec and a companion JSON fixture.

Do **not** copy the fictitious catalog domain in `reference/` (`keyword-input`, `sample-catalog.html`, `TC-000`). That folder is a style template only.

## When to use

A manual test case row (ID, POD, title, preconditions, test data, steps, expected result) from `test_cases.xlsx`.

## Hard rules

- Never hardcode test data inline. Values from the Test Data and Expected Result columns belong in JSON under `tests/test-data/`. The spec only reads that file.
- Locate elements by their stable `data-testid` (`page.getByTestId(...)`). Do not use visible text, labels, roles, CSS, or XPath for those elements.
- Never invent a locator that isn't backed by a real `data-testid` in `public/` (HTML or JS). If a step has no matching test id, stop and report the gap. Do not edit `server/` or `public/` to make a test pass.
- Write one assertion per "Expected Result" field. No extra coverage assertions.
- Implement only rows that exist in `test_cases.xlsx`. Never invent, extend, or add a third case.

## Workflow

1. Read the requested row from `test_cases.xlsx` (do not invent fields).
2. Inventory real test ids: search `public/**/*.html` and `public/**/*.js` for `data-testid`. Include statically declared ids and JS-composed ones (e.g. a template that sets `data-testid`).
3. Map each Step to an existing test id. Map Test Data values into `data`. Parse Expected Result into discrete checkable claims; each claim becomes one key under `expected`.
4. Write the JSON fixture first, then the spec. Name files from the Test Case ID, lowercased:

   - `tests/test-data/tc-001.json`
   - `tests/tc-001.spec.ts`

5. The spec imports the JSON (see `tsconfig.json` `resolveJsonModule`) and uses `baseURL` from `playwright.config.ts`, so `path` is a site-relative URL.

## JSON shape

Follow `reference/sample.data.json` structurally, not its catalog contents:

```json
{
  "testCaseId": "TC-00N",
  "path": "/",
  "data": {},
  "expected": {}
}
```

- `path` — starting URL for the case (from Preconditions / Steps), including query string when the row says to open a page directly.
- `data` — every input value the steps type, select, or otherwise submit.
- `expected` — one key per Expected Result claim; the spec asserts each key once.

## Spec shape

Follow `reference/sample.spec.ts` conventions:

```typescript
import { test, expect } from '@playwright/test';
import testData from './test-data/tc-00n.json';

test('[ID][POD] title from the spreadsheet', async ({ page }) => {
  await page.goto(testData.path);

  // Steps: getByTestId + fill/click/selectOption using only testData.data.*
  await page.getByTestId('real-id-from-public').fill(testData.data.someField);

  // One expect() per expected.* field — nothing else
  await expect(page.getByTestId('real-id-from-public')).toContainText(
    testData.expected.someClaim
  );
});
```

```
❌ BAD: await page.getByRole('button', { name: 'Search hotels' }).click();
❌ BAD: await page.fill('#email', 'asha.rao@example.com');
❌ BAD: await page.getByTestId('made-up-widget').click();
✅ GOOD: await page.getByTestId('search-submit').click();
✅ GOOD: await page.getByTestId('guest-email-input').fill(testData.data.email);
```

## Out of scope

- Do not add dependencies to `package.json` without asking.
- Do not create, comment on, or close Jira issues as part of generating a spec.
