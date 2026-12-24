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
- Both sides got the same task and files. The only difference: one side was first told to read `SKILL.md`, its reference files and scripts, as "a guide for this kind of work, use what helps".
- The scoring sheet was written before any run. It was written by an agent that had read the skill, so it may favour what the skill looks for.
- Two Opus 5.6 agents marked the answers without being told which side wrote them. They got the answers in opposite orders.
- Every run is published here, whichever way it went. An earlier round on a smaller model is left out, because it is no longer the kind of model people use for this.
- The project, its people and the session log are invented.
- `write-the-handoff` compares notes written with and without the skill. `start-from-the-handoff` gives each of those six notes to a fresh agent, which has no skill, and asks 15 questions.
- `expected-ranges` tests one piece of advice instead: give the expected range next to each number the next session should check. Nobody reads the skill in it. The with side got a note that has the ranges, the without side the same note with none. Every run on both sides made every call right.

## What is in each folder

- `task/`: what both sides were given
- `scoring-sheet.md`: the sheet the markers used
- `answers/`: all answers, named by model, side and run
- `marks.csv`: every score from both markers
