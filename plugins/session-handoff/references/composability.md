# Inputs, outputs, dependencies and scope

## Composability

### Input / Output Contract

**Input:** Invoked at end of a work session. Reads git log, memory files, and project structure.
For consolidation: reads all existing handoff docs and validates against git/GitHub state.

**Output:** Handoff doc, updated memory/lessons, next session prompt, sessions archive entry,
ADRs, and optionally a consolidated plan. All files are committed and pushed.

### Dependencies

- Requires `git` for commit history and status
- Requires `gh` CLI for PR status checks (gracefully degrades without it)
- Works with any project structure that uses `docs/` and `memory/` directories (creates them if missing)
- **Optional (recommended):** the `doc-freshness-reverse-lint` skill. Phase 4 step 24 resolves its
  `reverse_lint.py` at **two** locations, in order:
  1. `$HOME/.claude/skills/doc-freshness-reverse-lint/scripts/reverse_lint.py` — git-clone or
     personal-scope install
  2. `$HOME/.claude/plugins/cache/*/doc-freshness-reverse-lint/*/scripts/reverse_lint.py` — plugin
     install, highest version wins

  Resolution is done by the bundled `scripts/resolve_dep.sh`, not inline: `CLAUDE_PLUGIN_ROOT`
  points at *this* plugin's root and cannot reach a sibling plugin. Both roots are required,
  because a plugin install never creates the `~/.claude/skills/` path — checking only the first
  made an installed plugin report as missing. Version ranking is on the version segment alone,
  so a second marketplace cannot make an older copy win. If neither root resolves, step 24 logs
  the roots it tried, reports the step as **skipped**, and continues. Install from
  `https://github.com/wan-huiyan/claude-ecosystem-hygiene/tree/main/plugins/doc-freshness-reverse-lint`.
- **Taxonomy source of truth:** `memory-hygiene` v3.1+ defines the 7-bucket `docs/` taxonomy.
  Run `memory-hygiene` with `--migrate` if the target project's `docs/` has drifted from the taxonomy
  (loose files at `docs/*`, non-canonical subdirs, `handoff/` + `handoffs/` duplicates, etc.).

### Scope Boundaries

- **Use this skill when** wrapping up a work session or consolidating after parallel sessions
- **Do NOT use for** mid-session progress updates (just use git commits), unless a limit may cut
  the session off: then keep the living note from the short path in `SKILL.md`
- **Counterpart:** run `memory-hygiene` after 10+ sessions or when `docs/` has drifted. It cleans
  persistent memory and audits `docs/` against the same seven folders
- **Hand off to** `memory-hygiene` for deep memory cleanup beyond what Phase 4 covers, and for
  full `docs/` taxonomy audits / migration branches
- **Hand off to** `doc-freshness-reverse-lint` (invoked automatically in Phase 4 step 24) for
  catching stale normative guidance in project docs after memory updates
