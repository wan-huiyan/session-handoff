---
name: session-handoff
description: "Write the end-of-session handoff and the next session's prompt, then check that every path in them exists and that merged work is still on main. Use when the user says 'wrap up', 'hand over', 'write handoff', 'create handoff', 'session handoff', 'end of session', 'consolidate handoffs', 'what's the current state' or 'start here document', when a long session ends, or when a usage limit or a full context window is near."
version: 1.30.0
---

# Session Handoff

End a work session so the next one can start from a single prompt.

## Short path: little room left

Take it when a usage limit or a full context is near, or the user says it is
urgent. One file, named as step 3 names the prompt, serves as both documents.

1. Run step 1's block. Then write what git can't show first: the goal, folder, branch
   and next action; then from step 2's list items 3, 4, 5, 6, 2, 7 (open findings), 1.
2. Commit it before you polish. On `main` or a merged branch, start a new branch
   first. Naming the file keeps other staged work out. Then push. If a commit or push
   is refused, don't force it: the note says so.

   ```bash
   NOTE="docs/handoffs/session_N+1_prompt.md"   # your real file name
   git add "$NOTE" && git commit -m "docs: handoff" -- "$NOTE"
   ```
3. Commit and push your own unfinished work, by name, on its branch. Then correct
   item 6 in the note, commit and push again.
4. Leave out the rest: memory, tracker, follow-ups, pull request, checks, summary. The
   note says so, `Short path, not run: <steps>`. End with step 8's block.

**A limit may come later?** Write this file early. Until you finish, its first line is
`In progress since <time>; cut off if the last entry is old`. After each step add a
line with the time from `date`, correct what is outdated, and commit.

## How to run it

Asked only to consolidate, or what the current state is? Read
`references/consolidate.md` and do that. Otherwise do the eight steps in order. When a
row of the table in step 4 matches, do what that file says. Report each matched row as
**ran** or **skipped: reason**, never as clean if it did not run. Step numbers inside
`references/` (17, 24c) are an older numbering, given in each file's title.

## 1. See what happened

```bash
date '+%F %H:%M %Z'
git log --since="today" --date=iso --format='%h %ad %s' | head -30
git status --short; git stash list
git log --oneline HEAD --not --remotes | head -30   # only on this machine
```

Take every time from `date`, git or the service, never from memory.

No git repo: skip the git parts and say so. Create what is missing of `docs/handoffs/`,
`docs/plans/`, `memory/lessons.md` and `memory/sessions_archive.md`.

## 2. Write the handoff

`docs/handoffs/session_N_handoff.md`. If other sessions are at work, or you can't
tell, use `session_YYYY-MM-DD_short-name_handoff.md`: two sessions would pick the
same N. Keep the start and the ending, because the start-up hook looks for them.

1. What was completed, with PR numbers, test counts and key figures
2. What remains, in priority order, with file paths
3. Blockers: what is stuck, waiting or failed. What still runs (program, timer, remote
   job): the command to restart it, what is saved, whether it ends with you. What a
   guard or a person refused, written as refused, not as "to do". Promises to other
   sessions, with dates
4. Key decisions: Decision | Resolution | Rationale. The owner's words with date and
   place, apart from your reading of them
5. Files modified. Changes outside the repository (settings, installed tools, files in
   the home folder): each with its time and the exact way back
6. Branch status. What exists only on this machine: commits not pushed, stashes,
   uncommitted files, temporary folders that a restart empties
7. Review findings. **Required if a reviewer or review panel ran**; else leave it out

Never write down a password or key, also not inside a command.

Put each other piece of output in its own `docs/` folder and link to it
(`references/buckets.md`). Then update `docs/plans/future_sessions_plan.md`: mark
done items, add new ones.

## 3. Write the next prompt

`docs/handoffs/session_N+1_prompt.md`, or the handoff's dated name ending in
`_prompt.md`, **whenever there is any next work at all**. If one already exists, read
it against what this session learned and edit it.

A session with no memory of yours must be able to run it:

- the two or three documents to read first, and the findings that frame the work
- what is done, what is blocked, and why the next task matters
- the priority tasks, with specific instructions and the files to start from
- what only the owner can do, or "nothing"
- item 4's owner decisions. A yes that has been used up is listed as done, not as a task
- items 3, 5 and 6 where they touch the next work

No "see above". An open question for the owner is never a task here, because an
agent runs the prompt. Write the question itself, in one line, with what it blocks,
under what only the owner can do. Ask it in your final message too.

No next task to recommend: write no prompt, and say so in the handoff and your final
message. A small next task and plenty of room: do it now.

## 4. Run the steps that match

| Read | When it matches | When |
|---|---|---|
| `references/buckets.md` | there is a decision, procedure, finding, schema change, review or client file | step 2 |
| `references/handoff-doc.md` | items 3 to 7 have anything in them | step 2 |
| `references/memory-and-lessons.md` | **always**: scan for lessons, update the sessions archive and memory index | step 2 |
| `references/tracker.md` | the repo keeps a tracker, ledger, roadmap or prompt index | step 2, again after the last merge |
| `references/follow-up-issues.md` | new follow-ups stay unfinished | step 2 |
| `references/next-prompt.md` | the next work splits into streams | step 3 |
| `references/owner-decisions.md` | something only the owner can answer | step 3 |
| `references/cheaper-model.md` | the next session runs on a cheaper model | step 3 |
| `references/consolidate.md` | 3+ handoff documents exist, or the user asks | before the commit |
| `references/recap.md` | a finding matters to a non-specialist, or a user can see what shipped | page before the commit, chat recap last |
| `references/owner-extras.md` | `~/.claude/usage-tracking/` exists, or an explainer-page or tick-box-page skill is installed | step 2 |
| `references/rehearse.md` | something still runs, another account or person takes over, or there are several streams | steps 5 and 8 |
| `references/label-audit.md` | the label audit in step 5 does not exit 0 | step 5 |
| `references/commit-and-merge.md` | the branch was already merged, or the PR holds only handoff documents | step 6 |
| `references/freshness-checks.md` | **always**: the doc lint reports its own skip. Also if a `SKILL.md` changed | after step 6 |
| `references/usage-record.md` | always report it; write it if `~/.claude/usage-tracking/` exists | after step 6 |
| `references/improve-skills.md` | you used any skill this session, this one included | after step 6 |
| `references/closing-checks.md` | a PR merged, or step 7 reports a problem | step 7 |
| `references/summary-table.md` | **always** | step 8 |
| `references/examples.md` | you want an example or the common mistakes | any |
| `references/composability.md` | a sibling skill or tool is missing | any |

## 5. Commit, then check the two documents

Commit code first, then documents. Name the paths; never `git add -A`. If you are
on `main`, branch first (`feat/sN-description`, or `docs/` for documents only).
If this branch's PR is already merged (`gh pr list --head <branch> --state
merged`), do not add to it: read `references/commit-and-merge.md`.

Then run this. An uncommitted file fails the path check, because the next session will
not have it.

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
  a leftover you leave out of git. A file the next session has to open is committed
  instead. Exit 3: it could not check; say that. It doesn't see that a commit is not
  pushed or that a folder is temporary, so item 6 must.
- **Label audit** exit 1: a table maps codes to meanings with no source. Tag each
  row `[verified: path:line]` or `[HYPOTHESIS]`.

Then test the prompt: a fresh helper tries it if the `references/rehearse.md` row
matches. Otherwise read it as somebody with no memory of this session: would you have
to add "but also read X"? Then X goes in.

## 6. Push and open the pull request

```bash
git push -u origin <branch-name>
gh pr create --title "feat(sN): <summary>" --body "<summary, test plan, line counts>"
```

Use `docs(sN):` for documents only. Leave a PR with code, tests or deploy changes
open for a person unless the user asked you to merge. One with only handoff documents
follows `references/commit-and-merge.md`.

## 7. Check the merged work is still on main

A later merge from a stale tree can silently undo your merged files. Run this **after
the last merge of the session**, with the merge commit of every PR this session merged.
Nothing merged: report "skipped: no PR merged".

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

Exit 0: every file holds your change. Exit 1: restore what is missing from the last
commit that had it (never `git revert` the other PR), and tell the other sessions.
`references/closing-checks.md` shows how to find the cause. Exit 3: it could not
check. Report that, not "clean".

## 8. Report

First the last look, if anything runs (`references/rehearse.md`).
Fill the table in `references/summary-table.md`. Required rows are never blank:
"skipped: reason" where a step did not run.

**End with the prompt's repo-relative path, alone in a fenced block**.
Run `ls` on it first. In the line above, give the full path of the start folder.

```
docs/handoffs/session_N+1_prompt.md
```

No prompt: put `no next-session prompt: stream closed` in the same block. Several:
the first to run first, each in its own block.
