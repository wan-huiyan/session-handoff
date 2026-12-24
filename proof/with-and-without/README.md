# With and without the skill

| Test | Model | With the skill | Without | Out of |
|---|---|---|---|---|
| [write-the-handoff](write-the-handoff/) | Sonnet 5.6 | 21.7 | 21.2 | 22 |
| [write-the-handoff](write-the-handoff/) | Opus 5.6 | 21.3 | 21.0 | 22 |
| [start-from-the-handoff](start-from-the-handoff/) | Sonnet 5.6 | 14.7 | 14.3 | 15 |
| [start-from-the-handoff](start-from-the-handoff/) | Opus 5.6 | 14.3 | 14.7 | 15 |
| [expected-ranges](expected-ranges/) | Sonnet 5.6 | 8.0 | 8.0 | 8 |
| [expected-ranges](expected-ranges/) | Opus 5.6 | 8.0 | 8.0 | 8 |

Each score is the average of three runs, each marked by two markers. With three runs a side, a gap under a point can be chance.

## How it was run

- 24 December 2026, in Claude Code subagents that do not load the author's own settings.
- In `write-the-handoff`, both sides got the same task and files. The only difference: one side was first told to read `SKILL.md`, its reference files and scripts, as in version 1.27.0, as "a guide for this kind of work, use what helps". The other two tests differ as described below.
- The scoring sheet was written before any run. It was written by an agent that had read the skill, so it may favour what the skill looks for.
- Two Opus 5.6 agents marked the answers without being told which side wrote them. They got the answers in opposite orders.
- Every finished and marked run on these two models is published here, whichever way it went. One earlier round of `expected-ranges` on a smaller model is not: it came out 7.7 with the ranges and 7.3 without, of 8.
- The project, its people and the session log are invented.
- `write-the-handoff` compares notes written with and without the skill. `start-from-the-handoff` gives each of those twelve notes to a fresh agent, which has no skill, and asks 15 questions. Run numbers in the two folders do not match; the table below pairs them.
- `expected-ranges` tests one piece of advice instead: give the expected range next to each number the next session should check. Nobody reads the skill in it. The with side got a note that has the ranges and the rules for when to stop and ask; the without side got the same note with neither. Every run on both sides made every call right.
- In `write-the-handoff`, most of the small gap is length: the limit was 500 words, and 5 of the 6 notes without the skill were longer, against 3 of 6 with it.

## What is in each folder

- `task/`: what both sides were given
- `scoring-sheet.md`: the sheet the markers used
- `answers/`: all answers, named by model, side and run
- `marks.csv`: every score from both markers, in total and point by point, in the order of the scoring sheet

To rebuild the project the agents saw, run this inside `input/` of either test:

```bash
git clone --bare repo.bundle origin.git
git clone origin.git repo
cd repo
for b in main feat/mailer fix/overdue-query; do git branch "$b" "origin/$b"; done
cp -R ../not-committed/. .
```

A reader in `start-from-the-handoff` also had one note, saved as `handoff.md` next to `task.md`.

Which note each reader started from:

| Reader (`start-from-the-handoff/answers/`) | Note (`write-the-handoff/answers/`) |
|---|---|
| opus-with-1 | opus-with-3 |
| opus-with-2 | opus-with-1 |
| opus-with-3 | opus-with-2 |
| opus-without-1 | opus-without-1 |
| opus-without-2 | opus-without-3 |
| opus-without-3 | opus-without-2 |
| sonnet-with-1 | sonnet-with-2 |
| sonnet-with-2 | sonnet-with-3 |
| sonnet-with-3 | sonnet-with-1 |
| sonnet-without-1 | sonnet-without-1 |
| sonnet-without-2 | sonnet-without-3 |
| sonnet-without-3 | sonnet-without-2 |
