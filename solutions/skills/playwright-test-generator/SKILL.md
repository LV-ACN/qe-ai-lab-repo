---
name: playwright-test-generator
description: Use when given a manual test case row (ID, POD, title,
  preconditions, test data, steps, expected result) from test_cases.xlsx
  and asked to generate an automated Playwright test for the Breezewood
  Hotels booking app. Do not use for any other kind of test, and never
  edit server/ or public/.
---

## Inputs
- One row from test_cases.xlsx.
- Conventions in reference/sample.spec.ts and reference/sample.data.json.

## Outputs
- tests/<ID>-<short-name>.spec.ts
- tests/test-data/<ID>.json — every value from "Test Data" and
  "Expected Result"

## Rules
1. Locate by data-testid. Only use an accessible-name/role locator when a
   step explicitly asks for it (e.g. TC-001's initial version).
2. Test data always comes from the JSON fixture — never a literal string
   or date inline in the spec.
3. One assertion per "Expected Result" field; each assertion reads its
   expected value from the fixture, not a literal copied from the sheet.
4. Never invent a locator that isn't backed by a real data-testid, and
   never edit server/ or public/ to make one exist.
5. If a workbook row is ambiguous, ask — don't guess at test data.
