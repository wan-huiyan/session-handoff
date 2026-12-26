# Writing items 3 to 7 of the handoff (step 2)

The list itself is in `SKILL.md`, step 2. This page shows how to write the items the
next session can't look up in the repository.

**Name.** Older handoffs may be named another way: look for `*handoff*.md` too. Name new
ones as `SKILL.md` says, and check that no file has the name you picked. The first is
`session_1_handoff.md`.

**From a living note to the full handoff.** If the limit never came, turn the early note
into the two documents. Drop its "In progress since" line, and its "Short path, not run:"
line, or it counts as a handoff.

**What still runs (item 3).** One line each: what, where, how to see it, the exact
command to start it again, whether it ends with this session.

**Refusals (item 3).** Say what was refused, by whom or by which guard, when, and what
you did instead. If it is listed as "still to do", the next session tries it again, or
looks for a way around it.

> 2026-03-04 14:10 UTC. The pre-push hook refused the branch: 2 tests fail. Refused,
> not worked around. The commit is only on this machine, see item 6.

**Promises (item 3).** To whom, what, and by when. The other session is still waiting.

**The owner's words (item 4).** Quote them with date and place (chat, issue, page).
Put your reading on its own line, marked as yours.

**Changes outside the repository (item 5).** No commit records them and no checkout
undoes them. Write each one down when you make it:

| Time | What changed | Way back |
|---|---|---|
| 2026-03-04 13:52 UTC | added a start-up hook to the user settings file | delete that one entry; the file as it was is `settings.json.bak` beside it |
| 2026-03-04 14:20 UTC | installed `jq` 1.7 with the package manager | `brew uninstall jq` |

**Only on this machine (item 6).** Commit and push what you can. For the rest give the
machine and the full path:

- `git log --oneline --branches --not --remotes`: commits that no remote has. Leave out
  other sessions' branches, and branches that were squash-merged
- `git stash list`, and `git status --short` in each worktree that is yours
- anything the next session needs in a temporary folder: move it to a lasting one now,
  because a restart empties it

**Review findings (item 7).** Required when a review panel or code-review agent ran this
session (`roundtable:agent-review-panel`, `/code-review`, `requesting-code-review`, or any
reviewer subagent): a table of every P0/P1/P2 the reviewers caught, **which reviewer caught each** (persona + speciality / VoltAgent `subagent_type`), and its disposition. This makes the cost of the review gate legible, shows whether the panel earned its keep, and — accumulated across sessions — reveals which perspectives reliably catch which bug classes (so future panels can be staffed deliberately). Use this shape:

| Severity | Finding (one line) | Caught by (persona · speciality) | Disposition |
|---|---|---|---|
| P1 | Email template printed "no change" for a real drop — contradicted the headline | Correctness Hawk · `voltagent-qa-sec:code-reviewer` | Fixed `7ae73a0` |
| P1 | `build_summary` ran without checking its input | Architecture Critic · `voltagent-qa-sec:architect-reviewer` | Fixed `7ae73a0` |
| P2 | A probability of success was labelled as a probability of failure | Correctness Hawk · `voltagent-qa-sec:code-reviewer` | Fixed `7ae73a0` |
| P3 | The override is a third behaviour change | Devil's Advocate · generic | Documented (accepted) |

Rules: one row per finding the panel **raised** (not just the ones you fixed) — include `Documented`/`Rejected` dispositions so a deferred-but-real concern isn't lost. Cite the fixing commit/PR for `Fixed`. If a finding was caught by multiple reviewers, list the primary + "(+N concur)". If **no** review ran this session, omit the section entirely (don't fabricate a clean-bill row). Pull the data from the review report's Action Items table + `integration_log.jsonl` (disposition/epistemic label) when those exist — don't reconstruct from memory.
