---
name: jira-duplicate-detector
description: >-
  Checks whether an existing Jira Bug already covers a failed Playwright
  test before any Bug is drafted or filed. Use when given a failed test
  case's ID, POD, title, and failure evidence (HTTP status, error text,
  the step that failed). Never fetch the full project issue list. Never
  create, comment on, or close a Jira issue — it only returns a verdict.
---

# Jira duplicate detector

Given a failed test case's ID, POD, title, and failure evidence (HTTP status, error text, the step that failed), it must:

1. Never fetch the full project issue list -- every Jira MCP search is one scoped JQL query with maxResults between 10 and 15.
2. Always filter to this project, issuetype = Bug, a status filter excluding very old closed/won't-fix issues beyond a configurable window, and a label/component filter matching the test case's POD.
3. Extract a handful of significant keywords from the title, POD, and failure evidence, and search on those instead of the raw error message.
4. Report one of three verdicts: a confirmed duplicate issue key, a short list of possible duplicates for manual review, or no duplicate found.
5. Always report the exact JQL it ran, how many issues came back, and why it reached its verdict.
6. Never create, comment on, or close a Jira issue itself -- it only returns a verdict for me to act on.

Do not call `createJiraIssue`, `addOrEditJiraIssueComment`, `transitionJiraIssue`, `editJiraIssue`, or any other Jira write/destructive tool.

## Inputs

- Failed test case **ID**, **POD**, **title**.
- Failure evidence: **HTTP status**, **error text**, **the step that failed**.
- Project key: the lab Jira project already in use (ask if unknown). Do not list every issue in every project.
- Closed-issue window: default **90 days**. Override only if the user sets a different window.

## Search (one query only)

1. Take 3–5 significant keywords from the title, POD, and failure evidence (status code, a short error phrase, booking/search nouns). Drop stack traces, timestamps, and the raw error dump.
2. Run **one** `searchJiraIssuesUsingJql` call. `maxResults` must be **10–15**. Never paginate through the project. Never run unbounded JQL.
3. JQL always includes all of:
   - `project = <JIRA_PROJECT_KEY>`
   - `issuetype = Bug`
   - status filter excluding Closed / Won't Fix issues **not updated** inside the window
   - label **or** component matching the test case POD (`Search` or `Booking`)
   - `text ~` on the keyword set, **not** the raw error message

```
project = <JIRA_PROJECT_KEY> AND issuetype = Bug
AND (labels = "<POD>" OR component = "<POD>")
AND (status not in (Closed, "Won't Fix") OR updated >= -90d)
AND text ~ "<keyword1> <keyword2> <keyword3>"
```

Adjust quoting to valid JQL. Keep `maxResults` in 10–15.

## Verdict criteria

Do **not** confirm a duplicate on a POD/label match alone.

| Verdict | When |
|---|---|
| **Confirmed duplicate** | One issue's label/component matches the POD **and** at least one failure-evidence keyword (HTTP status code or a specific error phrase) also matches. Return that issue key. |
| **Possible duplicates** | Label/component matches **or** a keyword matches, **not both**. Short list for manual review. Never auto-upgrade to confirmed. |
| **No duplicate found** | Neither matches, or the query returns nothing. |

If several issues meet the confirmed bar, list them as confirmed candidates and name the strongest match; still do not file or comment.

## Always report

```
Verdict: confirmed duplicate | possible duplicates | no duplicate found
Issue key(s): ...
Exact JQL: ...
maxResults: N (10–15)
Issues returned: M
Why: ...
```

Stop after the verdict. Do not draft a Bug unless the user separately asks, and even then follow the repo guardrail (show the exact draft and wait for approval).

## Screenshot attachment (after approval)

When the user approves filing a Bug, or names an existing issue key to attach evidence to:

1. Find the Playwright failure screenshot under `test-results/` (usually `test-failed-1.png` in the failed spec's result folder). Do not invent a screenshot.
2. Attach that file to the Jira issue with `uploadAttachmentToJiraIssue` (phase 1: `filePath` → run `uploadCommand`; phase 2: `fileId` on the issue key).
3. Do this only for the approved/named issue. Attaching a screenshot is not a substitute for the verdict, and it is not permission to comment on or close the issue.

Always include the screenshot path in the report when an attachment is made.
