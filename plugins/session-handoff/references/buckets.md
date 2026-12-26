# Sorting session output into the docs/ buckets (steps 5-13)

## Canonical 7-bucket docs/ taxonomy (from memory-hygiene v3.3)

Session output is **dispatched** to the right bucket — not dumped into one handoff file.
A typical rich session produces artifacts in 3-5 of these 7 buckets simultaneously.

| # | Bucket | Write here when the session produced... | Filename convention |
|---|--------|------------------------------------------|---------------------|
| 1 | `docs/decisions/` | An architectural / methodological choice worth preserving (go/no-go, tradeoff, supersession) | `NNNN-kebab-case.md` (ADR — check for duplicate numbers first) |
| 2 | `docs/runbooks/` | A new rerun / retrain / operational procedure, or updated steps to an existing one | `<verb>_<noun>.md` (e.g. `retrain_model.md`, `rerun_guide.md`) |
| 3 | `docs/analysis/` | Findings, investigations, diagnostics, discovery write-ups, exploratory analyses | `analysis_<topic>.md`, `discovery_<topic>.md`, `findings_<topic>.md` |
| 4 | `docs/references/` | New/updated schema, data dictionary, API ref, project-convention doc | `<system>_reference.md`, `data_dictionary.md`, `<topic>_dictionary.md` |
| 5 | `docs/reviews/` | Review-panel output, peer review, audit report | `review_<topic>.md`, `<topic>_audit_report.md`, `next_stage_<topic>.md` |
| 6 | `docs/handoffs/` | **Handoff doc always**; next-session prompt **always, whenever there is any next work at all** — written or REFRESHED, never merely cited (Phase 3 step 17). Skip only when you would recommend no concrete next task, and then SAY so; optional parallel prompts | `session_N_handoff.md`, `session_N+1_prompt.md`, `session_N+1b_<topic>_prompt.md`; dated names when more than one session is at work (`SKILL.md` step 2) |
| 7 | `docs/deliverables/` | External-facing artifact (client draft, published output, slide deck, PDF, XLSX) | Keep original extension; add a `.provenance.md` sibling if the artifact was generated |

**Reserved top-level file**: only `docs/README.md`. No other loose files at `docs/*`.

**Exclude from `docs/` entirely**: `__pycache__/`, `.py` scripts (belong in `scripts/`), `.DS_Store`.

If a session artifact doesn't fit any bucket, surface it to the user — don't invent an 8th bucket.

### Phase 2: Dispatch to the 7 canonical buckets

Before writing the handoff doc (Phase 1 step 2), triage everything the session produced and
decide which of the 7 buckets each artifact belongs to. The handoff doc then cross-links each
bucket output rather than duplicating its content.

5. **Triage session output.** For each significant artifact the session produced, pick a bucket
   using the taxonomy table above. If unsure between two buckets, prefer the more specific one
   (e.g., a review of an analysis → `reviews/` not `analysis/`).

6. **`docs/decisions/` — write/update ADRs** for significant architectural/methodological decisions.
   - Path: `docs/decisions/NNNN-kebab-case.md`
   - Check for duplicate ADR numbers first (grep `^\d{4}-` in `docs/decisions/`)
   - Status, Context, Decision, Consequences, Confirmation, (optional) Supersedes/SupersededBy

7. **`docs/runbooks/` — capture new or updated operational procedures.**
   - New rerun/retrain procedure → new file under `docs/runbooks/`
   - Updated steps to existing runbook → edit in place, add a dated changelog entry at the top

8. **`docs/analysis/` — write up findings and investigations.**
   - Exploratory analysis, diagnostic runs, discovery write-ups
   - Include methodology + what-would-change-the-conclusion so future sessions can re-evaluate

9. **`docs/references/` — update schemas, data dictionaries, convention docs.**
   - If the session added columns to a table, update the data dictionary
   - If the session changed project conventions, update the relevant reference doc

10. **`docs/reviews/` — write review-panel or audit output.**
    - Review reports, peer reviews, audit findings produced this session

11. **`docs/handoffs/` — always write session handoff + next prompt (`SKILL.md` steps 2-3).**

12. **`docs/deliverables/` — record external-facing artifacts.**
    - Client drafts, published outputs, slide decks, PDFs, XLSXs
    - If the artifact was generated (not hand-authored), add a `.provenance.md` sibling with
      source inputs, generation date, and regeneration command

13. **Update future plan** -> `docs/plans/future_sessions_plan.md`
    - Mark completed items as DONE
    - Add new items discovered during session
    - Update status of in-progress items
