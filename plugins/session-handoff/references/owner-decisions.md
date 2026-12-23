# Questions only the owner can answer (step 17b)

17b. **Owner decisions go on a tickable page, not into prose — use `promptback`
     (standing preference, set 2026-08-06).**

    If the session ends with anything only the owner can answer — a shape to
    approve, options to choose between, a ruling to confirm — **do not leave it as
    a bulleted list in the handoff and do not ask it in chat alone.** Both make the
    owner reconstruct structured answers from unstructured reading, usually on a
    phone, and the answer arrives as prose someone then has to interpret.

    Instead: load `promptback` and put the questions on a page they can tick, with
    a button that copies their answers back as one pasteable prompt. If the session
    also produced a `show-and-tell` explainer, the widgets belong IN that page,
    under each question's own context — not in a second document.

    Three things that make the difference between a page that works and one that
    wastes the owner's attention:

    - **Question-specific chips, and the exact token decoded beside them.** A bare
      `[APPROVE]` is ambiguous on a recommendation-shaped question — approve the
      change, or approve the status quo the report defended? The copied prompt must
      carry its own "Meaning of ticks" key naming the literal token.
    - **Every question must still be the owner's to answer when you ship it.**
      Check what parallel sessions hold before writing the page: a tickable question
      that someone else already picked up is worse than no question, because it
      spends attention and produces a decision that collides. If you cannot verify,
      say so on the page.
    - **Verify by driving the widgets, not by reading the HTML.** The copied text is
      assembled at runtime from hand-written attributes; a chip that fails to persist
      looks perfect on screen. A headless harness beats a browser check that may not
      be runnable.

    **Then the handoff and the next-session prompt point AT that page** and say the
    work is blocked on the owner's ticks — rather than restating the questions,
    which creates two places for the answer to land.

    **No page, because `promptback` was not found?** Then ask the question in your
    final message, and write it in full, in one line, in the handoff and in the
    prompt's "only the owner can" section, with what it blocks.

    **The one case for skipping (and then SAY so, in the handoff and the summary).**
    A next-session prompt is for carrying *forward-looking work* across a session
    boundary. If the session closed its stream and you would NOT recommend a concrete
    next task — the only "open" items are explicit do-not-build observations,
    tracked-elsewhere backlog, or pure guardrails-for-hypothetical-future-work —
    **do not manufacture one.** A prompt that says "nothing forced here, here's
    accurate state" is overhead the user has asked you not to produce: the handoff
    doc (Phase 1) already captures state, and manufacturing a to-do-less prompt reads
    as dragging the session on. In that case, note in the handoff doc + final summary
    "no next-session prompt — stream closed, no recommended next action" and stop.

    **Write the prompt only when** you would genuinely tell the next session "do X
    next" — a real, scoped, recommended task (or a hard blocker that a future session
    must pick up). Then include:
    - Key context (what's done, what's blocked)
    - Start files to read (include bucket-specific outputs from Phase 2)
    - Priority tasks with specific instructions
    - Research context

    Corollary (user preference — [[feedback_resolve_now_when_context_healthy]]): if
    there IS a recommended next task and the session is still under ~30% context,
    prefer to just DO it now rather than write a prompt and stop. The prompt is for
    work that genuinely can't finish now (context exhaustion, hard blocker, user
    decision needed). Don't drag a closed session on, and don't defer tractable work.
