---
description: QE lab guardrails — do not mutate the app under test, invent cases, hardcode data, or touch Jira without approval
alwaysApply: true
---

# QE Lab Guardrails

Apply on every Agent request in this repo.

## App under test is read-only for test failures

`server/` and `public/` are the application under test.

- Diagnose a failing test first (locator, fixture, assertion, app mode).
- Never edit `server/` or `public/` to make a test pass.
- App-code changes are only OK when the user explicitly asks to change the product, not to green a spec.

```text
❌ Patch public/index.html because the Search button label changed
✅ Repair the locator or switch APP_MODE; leave the app as-is
```

## Test scenarios come only from `test_cases.xlsx`

- `test_cases.xlsx` is the only source of scenarios (TC-001, TC-002).
- Never invent, extend, or add a third case.
- If a row is missing a field, ask — do not fill gaps with extra flows.

## Test data lives in fixtures, not specs

- Put data in JSON under `tests/test-data/`. Import it from the spec.
- Never hardcode guest names, dates, rooms, or URLs inline in a spec.
- Never commit real guest data, secrets, tokens, or credentials anywhere in the repo. Use the seeded synthetic guest only.

```text
❌ test('book', async ({ page }) => { await page.fill('#email', 'asha.rao@example.com') })
✅ const data = require('./test-data/tc-002.json'); await page.fill('#email', data.guest.email)
```

## Jira requires an approved draft

Never create, comment on, or close a Jira issue until you:

1. Show the exact draft (summary, description, issue key, comment body).
2. Wait for explicit approval.

Do not call Atlassian tools for writes before that approval.

## Small, explained diffs

- Keep diffs small and scoped to one concern.
- Explain every changed file in the reply.
- Ask before adding a new dependency to `package.json`.
