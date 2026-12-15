---
name: playwright-test-generator
description: >
  Use when given a manual test case row (ID, POD, title, preconditions,
  test data, steps, expected result) from test_cases.xlsx and asked to
  generate an automated Playwright TypeScript spec for that row. Do not
  use for unit tests, API tests, or any case that is not a workbook row.
  Never invent a third test case. Never edit server/ or public/.
---

# Playwright test generator

Turn **one** manual test case row from `test_cases.xlsx` into a Playwright spec plus a companion JSON fixture. Copy the **conventions** in `reference/sample.spec.ts` and `reference/sample.data.json`, not the fictitious catalog domain (no `keyword`, `category`, or `/sample-catalog.html`).

## Inputs

- One row from `test_cases.xlsx`: ID, POD, title, preconditions, test data, steps, expected result.
- Locator truth: `data-testid` attributes that already exist in `public/` (read the HTML; do not invent).

## Outputs

Generate both files. Do not generate a spec without its fixture.

- `tests/<ID>-<short-name>.spec.ts` (e.g. `tests/TC-001-search.spec.ts`)
- `tests/test-data/<ID>.json` — every value from the row's **Test Data** and **Expected Result**

Fixture shape (names come from the row, not the catalog sample):

```json
{
  "testCaseId": "TC-00N",
  "path": "/",
  "data": {},
  "expected": {}
}
```

Spec pattern: `import { test, expect } from '@playwright/test'`, import the JSON, `page.goto` the fixture `path`, drive steps with values from `data`, assert with values from `expected`.

## Rules

1. Locate elements by their stable `data-testid` (`page.getByTestId(...)`). Never invent a locator that isn't backed by a real `data-testid`. Never edit `server/` or `public/` to make one exist. Only use an accessible-name/role locator when a step explicitly asks for it (e.g. TC-001's initial version).
2. Never hardcode test data inline. Dates, names, emails, destinations, room ids, and expected strings live in the JSON fixture; the spec only reads them (e.g. `data.checkIn`, not `'2026-12-10'`).
3. Write one assertion per **Expected Result** field. Each assertion reads its expected value from the fixture, not a literal copied from the sheet.
4. Generate only the workbook row you were given. Do not add extra cases, extra assertions, or "while we're here" coverage.
5. If a workbook row is ambiguous, ask — don't guess at test data.
6. No real guest data, secrets, or tokens. Use only the synthetic values from the workbook.
