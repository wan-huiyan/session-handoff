# Final summary table

## Output format

After the short path, leave this table out: the note's line "Short path, not run: ..." stands for
it. Otherwise present a bucket-grouped summary table at the end. Leave rows blank ("—") for buckets
the session didn't touch — don't fabricate entries.

| Bucket / artifact | Status |
|---|---|
| `docs/decisions/` (ADRs) | N new (NNNN-NNNN), M updated — or "—" |
| `docs/runbooks/` | N new/updated — or "—" |
| `docs/analysis/` | N new/updated — or "—" |
| `docs/references/` | N new/updated — or "—" |
| `docs/reviews/` | N new/updated — or "—" |
| **Review findings (P0/P1/P2 caught + reviewer)** | **N findings (n fixed / n documented / n rejected) — table in handoff §7 + usage record; or "— (no review ran)"** |
| `docs/handoffs/` | the handoff, `session_N_handoff.md` or its dated name (always) + the next-session prompt **written or REFRESHED** — naming which, and never just cited (else note "no next-session prompt — stream closed") (+ parallel prompts if any) |
| **Next-session prompt PATH (step 26a)** | **REQUIRED and NOT blankable — the repo-relative path in its own fenced block, `ls`-verified, so the user can paste it into a fresh session in one action. A prose reference ("the S386 prompt") does NOT satisfy this. If no prompt was written, print the reason in this slot instead.** |
| `docs/deliverables/` | N new artifacts — or "—" |
| **`show-and-tell` explainer (step 30a)** | **REQUIRED and NOT blankable on any session with substantive findings — the committed `docs/deliverables/*.html` path, fact-verifier run, registered as a tracker artifact. Or explicit "— (nothing a non-specialist would care about)". A chat recap does NOT satisfy this: it scrolls away, and the handoff doc is written in the register the owner asked us not to use on him** |
| `docs/plans/future_sessions_plan.md` | Updated / consolidated (if Phase 5) |
| **Project tracker / ledger (step 14)** | **ALL parts of its own ritual + validator green — or explicit "— (no tracker in this repo)". Name the parts that outlive the wrap-up: PR chip pending merge, successor task filed** |
| `memory/lessons.md` | N new (total: M) |
| `memory/sessions_archive.md` | Updated — bucket footprint noted |
| `MEMORY.md` index | Updated |
| **Session usage record (step 24c)** | **REQUIRED — `~/.claude/usage-tracking/<date>_<sid8>_<project>.{json,md}` written (cost $X, N subagents) or explicit "skipped: <reason>"** |
| **Skills improved (step 24e)** | Per skill invoked: version bump + what changed, or "no change — nothing learned that generalises". If a cache/source diff was non-empty, say so and how it was reconciled |
| **Doc-freshness reverse-lint (step 24)** | **REQUIRED and NOT blankable — one of: "clean (N files scanned)" with N ≥ 1 / "N candidates surfaced in handoff doc" / "skipped: `<reason>`". "Clean" asserts the lint RAN and found nothing; if the resolver missed, or BASE was not a revision, or zero files were scanned, it is **skipped**, not clean** |
| PR | `#N` — merged / open for review. **If the tracker card was written before the PR existed, say the chip is still owed and go back for it once it merges** |
| **PR-to-card enumeration (step 25a)** | **REQUIRED — "N PRs merged this session, all N on a card" with the numbers, or the ones you went back and added. Never "the chips look right"** |
| **Own-work survival check (step 25c)** | **REQUIRED and NOT blankable — "N files + M ledger entries re-verified present on `origin/main` after the last merge", naming what you re-checked. "The PR merged green" is NOT this check** |
| **Prompt cold-start check (step 25b)** | **REQUIRED — "rehearsed by a fresh helper: N faults, all mended" (needed when something still runs, another account takes over, or there is more than one stream), or "read by me, standalone: context section + verified paths + owner-only section", or "no prompt: <reason>"** |
| Git status | All committed and pushed |

> **Six rows are NOT blankable — the usage record, the next-session prompt PATH, the two closing checks, the reverse-lint, and the `show-and-tell` explainer.**
> The reverse-lint row joined them on 2026-08-06: the step had been dead on every plugin-scope
> install (wrong root) *and* on every install (a literal `HEAD~N` scanned zero files), yet the
> table only offered "Clean / N candidates" — so a step that never ran was written up as clean.
> Steps 25a and 25b exist because on 2026-08-05 a session presented a complete
> wrap-up and the owner's follow-up question — *"is everything in the tracker, and
> would the next session know everything?"* — found a real gap on **both** halves.
> Neither is visible from inside the artifacts you just wrote: a card cannot know
> about a PR that merged after it, and you cannot judge whether a prompt stands
> alone while holding the context it omits. **If either cell is empty when you
> reach this table, go back and run step 25 before presenting.**

> **The "Session usage record" row is NOT blankable** — it is the forcing function for step 24c,
> which is otherwise easy to drop (it's a nested step late in Phase 4, after the PR merge, and the
> Phase 6 recap reads as the "finale" — the classic `multi-agent-skill-silent-phase-compression`
> tail-drop). You must either cite the written record path **or** state "skipped: <reason>". If you
> reach this table and the cell is empty, go back and run step 24c before presenting.
