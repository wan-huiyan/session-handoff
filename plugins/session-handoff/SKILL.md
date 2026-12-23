---
name: session-handoff
description: "End-of-session handoff that captures session knowledge, dispatches output across the canonical 7-bucket docs/ taxonomy (decisions/runbooks/analysis/references/reviews/handoffs/deliverables — aligned with memory-hygiene v3.3), triggers a doc-freshness reverse-lint + skill-freshness audit to catch stale normative guidance, emits the future-to-do plan's follow-up items as GitHub issues, updates memory, and prepares next-session prompts. Use when: (1) user says 'wrap up', 'hand over', 'create handoff', 'end of session', 'write handoff', 'session handoff'; (2) non-trivial work session (3+ tasks) is ending; (3) context window is approaching limits; (4) user says 'consolidate', 'what's the current state', 'start here document' after parallel sessions; (5) the session produced artifacts that belong in more than one docs/ bucket (ADR + analysis + runbook + review). Includes cross-session consolidation when 3+ handoffs accumulate and a mandatory reverse-lint verify step against any lessons.md / feedback_*.md touched this session."
version: 1.26.0
triggers:
  - "wrap up"
  - "session handoff"
  - "end of session"
  - "create handoff"
  - "hand over"
  - "write handoff"
  - "consolidate"
  - "consolidate handoffs"
  - "what's the current state"
  - "start here document"
---

# Session Handoff v1.22 — Bucket-aware + reverse-lint + skill-freshness + issue emission + review-findings audit + show-and-tell

Comprehensive end-of-session knowledge capture with built-in cross-session
consolidation. Ensures nothing is lost between sessions and produces a single
source of truth when multiple handoffs accumulate.

**v1.9 alignment with memory-hygiene v3.3**: session output is dispatched across
the canonical **7-bucket docs/ taxonomy** — not just `docs/handoffs/`. At the end of
the workflow, invokes `doc-freshness-reverse-lint` and a **skill-freshness audit**
against any memory or SKILL.md files touched this session to surface stale normative
guidance, and emits the future-to-do plan's follow-up items as **GitHub issues** so
nothing relies on a future session re-reading the handoff to act on them.

Counterpart skill: **memory-hygiene v3.3** cleans Claude's persistent memory +
audits project `docs/` against the same taxonomy. Run memory-hygiene after
10+ sessions or when `docs/` has drifted.

## When to use

- End of any non-trivial work session (3+ tasks completed)
- User says "wrap up", "hand over", "create handoff", or similar
- Before context window approaches limits
- After parallel sessions complete and you need one "start here" document
- User says "consolidate", "what's the current state"

## Edge cases

- **No git repo:** Skip git log and branch status steps. Note this in the handoff doc.
- **No `memory/` directory:** Create it. Initialize `lessons.md` and `sessions_archive.md`.
- **No `docs/` directory:** Create `docs/handoffs/` and `docs/plans/`.
- **First session (no prior handoffs):** Skip consolidation. Write session_1_handoff.md.
- **Single handoff exists:** Skip consolidation — it only adds value with 3+ handoffs.
- **Handoff docs use different naming:** Scan for `session*handoff*` and `*_handoff.md` patterns.

## The Checklist (execute in order)

| File | Covers |
|---|---|
| `references/buckets.md` | Sorting session output into the docs/ buckets (steps 5-13) |
| `references/label-audit.md` | Label audit (Phase 0) |
| `references/handoff-doc.md` | The handoff document (steps 1-2), with the review findings table |
| `references/memory-and-lessons.md` | Lessons, memory files and the sessions archive (steps 3-4, 15-16, 23) |
| `references/tracker.md` | Project tracker and prompt index (steps 14 and 25d) |
| `references/follow-up-issues.md` | Follow-up items as GitHub issues |
| `references/next-prompt.md` | The next-session prompt and parallel prompts (steps 17-18) |
| `references/owner-decisions.md` | Questions only the owner can answer (step 17b) |
| `references/commit-and-merge.md` | Commit, pull request and merge (steps 19-22) |
| `references/freshness-checks.md` | Doc and skill freshness checks (steps 24 and 24b) |
| `references/usage-record.md` | Session usage record (steps 24c and 24d) |
| `references/improve-skills.md` | Improve the skills you used (step 24e) |
| `references/closing-checks.md` | Closing checks and the final path (steps 25, 25c, 26, 26a) |
| `references/consolidate.md` | Consolidate 3+ handoffs (Phase 5) |
| `references/recap.md` | Explainer page and chat recap (Phase 6) |
| `references/summary-table.md` | Final summary table |
| `references/examples.md` | Anti-patterns, tips and a worked example |
| `references/composability.md` | Inputs, outputs, dependencies and scope |
