# Design notes

Moved from the README as it stood before 1.27.0. Phase numbers are the older
numbering; `plugins/session-handoff/SKILL.md` is what runs today.

## What You Get

Every handoff dispatches session output across the 7 canonical buckets (rich sessions touch 3-5 of them):

| Bucket | Populated when the session... |
|---|---|
| **`docs/decisions/`** | Made an architectural or methodological choice (ADRs) |
| **`docs/runbooks/`** | Created/updated an operational procedure (retrain, rerun, QA) |
| **`docs/analysis/`** | Produced findings, investigations, diagnostics |
| **`docs/references/`** | Updated schemas, data dictionaries, project conventions |
| **`docs/reviews/`** | Produced review-panel or audit output |
| **`docs/handoffs/`** | **Always** — the session handoff doc + next-session prompt (+ parallel prompts) |
| **`docs/deliverables/`** | Produced an external-facing artifact (client draft, published output, slides) |

Plus:

| Artifact | Description |
|---|---|
| **Label audit (Phase 0)** | Blocks the handoff if it ships code→human label tables (CRM statuses, HTTP codes, enums) without inline `[verified: path:line]` or `[HYPOTHESIS]` tags — prevents fabricated semantic labels from propagating to the next session |
| **Lessons update** | Non-obvious debugging patterns and user corrections captured |
| **Memory files** | New feedback/reference files created or updated |
| **Future plan** | Updated with completed items and newly discovered work |
| **Sessions archive** | Running log of all sessions with dates, outcomes, and bucket footprint |
| **PR (committed + pushed)** | All session work committed to a feature branch, pushed, and a PR created (optionally merged) |
| **Next session prompt** | Paste-ready prompt with full context to resume immediately |
| **Doc-freshness reverse-lint** | Invokes [doc-freshness-reverse-lint](https://github.com/wan-huiyan/claude-ecosystem-hygiene/tree/main/plugins/doc-freshness-reverse-lint) against lessons/feedback touched this session and surfaces candidate stale docs in the handoff |
| **Skill-freshness audit** | When a `SKILL.md` is edited this session, runs an audit against project docs/CLAUDE.md to surface guidance that contradicts the new skill behavior |
| **Future-to-do GitHub issues** | Each follow-up item in the future-to-do plan is drafted as a `gh issue create` payload, shown for review, then filed — so action doesn't depend on a future session re-reading the handoff |
| **Live-dashboard recap (Phase 6)** | Chat-only, user-facing summary translating shipped PRs into what the user will *see* in the product next time they open it — grouped by venue, not by PR |
| **Consolidated plan** | *(when 3+ handoffs exist)* Single source of truth with decision supersession, gap analysis, and PR reconciliation |

## Typical Ad-Hoc vs With Skill

| | Ad-hoc wrap-up | With session-handoff |
|---|---|---|
| Knowledge capture | Mental notes, maybe a quick message | Structured handoff doc with decisions table |
| Lessons learned | Lost when context window resets | Written to persistent memory files |
| Next session start | Re-read code, reconstruct context | Paste the prompt, start immediately |
| Parallel streams | Forgotten | Separate prompts for each work stream |
| Git workflow | Uncommitted changes left behind | Committed, pushed, PR created and optionally merged |
| Memory hygiene | Skipped | Automatic check for orphaned files |
| Stale project docs after a lesson update | No one notices for weeks | Reverse-lint surfaces candidates in the handoff |
| Follow-up items | Trapped inside a doc no one reads | Filed as GitHub issues with full context |
| User-visible impact | "We shipped 4 PRs" | Per-venue before/after the user will actually see |
| After 5 parallel sessions | Cross-reference 5 handoff docs manually | One consolidated plan with superseded decisions resolved |

## How It Works

| Phase | Steps | What happens |
|---|---|---|
| **0. Label audit** | — | Block the handoff if it contains code→human label tables without `[verified: path:line]` or `[HYPOTHESIS]` tags. Escape hatch via frontmatter for retrospective references. |
| **1. Capture** | 1-4 | Scan git log, capture lessons, collect session artifacts for bucket triage |
| **2. Dispatch** | 5-16 | Route session output to the 7 canonical buckets (decisions/runbooks/analysis/references/reviews/handoffs/deliverables), then propagate to future plan, sessions archive, MEMORY.md |
| **3. Prepare** | 17-18 | Write next-session prompt(s) for all work streams |
| **4. Commit, PR, verify** | 19-25 | Commit code + docs, push branch, create PR, optionally merge, memory hygiene check, **doc-freshness reverse-lint**, **skill-freshness audit**, **emit future-to-do items as GitHub issues** |
| **5. Consolidate** | 26-30 | *(conditional)* Merge handoffs into single plan, track decision supersession, identify gaps |
| **6. Live-dashboard recap** | 31-35 | *(chat output, not a file)* User-facing "what you'll see in the product" summary grouped by venue |

### When does consolidation run?

Phase 5 triggers automatically when 3+ handoff docs exist in `docs/handoffs/`, or when you explicitly ask to consolidate. It:

- **Tracks decision supersession** — marks decisions as OPEN, RESOLVED, or SUPERSEDED across sessions
- **Validates claims** — checks every PR/branch reference against actual git/GitHub state
- **Identifies gaps** — cross-checks "what needs to happen next" against what actually happened
- **Produces one plan** — `docs/plans/future_sessions_plan.md` that a cold-start session can read without touching any other handoff doc

### Why Phase 6 (live-dashboard recap)?

Handoff docs are written for *Claude in a future session* — dense, technical, complete. The user reading the chat needs a different register: what changed, where they'll notice it, what to verify themselves. Without Phase 6, the user has to read the handoff doc or click through 4-8 PRs to know what changed in their product. Phase 6 closes that loop in conversational chat output.

## Key Design Decisions

| Decision | Rationale |
|---|---|
| 7-phase sequential checklist | Ensures nothing is skipped; each phase builds on the previous |
| Phase 0 label audit (blocking with escape hatch) | Author-side gate — false positives cost 30s of human ack, false negatives cost a fabricated label shipping to a client. The asymmetry is by design. |
| Consolidation as Phase 5 (not separate skill) | Reduces cognitive overhead — one skill handles the full handoff lifecycle |
| Conditional consolidation (3+ threshold) | Avoids unnecessary overhead for simple linear session sequences |
| Phase 6 as chat-only (no file) | The recap's audience is the *human* closing the session — it's release-notes register, not handoff register |
| GitHub issues for future-to-do items | Filing each follow-up closes the loop on "will the next session actually act on this?" — issues persist outside the handoff doc |
| Strikethrough for resolved decisions | Visual scanning — instantly see what's decided vs open |
| Paste-ready next-session prompts | Eliminates "see above" references that break across context windows |

## Quality checklist

The skill guarantees:
- [ ] Phase 0 label audit passed (or skipped via documented frontmatter)
- [ ] All commits since session start are accounted for
- [ ] Handoff doc has all 6 sections (completed, remaining, blockers, decisions, files, branch)
- [ ] Lessons scanned for non-obvious debugging patterns
- [ ] MEMORY.md index is consistent with memory files on disk
- [ ] All changes committed, pushed, and PR created
- [ ] Doc-freshness reverse-lint ran against this session's lesson/feedback edits
- [ ] Skill-freshness audit ran if any SKILL.md was edited
- [ ] Future-to-do follow-ups filed as GitHub issues
- [ ] Next-session prompt is paste-ready (no "see above" references)
- [ ] ADR numbers checked for duplicates
- [ ] Live-dashboard recap delivered in chat (or "internal-only" note)
- [ ] (If consolidating) Every PR/branch claim verified against current state
- [ ] (If consolidating) Decision supersession timeline is complete
