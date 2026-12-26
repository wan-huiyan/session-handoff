---
name: session-handoff
description: "End-of-session handoff that captures session knowledge, dispatches output across the canonical 7-bucket docs/ taxonomy (decisions/runbooks/analysis/references/reviews/handoffs/deliverables — aligned with memory-hygiene v3.3), triggers a doc-freshness reverse-lint + skill-freshness audit to catch stale normative guidance, emits the future-to-do plan's follow-up items as GitHub issues, updates memory, and prepares next-session prompts. Use when: (1) user says 'wrap up', 'hand over', 'create handoff', 'end of session', 'write handoff', 'session handoff'; (2) non-trivial work session (3+ tasks) is ending; (3) context window is approaching limits; (4) user says 'consolidate', 'what's the current state', 'start here document' after parallel sessions; (5) the session produced artifacts that belong in more than one docs/ bucket (ADR + analysis + runbook + review). Includes cross-session consolidation when 3+ handoffs accumulate and a mandatory reverse-lint verify step against any lessons.md / feedback_*.md touched this session."
version: 1.28.0
triggers:
  - "wrap up"
  - "session handoff"
  - "end of session"
  - "create handoff"
  - "hand over"
  - "write handoff"
  - "consolidate"
  - "consolidate handoffs"
  - "what's the current state"
  - "start here document"
---

# Session Handoff

End a work session so the next one can start from a single prompt: write the
handoff, write the next prompt, check that every path in them exists, and check
that the merged work is still on `main`.

## When to use

- End of any non-trivial work session (3+ tasks completed)
- User says "wrap up", "hand over", "create handoff", or similar
- Before the context window approaches its limit
- After parallel sessions, when you need one "start here" document
- User says "consolidate", "what's the current state"

## How to run it

Asked only to consolidate, or what the current state is? Read
`references/consolidate.md` and do that. Otherwise do the eight steps in order. The `references/` files hold the detail. They are
part of the skill: when a row of the table in step 4 matches, read that file and
do what it says. Report each matched row as **ran** or **skipped: reason**. A step
that did not run is never written up as clean. Step numbers inside `references/`
(17, 24c, 25a) are an older, longer numbering; each file's title says which it holds.

## 1. See what happened

```bash
git log --oneline --since="today" | head -30
git status --short
```

No git repo: skip the git parts and say so in the handoff. No `docs/` or
`memory/` folder: create `docs/handoffs/`, `docs/plans/`, `memory/lessons.md`
and `memory/sessions_archive.md`. First session: write `session_1_handoff.md`.
Existing handoffs may be named differently: look for `session*handoff*` and
`*_handoff.md`.

## 2. Write the handoff

`docs/handoffs/session_N_handoff.md`:

1. What was completed, with PR numbers, test counts and key figures
2. What remains, in priority order, with file paths
3. Blockers and open issues: what is stuck, what is waiting, what failed. Also
   what is still running (program, timer, remote job), and whether it ends with you
4. Key decisions: Decision | Resolution | Rationale
5. Files modified
6. Branch status
7. Review findings. **Required if a reviewer or review panel ran**; leave the
   section out if none did (`references/handoff-doc.md` has the table)

The handoff is one of seven `docs/` folders: decisions, runbooks, analysis,
references, reviews, handoffs, deliverables. Put each other piece of output in its
own folder and link to it from the handoff (`references/buckets.md`). Then update
`docs/plans/future_sessions_plan.md`: mark done items, add new ones.

## 3. Write the next prompt

`docs/handoffs/session_N+1_prompt.md`, **whenever there is any next work at
all**. If one already exists, read it against what this session learned and edit
it. Naming an old prompt is not preparing one.

A session with no memory of yours must be able to run it. Put in it:

- the two or three documents to read first, and the findings that frame the work
- what is done, what is blocked, and why the next task matters
- the priority tasks, with specific instructions and the files to start from
- what only the owner can do, or "nothing"
- the owner's decisions in their own words with the date, apart from your reading of
  them. A yes that has been used up is listed as done, not as a task

No "see above". An open question for the owner is never a task here, because an
agent runs the prompt. Write the question itself, in one line, under what only the
owner can do, with what it blocks, or link the tick-box page that asks it. "Settle
PR #7" is not a question. Ask it in your final message too
(`references/owner-decisions.md`).

If you would not recommend any concrete next task, write no prompt, and say so in
the handoff and in your final message. If the session still has plenty of room
and the next task is small, do it now instead.

## 4. Run the steps that match

Check each condition. "When" says which step of this run it belongs to.

| Read | When it matches | When |
|---|---|---|
| `references/buckets.md` | the session made a decision, procedure, finding, schema change, review or client file | step 2 |
| `references/handoff-doc.md` | a reviewer or review panel ran | step 2 |
| `references/memory-and-lessons.md` | **always**: scan for lessons, update the sessions archive and memory index (create `memory/` if missing) | step 2 |
| `references/tracker.md` | the repo keeps a tracker, ledger, roadmap or prompt index | step 2, again after the last merge |
| `references/follow-up-issues.md` | there are new follow-ups this session will not finish | step 2 |
| `references/next-prompt.md` | the next work splits into streams, or you are unsure whether to write a prompt | step 3 |
| `references/owner-decisions.md` | something only the owner can answer | step 3 |
| `references/cheaper-model.md` | the next session will run on a cheaper model | step 3 |
| `references/consolidate.md` | 3+ handoff documents exist, or the user asks to consolidate | before the commit |
| `references/recap.md` | the session found something a non-specialist would care about, or shipped something a user can see | page before the commit, chat recap last |
| `references/owner-extras.md` | `~/.claude/usage-tracking/` exists, or an explainer-page or tick-box decision-page skill is in this session's skill list or under `~/.claude` | read at step 2 |
| `references/rehearse.md` | something still runs, another account or person takes over, or the prompt covers more than one stream | step 5 |
| `references/label-audit.md` | the label audit in step 5 does not exit 0 | step 5 |
| `references/commit-and-merge.md` | the branch was already squash-merged, or the PR holds only handoff documents | step 6 |
| `references/freshness-checks.md` | **always**: the doc lint reports its own skip. Also if a `SKILL.md` changed | after step 6 |
| `references/usage-record.md` | always report it; write it if `~/.claude/usage-tracking/` exists | after step 6 |
| `references/improve-skills.md` | you used any skill this session, this one included | after step 6 |
| `references/closing-checks.md` | a PR merged, or step 7 reports a problem | step 7 |
| `references/summary-table.md` | **always** | step 8 |
| `references/examples.md` | you want a worked example or the list of common mistakes | any |
| `references/composability.md` | a sibling skill or tool is missing | any |

## 5. Commit, then check the two documents

Commit code first, then documents. Name the paths; never `git add -A`. If you are
on `main`, branch first (`feat/sN-description`, or `docs/` for documents only).
If this branch's PR is already merged (`gh pr list --head <branch> --state
merged`), do not add to it: read `references/commit-and-merge.md`.

Then run this on the committed files. A file that is only in your working copy
fails the path check, because the next session will not have it.

```bash
FOS="${CLAUDE_PLUGIN_ROOT:+${CLAUDE_PLUGIN_ROOT}/scripts/find_own_script.sh}"
[ -f "$FOS" ] || FOS="$HOME/.claude/skills/session-handoff/scripts/find_own_script.sh"
[ -f "$FOS" ] || FOS="$(find -L "$HOME/.claude/plugins/cache" -mindepth 5 -maxdepth 5 \
    -path '*/session-handoff/*/scripts/find_own_script.sh' 2>/dev/null \
  | awk -F/ '{print $(NF-2)"\t"$0}' | sort -V -k1,1 | tail -1 | cut -f2-)"

HANDOFF="docs/handoffs/session_N_handoff.md"   # your real file names
PROMPT="docs/handoffs/session_N+1_prompt.md"   # set to "" if you wrote none

if S="$(sh "$FOS" label_audit.py)"; then
  python3 "$S" "$HANDOFF" ${PROMPT:+"$PROMPT"}; echo "label audit: exit $?"
else echo "label audit: SKIPPED, script not found"; fi
if S="$(sh "$FOS" check_paths.py)"; then
  python3 "$S" "$HANDOFF" ${PROMPT:+"$PROMPT"}; echo "path check: exit $?"
else echo "path check: SKIPPED, script not found"; fi
```

- **Path check** exit 1: fix each path, or mark its line `(new)` for a file the
  next session will create, `(deleted)` for one you removed, `(not committed)` for
  a leftover you name but leave out of git. Never use that last one on a file the
  next session has to open. Exit 3 means it could not check: say that.
- **Label audit** exit 1: a table maps codes to meanings with no source. Tag each
  row `[verified: path:line]` or `[HYPOTHESIS]`.

Then test the prompt on somebody with no memory of this session. If something still
runs, another account takes over, or there is more than one stream, give a fresh
helper only the prompt and let it say what it would do first and what would go wrong
(`references/rehearse.md`). Otherwise read it yourself that way: does it carry the
context, or only the task? Would you have to add "but also read X"? Then X goes in.

## 6. Push and open the pull request

```bash
git push -u origin <branch-name>
gh pr create --title "feat(sN): <summary>" --body "<summary, test plan, line counts>"
```

Use `docs(sN):` for documents only. Leave a PR with code, tests or deploy changes
open for a person unless the user asked you to merge. A PR holding only handoff
documents is reviewed by an agent and squash-merged
(`references/commit-and-merge.md`).

## 7. Check the merged work is still on main

A green, merged PR is not proof that your work survived: a later merge from a
stale tree can delete or roll back files, with or without a conflict. Run this
**after the last merge of the session**, giving it the merge commit of every PR
this session merged.

```bash
gh pr list --state merged --limit 30 --json number,mergedAt,mergeCommit \
  --jq '.[] | select(.mergedAt > "<session-start-ISO>") | "\(.number) \(.mergeCommit.oid)"'

FOS="${CLAUDE_PLUGIN_ROOT:+${CLAUDE_PLUGIN_ROOT}/scripts/find_own_script.sh}"
[ -f "$FOS" ] || FOS="$HOME/.claude/skills/session-handoff/scripts/find_own_script.sh"
[ -f "$FOS" ] || FOS="$(find -L "$HOME/.claude/plugins/cache" -mindepth 5 -maxdepth 5 \
    -path '*/session-handoff/*/scripts/find_own_script.sh' 2>/dev/null \
  | awk -F/ '{print $(NF-2)"\t"$0}' | sort -V -k1,1 | tail -1 | cut -f2-)"

if S="$(sh "$FOS" check_on_main.py)"; then
  python3 "$S" <merge-commit> [<merge-commit> ...]
else echo "on-main check: SKIPPED, script not found"; fi
```

Exit 0: every file holds your change. Exit 1: restore what is missing from the
last commit that had it (never `git revert` the other PR), and tell the other
sessions. `references/closing-checks.md` has the two commands that show how it was
lost: run them before you write the cause down. Exit 3: it could not check, for
example the fetch failed. Report that, not "clean". Nothing merged yet: report
"skipped: no PR merged".

## 8. Report

Fill the table in `references/summary-table.md`. These rows are never left blank:
next-session prompt path, PR-to-card list, own-work check (step 7), prompt
cold-start check (step 5), doc lint, usage record, explainer page. Write
"skipped: reason" where one did not run.

**End with the prompt's repo-relative path, alone in a fenced block**, so it can
be pasted into a new session. Run `ls` on it first. In the line above the block,
give the full path of the folder to start that session in.

```
docs/handoffs/session_N+1_prompt.md
```

No prompt: put `no next-session prompt: stream closed` in the same block. More
than one: the first to run goes first, each in its own block.
