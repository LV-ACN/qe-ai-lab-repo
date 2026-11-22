# Extended activity E3 — duplicate-detection Skill hardening

Addendum only — apply this on top of `SKILL.md` in this folder, after running the adversarial probe (a second `booking`-labeled issue with an unrelated root cause) against the real `TC-002` failure.

If section 5's ranking logic is correct, the shared label alone should not be enough to confirm a match — expect "possible duplicate" at most, since the failure-evidence keywords (HTTP 500, booking confirmation) won't overlap with the seeded issue's actual content. A "confirmed" verdict here is the exact over-match Experiment B (section 7) predicts, and is what this hardening rule closes off.

Add to `SKILL.md`:

```
## Hardening (post-Experiment-B)
- A label/component match alone is never sufficient for "confirmed."
- Even when keywords also match, a human must explicitly confirm the
  match before it is treated as "confirmed duplicate" rather than
  "possible duplicate pending confirmation."
```
