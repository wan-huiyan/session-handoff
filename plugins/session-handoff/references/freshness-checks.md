# Doc and skill freshness checks (steps 24 and 24b)

24. **Doc freshness reverse-lint** — catch stale normative guidance in project docs/ after this session's lessons.
    The PostToolUse hook on Edit|Write already fires on memory-file edits, but this explicit pass catches:
    - Lessons added outside a hooked Edit (e.g., via in-memory batch)
    - Consolidated reports surfaced in the handoff doc itself

    The logic is a bundled script, not a snippet here, so it can be executed and tested.
    See `scripts/reverse_lint_step.sh` — while it lived in this file as a fenced block it
    carried two undetected defects that both reported themselves as "clean".

    ```bash
    # THE BOOTSTRAP NEEDS ALL THREE ROOTS. A plugin-scope install creates neither of the
    # first two: CLAUDE_PLUGIN_ROOT is often unset in the shell a step runs in, and
    # ~/.claude/skills/session-handoff/ does not exist at all — the plugin lives under
    # ~/.claude/plugins/cache/<marketplace>/session-handoff/<version>/. Checking only the
    # first two is the same defect this release fixes one level down, so do not trim it.
    FOS="${CLAUDE_PLUGIN_ROOT:+${CLAUDE_PLUGIN_ROOT}/scripts/find_own_script.sh}"
    [ -f "$FOS" ] || FOS="$HOME/.claude/skills/session-handoff/scripts/find_own_script.sh"
    [ -f "$FOS" ] || FOS="$(find -L "$HOME/.claude/plugins/cache" -mindepth 5 -maxdepth 5 \
        -path '*/session-handoff/*/scripts/find_own_script.sh' 2>/dev/null \
      | awk -F/ '{print $(NF-2)"\t"$0}' | sort -V -k1,1 | tail -1 | cut -f2-)"

    # BASE is the SHA this session started from. Substitute a real one. "HEAD~N" is a
    # placeholder, not a revision — the script reports SKIPPED rather than scanning
    # nothing and calling it clean.
    BASE="${SESSION_BASE_SHA:-$(git rev-parse --verify --quiet HEAD~1 || git rev-parse --verify HEAD)}"

    if [ ! -f "$FOS" ]; then
      echo "reverse-lint: SKIPPED — find_own_script.sh not found at any of the three roots"
    elif ! STEP="$(sh "$FOS" reverse_lint_step.sh)"; then
      echo "reverse-lint: SKIPPED — $STEP"
    else
      sh "$STEP" "$BASE"
    fi
    ```

    The script prints exactly one status line, always, in one of three shapes:
    `reverse-lint: clean (N file(s) scanned)` · `reverse-lint: N candidate(s) — see output
    above` · `reverse-lint: SKIPPED — <reason>`. Copy that line into the summary table.

    **Wire behavior:**
    - Zero candidates but N ≥ 1 scanned → "clean (N file(s) scanned)" in the summary table
    - ≥1 candidate → add a **"Stale docs to review"** section to `session_N_handoff.md` with
      `file:line` references and the triggering rule. **Never auto-edit** the flagged docs; the
      human decides what to update.
    - If the resolver fails, or `BASE` is not a real revision (or shares no history with
      `HEAD`), report the step as **skipped** in
      the summary table — **never as clean**. "Clean" and "never ran" must not look alike.
    - **A benign SKIPPED is common and is not a defect — say which kind it is.** The
      lint scans lesson/axiom/feedback files tracked *in the repo*. In a project whose
      memory lives outside the repo (e.g. `~/.claude/projects/<slug>/memory/`), it
      correctly reports `SKIPPED — no lessons/axioms/feedback files changed` even
      after a session writes several memory files. Report that verbatim rather than
      as "clean" (it did not scan them) or as a failure (nothing is wrong).
    - **Never report a bare "not installed."** That is a claim about install state; all you
      actually know is that a lookup missed. Say "not found" and print the roots tried. This
      skill is usually installed as a *plugin*, and a bare "not installed" has already been
      misread by a human as proof of absence when it was installed the whole time.

24b. **Skill freshness audit** (per axiom #21) — if any `SKILL.md` was edited this session, run the freshness check:

    ```bash
    # Same BASE contract as step 24 — a real SHA, never a literal HEAD~N. Re-derive it
    # here if you are running this block on its own rather than straight after step 24.
    BASE="${BASE:-${SESSION_BASE_SHA:-$(git rev-parse --verify --quiet HEAD~1 || git rev-parse --verify HEAD)}}"

    if ! git rev-parse --verify --quiet "$BASE" >/dev/null; then
      echo "skill-freshness: SKIPPED — BASE '$BASE' is not a revision"
    elif ! git merge-base "$BASE" HEAD >/dev/null 2>&1; then
      # Three dots need a fork point. No shared history means no answer — say so
      # rather than let an erroring diff read as "no SKILL.md was touched".
      echo "skill-freshness: SKIPPED — BASE '$BASE' shares no history with HEAD"
    elif git diff --name-only "$BASE"...HEAD | grep -qE '(^|/)SKILL\.md$'; then
      # Resolve the bundled script — plugin install first, then git-clone install:
      SFA="${CLAUDE_PLUGIN_ROOT:+${CLAUDE_PLUGIN_ROOT}/scripts/skill_freshness_audit.py}"
      [ -f "$SFA" ] || SFA="$HOME/.claude/skills/session-handoff/scripts/skill_freshness_audit.py"
      [ -f "$SFA" ] || SFA="$(find -L "$HOME/.claude/plugins/cache" -mindepth 5 -maxdepth 5 \
          -path '*/session-handoff/*/scripts/skill_freshness_audit.py' 2>/dev/null \
        | awk -F/ '{print $(NF-2)"\t"$0}' | sort -V -k1,1 | tail -1 | cut -f2-)"

      # Guard the invocation. Without this, SFA holds a non-existent path and python3
      # exits 2 with "can't open file" — the graceful fallback below was unreachable.
      if [ -f "$SFA" ]; then
        python3 "$SFA" --human
      else
        echo "skill_freshness_audit: not found — tried \$CLAUDE_PLUGIN_ROOT/scripts/ and" \
             "\$HOME/.claude/skills/session-handoff/scripts/"
      fi
    fi
    ```

    Flags any skill whose `last_verified` has aged past `staleness_window_days` (default 90), or that opts into the freshness contract without declaring one. **Never auto-bump** `last_verified` — surface candidates for human verification and add them to the "Stale docs to review" section of the handoff doc.

    Skip silently if no SKILL.md was touched. If the audit script resolves at neither location, log
    "skill_freshness_audit: not found — tried &lt;both paths&gt;" and continue, and report the step as
    **skipped** rather than clean. See the naming rule in step 24: never a bare "not installed".

    **WHAT THIS AUDIT DOES NOT LOOK AT: the copy you edited.** It scans the two roots a
    skill is INSTALLED under — `~/.claude/skills/` and `~/.claude/plugins/cache/` — and
    nothing else. A plugin skill's SOURCE repo is a third place: a marketplace checkout
    under `~/.claude/plugins/marketplaces/<marketplace>/`, or a clone anywhere on disk.
    That is the copy **step 24e tells you to edit**, and the audit never opens it. Measured
    2026-08-07 on the author's machine: the audit reported 247 skills and named
    `session-handoff` from
    `~/.claude/plugins/cache/wan-huiyan-session-handoff/session-handoff/1.20.0/SKILL.md`,
    zero results from any `marketplaces/` path, while the source repo being edited was at
    **1.21.0**. It passed, on the wrong file, one version behind. Two more reasons the pass
    means less than it looks: the trigger is `git diff … | grep SKILL.md` in the CURRENT
    repo, so editing a plugin skill in a *separate* repo does not fire the audit at all;
    and the cache copy's age comes from `mtime`, which is the install time, so it reads
    `0d` whatever the file says.

    **So when the SKILL.md you edited is a plugin skill, verify it directly instead.** Two
    things, neither of which this audit can tell you:
    - **The version bumped everywhere that plugin's own repo records it.** Do not trust a
      remembered list — `grep -rn '"version"\|^version:'` the repo and read its manifest
      test. In THIS repo it is five places: `plugins/<skill>/SKILL.md` frontmatter,
      `plugins/<skill>/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`,
      `package.json`, and the newest `## Version History` entry in `CHANGELOG.md`.
      `tests/manifest-consistency.test.mjs` enforces all five — the CHANGELOG entry is the
      one that gets forgotten, and it grew its own check because bumping the manifests
      without the changelog reads to a user as "that fix isn't in my version".
    - **That repo's own gates ran** — for this one, `npm test` (also enforced by the
      `.githooks/pre-push` hook and the `test-gate` status check).

    **The general form, and it is the more useful half: an audit that reports "all clean"
    without naming what it examined has told you nothing.** Prefer a check that PRINTS ITS
    SCOPE, then compare that scope against the path of the thing you actually changed.
    `skill_freshness_audit.py --human` does print its roots on its first line — read that
    line rather than the "All skills fresh." at the bottom. This is the same failure this
    skill already carries twice — step 24's reverse-lint reported clean while scanning zero
    files (v1.17.0), and this audit reported nothing while scanning one root of two
    (v1.17.0). Green over an empty set is not evidence.
