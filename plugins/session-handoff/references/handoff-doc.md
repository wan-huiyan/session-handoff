# The handoff document (steps 1-2), with the review findings table

### Phase 1: Capture (what happened)

1. **Scan git log** for all commits this session:
   ```bash
   git log --oneline --since="today" | head -30
   ```

2. **Write handoff doc** -> `docs/handoffs/session_N_handoff.md`
   - Section 1: What was completed (with specifics — PRs, test counts, key metrics)
   - Section 2: What remains (prioritised, with file pointers)
   - Section 3: Blockers & open issues (what's stuck, what's waiting on external input, what failed)
   - Section 4: Key decisions (table: Decision | Resolution | Rationale)
   - Section 5: Files modified (table)
   - Section 6: Branch status
   - Section 7 (**REQUIRED when a review panel or code-review agent ran this session** — `roundtable:agent-review-panel`, `/code-review`, `requesting-code-review`, or any reviewer subagent): **Review findings** — a table of every P0/P1/P2 the reviewers caught, **which reviewer caught each** (persona + speciality / VoltAgent `subagent_type`), and its disposition. This makes the cost of the review gate legible, shows whether the panel earned its keep, and — accumulated across sessions — reveals which perspectives reliably catch which bug classes (so future panels can be staffed deliberately). Use this shape:

     | Severity | Finding (one line) | Caught by (persona · speciality) | Disposition |
     |---|---|---|---|
     | P1 | Client `.j2` rendered new negative phrases as "inconclusive" — contradicted the headline | Correctness Hawk · `voltagent-qa-sec:code-reviewer` | Fixed `7ae73a0` |
     | P1 | `_mechanism_story` ungated by framing (gap #2) | Architecture Critic · `voltagent-qa-sec:architect-reviewer` | Fixed `7ae73a0` |
     | P2 | Sign-label bug: P(positive) mislabeled "probability of a negative effect" | Correctness Hawk · `voltagent-qa-sec:code-reviewer` | Fixed `7ae73a0` |
     | P3 | MIXED override is a 3rd behaviour change | Devil's Advocate · generic | Documented (accepted) |

     Rules: one row per finding the panel **raised** (not just the ones you fixed) — include `Documented`/`Rejected` dispositions so a deferred-but-real concern isn't lost. Cite the fixing commit/PR for `Fixed`. If a finding was caught by multiple reviewers, list the primary + "(+N concur)". If **no** review ran this session, omit the section entirely (don't fabricate a clean-bill row). Pull the data from the review report's Action Items table + `integration_log.jsonl` (disposition/epistemic label) when those exist — don't reconstruct from memory.
