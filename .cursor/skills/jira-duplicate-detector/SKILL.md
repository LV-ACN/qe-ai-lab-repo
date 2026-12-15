---
name: jira-duplicate-detector
description: >
  Use when a Playwright test has failed and before any Jira Bug is
  drafted or filed, to check whether an existing issue already covers
  the failure. Given a failed test case ID, POD, title, and failure
  evidence (HTTP status, error text, the step that failed), run one
  scoped JQL search and return a duplicate verdict. When the user names
  an issue key and asks to attach evidence, upload the Playwright
  failure artifacts to that issue and link it to the failed test-case
  issue with Relates. Never create or close issues.
---

# Jira duplicate detector

Search Jira for an existing Bug that already covers a failed test. The duplicate search returns a verdict only — do not file, edit, transition, or close anything. Attach Playwright failure evidence and a Relates link to the failed test-case issue only when the user names an issue key.

## Inputs

Require all of these before searching. If any are missing, ask — do not invent them.

- Failed test case ID, POD, title.
- Failure evidence: HTTP status, error text, the step that failed.
- `JIRA_PROJECT_KEY` (from the user or prior context in this session). If unknown, ask once. Never search across all projects.

Optional: `CLOSED_WINDOW` (default `90d`). Closed / Won't Fix issues updated inside this window stay in scope; older ones are excluded.

## Search rule (hard constraint)

1. Never fetch the full project issue list. Every Jira MCP search is **one** scoped JQL query with `maxResults` between **10 and 15** (use `15` unless the user specifies another value in that range). Do not paginate with `nextPageToken`. Do not call `getJiraIssue` in a loop over the project.
2. Always filter to this project, `issuetype = Bug`, a status filter excluding very old closed/won't-fix issues beyond the configurable window, and a label/component filter matching the test case's POD.
3. Extract a handful of significant keywords from the title, POD, and failure evidence, and search on those instead of the raw error message.

For the duplicate search, use only `searchJiraIssuesUsingJql` (resolve `cloudId` with `getAccessibleAtlassianResources` once if needed). Compact or evidence view is enough. Never call create, edit, comment, or transition tools during the search.

### Keywords

Extract **3–5** significant tokens. Prefer: HTTP status code, a short distinctive error phrase, the POD, and 1–2 content words from the title or failed step.

Drop: stack traces, file paths, timestamps, UUIDs, emails, guest PII, Playwright runner noise, and the full raw error string.

### JQL template

Substitute the project key, POD (as used on the site: typically a lowercase label), `CLOSED_WINDOW`, and quoted keywords. Do not paste the raw error message into JQL.

```
project = <JIRA_PROJECT_KEY>
AND issuetype = Bug
AND (labels = "<pod>" OR component = "<pod>")
AND (status not in (Closed, "Won't Fix") OR updated >= -<CLOSED_WINDOW>)
AND (text ~ "<kw1>" OR text ~ "<kw2>" OR text ~ "<kw3>")
ORDER BY updated DESC
```

If the site uses different closed-status names, keep the same intent (exclude stale Closed / Won't Fix beyond the window) and note the names you used. Run this query **once**.

## Verdict

Compare each returned issue's labels/components, summary, and description against the POD and the **failure-evidence** keywords (status code or specific error phrase — not generic words like "error" or "failed").

- **Confirmed duplicate:** label/component matches **and** at least one failure-evidence keyword (status code or specific error phrase) also matches. Report that issue key.
- **Possible duplicates:** only the label/component matches, or only a keyword matches, not both — short list for manual review. Never auto-upgrade to confirmed on a label match alone.
- **No duplicate found:** neither matches, or the query returns nothing.

Pick exactly one of those three verdicts.

## Always report

Always report the exact JQL it ran, how many issues came back, and why it reached its verdict.

```markdown
## Duplicate check — <TEST_CASE_ID>

**Verdict:** confirmed duplicate `<KEY>` | possible duplicates | no duplicate found

**JQL:**
`<exact query>`

**maxResults:** <10–15>
**Issues returned:** <n>

**Keywords used:** kw1, kw2, kw3
**POD filter:** <pod>
**Window:** <CLOSED_WINDOW>

**Why:**
- <one or two sentences: which fields matched or did not>

**Candidates (if any):**
- `<KEY>` — <summary> — label/component: yes/no — evidence keyword: yes/no
```

## Attach evidence (only when the user names an issue key)

Do not attach anything during the duplicate search. When the user names a key (e.g. `BWQE15-5`) and asks to attach failure evidence:

1. Collect local artifacts from the failed Playwright run: screenshot (`test-failed-1.png` or equivalent), `error-context.md`, plus HTTP status, error text, and the step that failed. Skip guest PII, secrets, and large traces (`trace.zip`) unless the user asks for the trace.
2. For each file, use `executeWrite` `uploadAttachmentToJiraIssue` in two phases:
   - Phase 1: `issueIdOrKey` + absolute `filePath` → run the returned `uploadCommand` in the shell → keep `fileId` (and `collection` / `fileName` if present).
   - Phase 2: call again with that `fileId` to attach the file to the issue. Do **not** also run phase 2 for a file you embed inline in a comment.
3. Add **one** comment with HTTP status, error text, and the failed step. Embed the screenshot inline when phase 1 returned `fileId` + collection: `addOrEditJiraIssueComment` with `contentFormat: html`, `inlineFileId`, `inlineFileCollection`, and `inlineFileName`. Attach non-image files via phase 2 instead.
4. Link the bug to the failed test-case Jira issue with type **Relates** (`relates to`). Resolve the test-case key from session context, or one scoped JQL (`project = <KEY> AND labels = "test-case" AND summary ~ "<TEST_CASE_ID>"`, `maxResults` 10–15) — never the full project list. Then `executeWrite` `createJiraIssueLink` with `linkType: Relates`, `inwardIssue` = the bug, `outwardIssue` = the test-case issue. Skip if the Relates link already exists. Confirm the exact type name via `listJiraIssueLinkTypes` if Relates is missing.
5. Report the issue key, what was attached, and the Relates link. Never create a new issue, never transition, never close.

## Never

- Never create or close a Jira issue itself. The duplicate search only returns a verdict. Attach evidence only after the user names an issue key.
- Never fetch the full project issue list or run an unscoped / all-issue-types search.
- Never put the raw error message, stack trace, or guest data into JQL.
- Never treat a POD/label match alone as a confirmed duplicate.
