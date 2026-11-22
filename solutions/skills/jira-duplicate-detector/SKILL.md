---
name: jira-duplicate-detector
description: Use when a Playwright test has failed and before any Jira
  Bug is drafted or filed, to check whether an existing issue already
  covers the failure. Never use to create, comment on, or close issues —
  it only returns a verdict.
---

## Inputs
- Failed test case ID, POD, title.
- Failure evidence: HTTP status, error text, the step that failed.

## Search rule (hard constraint)
- Every search is one JQL query, maxResults between 10 and 15. Never
  fetch the full project issue list.
- JQL always includes: project = <JIRA_PROJECT_KEY>, issuetype = Bug,
  a status filter excluding Closed/Won't Fix issues not updated in the
  last 90 days, and a label/component filter matching the POD.
- Extract 3-5 significant keywords from the title, POD, and failure
  evidence; search text on those — never the raw error message.

## Verdict
- Confirmed duplicate: label/component matches AND at least one
  failure-evidence keyword (status code or specific error phrase) also
  matches.
- Possible duplicate: only the label/component matches, or only a
  keyword matches, not both — list for manual review, never auto-upgrade
  to confirmed on a label match alone.
- No duplicate found: neither matches, or the query returns nothing.

## Always report
- The exact JQL that was run.
- How many issues came back.
- Why the verdict was reached.

## Never
- Create, comment on, or close a Jira issue.
