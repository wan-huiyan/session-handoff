# session-handoff

A Claude Code skill for ending a work session. It writes the handoff and the next
prompt, then checks two things a written note cannot promise: **every file path in
them exists**, and **the work you merged is still on `main`**.

For people who run long or back-to-back sessions in one repository and have lost
work, or started a session from a note that pointed at nothing.

## The two checks

Run on a synthetic repository built for this example: a prompt that names a
missing file, then a later commit that drops an exported file with no conflict.
[Script](examples/closing-checks/run.sh) ·
[full output](examples/closing-checks/output.txt)

```
$ python3 check_paths.py docs/handoffs/session_2_prompt.md
MISSING        docs/handoffs/session_2_prompt.md:1  src/settings.py
path check: FAILED

$ python3 check_on_main.py <merge commit of the export PR>
GONE         src/export.py  (not on the branch)
on-main check: FAILED
```

Both exit 1 on a failure and 3 when they could not check (an empty file, a failed
fetch), so neither case reads as a pass.

What they do not do: the path check does not check function names or line
numbers. The on-main check compares lines, so a later, deliberate edit of your
lines is reported too.

## Install

```
/plugin marketplace add wan-huiyan/session-handoff
/plugin install session-handoff@wan-huiyan-session-handoff
```

Or copy the skill folder (needs `git`; the scripts need `python3`):

```bash
git clone --depth 1 https://github.com/wan-huiyan/session-handoff.git /tmp/session-handoff
mkdir -p ~/.claude/skills && cp -R /tmp/session-handoff/plugins/session-handoff ~/.claude/skills/session-handoff
```

If `~/.claude/skills/session-handoff` already exists (for example from the older
`git clone` line, which left `SKILL.md` too deep to load), remove that folder
first.

## Use

```
/session-handoff
wrap up this session
consolidate handoffs
```

Little room left, because a usage limit or a full context is near? The skill starts
with a **short path**: one file, what git can't show first, committed before anything
is polished, and a line that names the steps it left out.

A full run does eight things:

1. Reads what happened (`git log`, `git status`).
2. Writes `docs/handoffs/session_N_handoff.md`, or `session_YYYY-MM-DD_short-name_handoff.md`
   when more than one session is at work.
3. Writes or refreshes the next prompt, or says why there is none.
4. Runs the further steps that match this project and session.
5. Commits, then checks paths and code-to-label tables.
6. Pushes and opens a pull request.
7. Checks the merged work is still on `main`.
8. Reports, ending with the prompt's path in its own block.

[`SKILL.md`](plugins/session-handoff/SKILL.md) holds those steps. The rest is in
[`references/`](plugins/session-handoff/references/), read only when its row in
the table matches: sorting output into seven `docs/` folders, review findings,
lessons and memory, project trackers, GitHub issues for follow-ups, parallel
prompts, questions for the owner, handing work to a cheaper model, doc and skill
freshness checks, usage records, merging 3+ handoffs, and the recap.

Some of those steps are the author's own habits and need other tools. They are
listed, with when each applies, in
[`owner-extras.md`](plugins/session-handoff/references/owner-extras.md).

## Compared with other handoff skills

Both are MIT-licensed and worth reading. This is from their files as of
23 December 2026.

| | [mattpocock/skills `handoff`](https://github.com/mattpocock/skills/blob/688f28b/skills/productivity/handoff/SKILL.md) | [softaworks/agent-toolkit `session-handoff`](https://github.com/softaworks/agent-toolkit/tree/3027f20/skills/session-handoff) | this skill |
|---|---|---|---|
| Size | a few short paragraphs | one skill file, reference files, four scripts and evals | a core plus reference files and scripts |
| Where the handoff goes | the system temp folder | `.claude/handoffs/` | `docs/handoffs/`, committed |
| Secrets | asks the model to redact them | scans for them | no check |
| Resuming later | tells the next agent to re-check state | staleness score and resume checklist | no resume flow |
| Missing file paths | not checked | warns and lowers the score | fails |
| Merged work still on `main` | not checked | we found no such check | checked |

Pick `handoff` if you want something short that costs little context: its advice
to "check any state (branches, PRs, issues) before acting on it" is good practice
with any note. Pick softaworks if you want a secret scan and a way to resume.
Pick this one if losing merged work, or a prompt that points at nothing, has cost
you a session.

On the path row: we gave their validator and ours the same synthetic handoff,
which names one missing file. Theirs listed the file, scored it 95/100 and said
it was ready; ours failed it.
[Input](examples/compare-softaworks/handoff.md) ·
[script](examples/compare-softaworks/run.sh) ·
[output](examples/compare-softaworks/output.txt)

## With and without the skill

One invented project, handed over by agents with this skill and by agents simply
asked for a handoff. Then fresh agents started from each note and answered 15
questions about what to do next. Three runs each, marked blind:

| Step | Model | With the skill | Without | Out of |
|---|---|---|---|---|
| Write the handoff | Opus 5.6 | 21.3 | 21.0 | 22 |
| | Sonnet 5.6 | 21.7 | 21.2 | 22 |
| Start from it | Opus 5.6 | 14.3 | 14.7 | 15 |
| | Sonnet 5.6 | 14.7 | 14.3 | 15 |

**A tie.** Asked for a handoff, a current model writes a good one, and a new session
picks it up equally well. In this test the agents could open the repository and
check for themselves. What the skill adds is the two scripts above, which run the
same check every time, and the filing: neither was scored.

A third test looked at one piece of advice: writing the expected range beside each
number the next session will check, with rules for when to stop. Also level: every Sonnet and Opus run made every call right.
[Tasks, answers and scores](proof/with-and-without/).

These tests used version 1.27.0. The short path and the new handoff contents of 1.29.0
have not been tested this way yet.

## Limitations

- Cursor and other tools: the skill is written for Claude Code. To try it elsewhere, copy the whole `plugins/session-handoff` folder (not only `SKILL.md`) and point a rule at it. Not tested for this release.
- Context usage is visible in Claude Code (`/context`, the statusline's context indicator) — but this skill does not auto-fire on a context threshold. End-of-session capture is manually triggered by design: you decide when the session is "done". The opt-in SessionStart hook below closes the other half of the loop by auto-surfacing the previous session's handoff prompt at startup, and Claude Code's PreCompact/SessionEnd hooks are available if you want to build tighter automation yourself.
- Assumes `docs/` and `memory/` directory structure — creates them if missing, but works best when pre-existing
- Git-dependent for commit scanning and branch status (gracefully degrades without git)
- Requires `gh` CLI for PR status validation during consolidation and for future-to-do issue emission (skips those checks without it)
- Does not auto-trigger at session end — must be invoked explicitly
- Helper scripts (`find_own_script.sh`, `resolve_dep.sh`, `reverse_lint_step.sh`, `label_audit.py`, `session_metrics.py`, `skill_freshness_audit.py`, `sessionstart_handoff_context.py`, `check_paths.py`, `check_on_main.py`) ship with the plugin in `plugins/session-handoff/scripts/`. They are resolved from **three** roots in order: `${CLAUDE_PLUGIN_ROOT}/scripts/`, then `~/.claude/skills/session-handoff/scripts/` (git-clone install), then `~/.claude/plugins/cache/*/session-handoff/*/scripts/` (plugin install, highest version). The third is not optional — a plugin install creates neither of the first two, and checking only those made every bundled script unreachable on a plugin-scope machine. `find_own_script.sh` performs that lookup; `resolve_dep.sh` does the same for a *sibling* plugin's script. If a script resolves at none of the three, that step is reported as skipped

## Automating the loop with hooks (opt-in)

The plugin ships a SessionStart hook script, `plugins/session-handoff/scripts/sessionstart_handoff_context.py`, that checks the project for the newest `docs/handoffs/session_*_prompt.md` and — if one exists — injects a short pointer into the new session's context so Claude reads the handoff prompt before starting work. If no prompt exists (or anything goes wrong), it emits nothing and exits 0, so it never blocks startup.

**This hook is NOT registered automatically** — installing the plugin does not change your hook configuration. To opt in, add this to your `~/.claude/settings.json` (or the project's `.claude/settings.json`):

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "startup|resume",
        "hooks": [
          {
            "type": "command",
            "command": "python3 \"$HOME/.claude/skills/session-handoff/scripts/sessionstart_handoff_context.py\""
          }
        ]
      }
    ]
  }
}
```

The command above assumes the git-clone install path. For a plugin (marketplace) install, point the command at the script inside the installed plugin directory instead — or simply copy `sessionstart_handoff_context.py` somewhere stable and reference that path. The `startup|resume` matcher fires on new and resumed sessions but not on `/clear`; add `|clear` if you want the pointer after clears too.

## Development

Run the test suite (version consistency across `plugin.json`, `marketplace.json`,
`package.json`, `SKILL.md` and `CHANGELOG.md`; the bundled scripts; the
reference table):

```bash
npm test
```

`main` is **branch-protected**: changes land via pull request only, and the
`test-gate` status check must pass before merge (enforced for admins too — no direct
pushes). Solo flow:

```bash
git checkout -b fix/something
# …edit…
git push -u origin fix/something          # hook runs npm test first (see below)
gh pr create --fill
gh pr merge --squash --delete-branch --auto   # merges once test-gate is green
```

**Enable the local pre-push guard (recommended, once per clone):**

```bash
git config core.hooksPath .githooks
```

This makes `git push` run `npm test` first and **abort the push if it fails** — so a
malformed version (e.g. a `.1.9.1` leading-dot semver typo) or a cross-file version
drift fails fast on your machine instead of after you've opened a PR. It's the fast
local layer; branch protection is the authoritative server-side gate. Override the
hook in a genuine emergency with `git push --no-verify` (the server gate still applies).

## Related skills

- **[memory-hygiene](https://github.com/wan-huiyan/memory-hygiene)** v3.3+ — Source of truth for the 7-bucket `docs/` taxonomy. Deep memory cleanup + `docs/` taxonomy audit/migration beyond what session-handoff does in-line.
- **[doc-freshness-reverse-lint](https://github.com/wan-huiyan/claude-ecosystem-hygiene/tree/main/plugins/doc-freshness-reverse-lint)** — Run by the doc freshness step. Catches stale normative guidance in project docs after lessons/feedback updates. Resolved at **both** install roots (`~/.claude/skills/` and the plugin cache); if it resolves at neither, that step logs the roots it tried and the step is reported as **skipped**, never as clean.

## History

Changes by version are in [CHANGELOG.md](CHANGELOG.md). Why the longer steps
exist is in [docs/design-notes.md](docs/design-notes.md).

## License

MIT, see [LICENSE](LICENSE).
