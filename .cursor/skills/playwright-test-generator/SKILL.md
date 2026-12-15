---
name: playwright-test-generator
description: >-
  Generates a Playwright TypeScript spec under tests/ and a companion JSON
  fixture under tests/test-data/ from a manual test case row (ID, POD, title,
  preconditions, test data, steps, expected result) from test_cases.xlsx.
  Use when given that row or asked to automate a case from test_cases.xlsx.
  Do not use for any other kind of test. Never edit server/ or public/.
  Never hardcode test data inline. Never invent a locator that isn't
  backed by a real data-testid.
---

# Playwright test generator

Turn **one** workbook row into an automated Playwright test. Capture the
conventions in `reference/sample.spec.ts` and `reference/sample.data.json`
(fixture + `getByTestId` + one assertion per expected field). Do **not** copy
the fictitious catalog domain, paths, or locators from those files.

## When to use

A manual test case row (ID, POD, title, preconditions, test data, steps, expected result) from test_cases.xlsx.

## Inputs

- Exactly one row from `test_cases.xlsx`. Never invent, extend, or add a third case.
- Locator inventory: every `data-testid` actually present in `public/` (HTML or JS). Grep before writing locators.

## Outputs

Create both files. Do not edit `server/` or `public/`.

| File | Role |
|---|---|
| `tests/<ID>-<short-slug>.spec.ts` | Playwright spec |
| `tests/test-data/<ID>.json` | All values from **Test Data** and **Expected Result** |

Example: `tests/TC-001-search.spec.ts` + `tests/test-data/TC-001.json`.

## Fixture shape

Mirror the sample JSON **structure**, not its catalog contents:

```json
{
  "testCaseId": "TC-00N",
  "path": "/",
  "data": {},
  "expected": {}
}
```

- `path` is the page the case starts on (`/` or `/rooms.html?propertyId=...`).
- Put every input value under `data` (destination, dates, rooms, adults, guest fields, room id, …).
- Put every expected-result value under `expected` (property name, reservation number presence, stay dates, …).
- If a field is missing or ambiguous in the row, **ask** — do not guess.

## Spec conventions

Follow `reference/sample.spec.ts`:

1. `import { test, expect } from '@playwright/test'`.
2. Import the companion JSON (`resolveJsonModule` is on). Never a string/date/email/name literal in the spec.
3. `test('<ID> - <title from the row>', ...)`.
4. `page.goto(fixture.path)` then drive steps with `page.getByTestId(...)`, except where Locator rule 2 applies.
5. Fill/select/click using `fixture.data.*` only.
6. **One assertion per "Expected Result" field.** Each `expect(...)` reads its value from `fixture.expected.*`, not a literal copied from the sheet.

```typescript
import { test, expect } from '@playwright/test';
import tc from './test-data/TC-001.json';

test('TC-001 - <title from the row>', async ({ page }) => {
  await page.goto(tc.path);
  await page.getByTestId('destination-input').fill(tc.data.destination);
  await page.getByTestId('search-submit').click();
  await expect(page.getByTestId('property-name').first()).toContainText(
    tc.expected.propertyName
  );
});
```

The snippet is a pattern. Use the testids and fields that the **actual row** and `public/` support.

## Locator rules

1. Default: locate by stable `data-testid` (`page.getByTestId('search-submit')`), not by labels that change between app modes (`Search hotels` vs `Find hotels`).
2. **Exception (hard):** only use an accessible-name/role locator when the workbook step explicitly names that visible control (e.g. TC-001's initial version: select the search button ("Search hotels")). Do not use role/name locators for any other step.
3. Never invent a locator that isn't backed by a real `data-testid` in `public/`.
4. Never add a `data-testid` to the app to make a test pass, and never edit `server/` or `public/` so one exists.
5. Dynamic ids that already exist in `public/` are allowed only in that form, e.g. `select-room-${roomId}` where `roomId` comes from the fixture.

Known testids in `public/` (do not use names outside this list unless grep finds a new one):

`destination-input`, `check-in-input`, `check-out-input`, `rooms-input`, `adults-input`, `search-submit`, `search-results`, `no-results`, `property-card`, `property-name`, `nightly-rate`, `view-rooms-link`, `property-title`, `room-list`, `select-room-${room.id}`, `guest-section`, `guest-name-input`, `guest-email-input`, `guest-phone-input`, `confirm-booking-submit`, `confirmation-panel`, `reservation-number`, `confirmation-property-name`, `confirmation-dates`, `booking-error`.

## Do not

- Hardcode test data inline in a spec.
- Copy `keyword-input`, `category-select`, `results-list`, or `/sample-catalog.html` from the reference sample.
- Edit `server/` or `public/` to green a spec.
- Commit real guest data, secrets, or tokens. Use only the synthetic values from the workbook row.
