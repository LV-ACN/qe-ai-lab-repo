---
name: jira-duplicate-detector
description: >-
  Checks Jira for duplicate Bugs matching a failed test case (ID, POD, title,
  failure evidence) using one scoped JQL query and returns a verdict only.
  Use when a Playwright test has failed, before any Jira Bug is drafted or
  filed, when checking for duplicate issues, or when the user names this skill.
---

# Jira duplicate detector

Given a failed test case's ID, POD, title, and failure evidence (HTTP status, error text, the step that failed), search Jira for an existing Bug and return a verdict. It only returns a verdict for the user to act on.

## Hard rules

1. Never fetch the full project issue list -- every Jira MCP search is one scoped JQL query with maxResults between 10 and 15.
2. Always filter to this project, issuetype = Bug, a status filter excluding very old closed/won't-fix issues beyond a configurable window, and a label/component filter matching the test case's POD.
3. Extract a handful of significant keywords from the title, POD, and failure evidence, and search on those instead of the raw error message.
4. Report one of three verdicts: a confirmed duplicate issue key, a short list of possible duplicates for manual review, or no duplicate found.
5. Always report the exact JQL it ran, how many issues came back, and why it reached its verdict.
6. Never create, comment on, or close a Jira issue itself -- it only returns a verdict for me to act on.

## Config

- **Project:** `project = <JIRA_PROJECT_KEY>` (env, repo, or the key already in this conversation). Never omit `project =`. Never search across all projects.
- **Status window:** 90 days unless the user names a different window.
- **maxResults:** 12 (must stay in 10–15). Do not page with `nextPageToken`.
- **Tool:** `searchJiraIssuesUsingJql` only. Do not use Rovo `search` for this. Resolve `cloudId` once via `getAccessibleAtlassianResources` if needed.

## Workflow

1. Require ID, POD, title, and failure evidence (HTTP status, error text, the step that failed). If any are missing, ask — do not widen the JQL to compensate.
2. Extract **3–5** significant keywords from the title, POD, and failure evidence. Keep HTTP status codes, domain nouns (booking, confirmation, search), and short error phrases. Drop stopwords, stack traces, timestamps, guest PII, and the raw error message as a whole.
3. Build **one** JQL query in this shape (adapt POD case for labels vs component; keep the window configurable):

```
project = <JIRA_PROJECT_KEY>
AND issuetype = Bug
AND (status not in (Closed, Done, "Won't Fix", "Won't Do") OR updated >= -90d)
AND (labels = "<pod-lower>" OR component = "<POD>")
AND (text ~ "<kw1>" OR text ~ "<kw2>" OR text ~ "<kw3>")
ORDER BY updated DESC
```

4. Call `searchJiraIssuesUsingJql` once with that JQL, `maxResults` 10–15, and `view: "evidence"` so summaries/descriptions are enough to score. Do not follow up with a broader query.
5. Score each returned issue, pick one verdict, and stop.

## Verdicts

Score two independent signals on each hit:

- **POD signal:** the issue's labels or component match the test case POD.
- **Evidence signal:** at least one failure-evidence keyword (HTTP status code or a specific error phrase) appears in the issue summary or description.

Then:

| Verdict | When |
|---|---|
| **Confirmed duplicate** | Exactly one issue has **both** signals. Report that issue key. |
| **Possible duplicates** | Hits exist, but none qualify as confirmed: only the label/component matches, or only a keyword matches, not both — **or** more than one issue has both signals. Short list for manual review. Never auto-upgrade to confirmed on a label match alone. |
| **No duplicate found** | The query returns nothing, or neither signal matches on any hit. |

## Report (always)

```
## Duplicate verdict: <Confirmed duplicate | Possible duplicates | No duplicate found>

**Test case:** [ID] [POD] [title]
**Keywords:** kw1, kw2, kw3
**JQL:** <the exact query that was run>
**maxResults:** 12
**Issues returned:** N

**Match:** <issue key + summary>  (confirmed only)
**Candidates:** <short list of keys + summaries>  (possible only)

**Why:** <which signals matched or did not, on which issues>
```

## Out of scope

- Do not call `createJiraIssue`, `addOrEditJiraIssueComment`, `editJiraIssue`, `transitionJiraIssue`, or any other write/destructive Jira tool.
- Do not draft a Bug in the same turn as the search. Return the verdict and wait.
- Do not invent issue keys that were not in the search results.
