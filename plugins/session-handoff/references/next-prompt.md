# The next-session prompt and parallel prompts (steps 17-18)

### Phase 3: Prepare (next session)

17. **Prepare the next session prompt — ALWAYS, if there is any next work at all** -> `docs/handoffs/session_N+1_prompt.md`, or the dated name from `SKILL.md` step 2

    **PREPARING IT IS PART OF THE HANDOFF. Pointing at a prompt that already exists
    does NOT count** (owner's instruction, 2026-08-04: *"please always prep next
    session prompt if available at all as part of the session handoff"*). A prompt
    written earlier in the SAME session is stale by the end of it — it was drafted
    before the session's later findings, and the receiving session executes it
    trusting that it is current. So:

    - **A prompt already exists?** Re-read it against what the session actually
      learned, and EDIT it. Fold in every gap you would otherwise have written into
      the handoff as "the obvious first move" — as a numbered step, with its inputs.
      Anything left as "whoever picks this up should scope X" belongs to nobody.
    - **Verify the paths and recipes you put in it.** A prompt is executed by
      someone who trusts it. (2026-08-04: a handoff asserted "every card carries its
      placement label" in five documents; the card carried no such thing, and the
      builder stripped it on purpose. The claim survived because nobody ran it.)
    - **Multiple live prompts?** Say which is FIRST and why, and mark any whose
      premise the session moved.

    - **Anything in the prompt that is a QUESTION FOR THE OWNER does not belong in
      the prompt at all** — see step 17b. A next-session prompt is executed by an
      agent; a decision the owner has to make blocks that agent and rots while it
      waits. Do say what is being waited on: link the page that asks it, or, with no
      page, write the question in one line under "only the owner can" with what it
      blocks. "PR #7 is held for the owner" does not tell the next session why.

18. **Write parallel session prompts** when upcoming work can be split into independent streams

    **When to split:** If the next session's scope contains 2+ tasks with **zero file overlap**, split
    them into separate prompts that can run simultaneously on separate branches.

    **File overlap check:** For each task, list the files it will modify. If the sets are disjoint
    (e.g., `shared/features/` + `pipelines/` vs `dashboard/` only), they're safe to parallelize.

    **Naming convention:** `session_N+1_prompt.md` (primary) + `session_N+1b_[topic]_prompt.md` (parallel).
    Use a short descriptive suffix like `_card_redesign` or `_cleanup`.
    With dated names each stream has its own: `session_YYYY-MM-DD_card-redesign_prompt.md`.

    **Each parallel prompt must include:**
    - Its own branch name (e.g., `feat/s71-search-v2` vs `feat/s71b-card-redesign`)
    - A "Parallel session" section naming the other stream + confirming no file overlap
    - Any shared prerequisites (e.g., "merge PR #N first, then branch from main")
    - Its own guardrails (test count, deploy restrictions)

    **Skip splitting when:**
    - Tasks share files or have ordering dependencies
    - One task is trivially small (< 15 min) — just sequence it
    - The user hasn't expressed interest in parallel execution
