---
description: QE lab guardrails — AUT, test cases, fixtures, Jira approval, and small diffs
alwaysApply: true
---

# QE lab guardrails

These apply to every Agent request in this repo.

## App under test is frozen

`server/` and `public/` are the application under test. Never edit them to make a test pass.

- A failing test means diagnose first: locator, fixture, assertion, or environment.
- Do not "fix" the app, rename UI copy, or stub APIs so a spec goes green.

```
❌ BAD: change public/rooms.html button text so a getByRole locator matches
✅ GOOD: fail the test, report the mismatch, wait for instruction
```

## Test scenarios come only from the spreadsheet

`test_cases.xlsx` is the only source of test scenarios. Never invent, extend, or add a third case.

- Implement only TC-001 and TC-002 as written.
- Do not add happy-path variants, extra assertions, or new specs "for coverage."

## Test data lives in fixtures

Test data belongs in JSON files under `tests/test-data/`. Never hardcode it inline in a spec.

- No real guest names, emails, phones, secrets, or tokens anywhere in the repo.
- Use only synthetic data (see README seeded guest) via fixtures.

```
❌ BAD: test('book', async ({ page }) => { await page.fill('#email', 'asha.rao@example.com'); })
✅ GOOD: import guest from '../test-data/guest.json' and read fields from the fixture
```

## Jira requires an approved draft

Never create, comment on, or close a Jira issue without showing the exact draft first and waiting for explicit approval.

- Draft the summary, description, issue type, and any comment text in chat.
- Do not call Jira MCP tools until the user approves that draft.

## Keep diffs small and explained

- Scope each change to one concern (one spec, one fixture, one skill — not mixed).
- In the reply, name every changed file and why it changed.
- Ask before adding a new dependency to `package.json`.
