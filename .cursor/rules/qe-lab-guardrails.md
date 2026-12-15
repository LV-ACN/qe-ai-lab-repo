---
description: QE lab guardrails — SUT is read-only, workbook is the only scenario source, fixtures for data, Jira needs approval
alwaysApply: true
---

# QE lab guardrails

These apply to every Agent request in this repo.

## 1. App under test is read-only

`server/` and `public/` are the system under test. Never edit them to make a test pass.

A failing test means diagnose first (locator, fixture, app mode, assertion). Do not patch the app.

```
❌ Change public/app.js so the search button matches a brittle locator
✅ Fix the spec to use [data-testid="search-submit"]; leave the app alone
```

## 2. Scenarios come only from the workbook

`test_cases.xlsx` is the only source of test scenarios. Never invent, extend, or add a third case. Only the rows in that workbook exist (TC-001, TC-002).

```
❌ Add TC-003 or extra assertions "while we're here"
✅ Generate only the case you were given, matching its steps and expected results
```

## 3. Test data lives in fixtures

Put test data in JSON under `tests/test-data/`. Never hardcode values inline in a spec.

No real guest data, secrets, or tokens anywhere in the repo. Use synthetic values only (e.g. `asha.rao@example.com`).

```
❌ await page.fill('[data-testid="check-in"]', '2026-12-10');
✅ await page.fill('[data-testid="check-in"]', data.checkIn);
    // data loaded from tests/test-data/TC-001.json
```

## 4. Jira requires explicit approval

Never create, comment on, or close a Jira issue without showing the exact draft first and waiting for approval.

Show: project, issue type, summary, description, and any transition. Do not call Jira write tools until the user approves that draft.

## 5. Small, explained diffs

- Keep diffs small and scoped to one concern.
- Explain every changed file in the reply.
- Ask before adding a new dependency to `package.json`.
