# Improve the skills you used (step 24e)

24e. **Improve the skills you USED this session — the ritual, not just the audit.**

    Step 24b checks whether a skill's `last_verified` has gone stale. This is the
    other half and it is the one that compounds: **a skill you just executed end to
    end is a skill you now have evidence about**, and that evidence evaporates when
    the session closes. Standing instruction from the owner, 2026-08-07: *"please
    update any skills you used in this session that you feel like needs an improve
    based on what you learned."*

    For each skill invoked this session, ask the three questions that produce real
    edits rather than nervous ones:

    - **Did a step mislead, or read as clean when it had not run?** That is the
      highest-value fix, because it is invisible from inside the artifacts.
    - **Did you have to work something out that the skill could have told you?**
      A trap you hit, a resolution order you had to discover, a wrong default.
    - **Did a step fire and produce nothing useful?** Say so in the skill, so the
      next session does not read a benign SKIPPED as a defect.

    **Do NOT rewrite a skill because the session merely went well.** No edit is the
    correct outcome most of the time; a skill that grows a paragraph per session
    becomes unreadable, and unreadable is how steps get silently dropped.

    **THE TRAP, and it cost this step its own first attempt: EDIT THE SOURCE, BUT
    DIFF THE CACHE AGAINST IT FIRST — THE CACHE CAN BE AHEAD.** A skill you run
    lives at `~/.claude/plugins/cache/<marketplace>/<skill>/<version>/SKILL.md`,
    which is a *copy*. Its source repo is named in the sibling
    `.claude-plugin/plugin.json` under `repository`. On 2026-08-07 the cache copy of
    THIS skill was **53 lines longer** than the same version in its source repo, and
    the extra 53 lines were an entire step recording a preference the owner had set
    — present in no commit on any branch. Both copies declared `1.18.0`. Publishing
    an edit made against the source would have deleted it, silently.

    So the order is:

    ```bash
    CACHE=~/.claude/plugins/cache/<marketplace>/<skill>/<version>/SKILL.md
    SRC=<source-repo>/plugins/<skill>/SKILL.md          # `repository` in plugin.json
    diff "$SRC" "$CACHE"        # MUST be empty before you edit either one
    ```

    If it is not empty, **reconcile before improving** — rescue whatever the cache
    holds into the source as its own commit, so the rescue is reviewable separately
    from your change. Then edit the source, and re-sync the cache afterwards so the
    two agree and the next session's diff is clean. This is
    `the-artefact-may-not-be-the-one-you-built` at the skill layer: the remedy for
    staleness is exactly where staleness gets created.

    Report each skill edited in the summary table with the version bump, or
    "no change — nothing learned that generalises".
