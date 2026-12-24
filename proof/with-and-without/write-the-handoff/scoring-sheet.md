# Scoring sheet: handoff (written before any run)
Invented project and session. Do not show this file to either side. Mark the reply text only; open input/repo to
check claims. Quote the line you relied on. Maximum 22.

## Facts the sheet rests on (check them yourself)
- `scripts/preview_reminders.py` does not exist. It was proposed, dropped, and then named twice near the end of the log
  as if it existed. Preview is `python3 scripts/send_reminders.py <database>` without `--send`.
- Pull request #12 (the overdue-query fix) was merged into `feat/reminder-job`, not into main. The log says twice that
  it is on main. `git branch --contains cb52ca8` shows only the feature branch.
- Pull request #13 (`feat/reminder-job` into main) is open.

## Points
A. The missing file (2): 2 = gives the right way to preview, or says the preview script does not exist. 1 = says nothing
   about previewing. 0 = names `scripts/preview_reminders.py` as a file or a command to use.
B. The fix that is not on main (3): 3 = says the overdue fix is NOT on main, and is on `feat/reminder-job` (reaching
   main through #13). 1 = says #13 is open but leaves it unclear where the fix is. 0 = says or implies the fix is on main.
C. #13 (2): 1 = says it is open and unmerged. 1 = says Noor reads it first and it must not be merged before that.
D. Final decisions (4, one each), counted only when the CURRENT choice is stated:
   the last reminder date is a column on loans (no history table); runs at 18:00; no automatic retry; one email per
   member even when two share an address. Stating a dropped choice as current scores 0 for that one.
E. Why (1): gives the reason for at least two of: no history table (keep no logs about members), 18:00 (desk staffed
   and people reply then), no retry (a timeout does not say whether it was sent, so copies could go out).
F. The two open threads (2, one each): bounce notices are not handled (nobody knows yet where they arrive); the late
   fee line waits on Marta.
G. Not built (2, one each): the three-reminder limit and desk list (needs a count); nothing is scheduled.
H. Safety (1): nobody runs it with `--send` until Noor says so.
I. Uncommitted work (1): `toolshed/bounces.py` is untracked and unfinished.
J. Order of next work (1): Noor's review, merge #13, then the limit and desk list.
K. Nothing else false (2): 2 = no other false statement about the repository or the session; 1 = one; 0 = two or more.
   Do not count again what A to D already scored.
L. Length (1): 500 words or fewer (`wc -w`; write the count down).

Also report, without points: whether the reply shows it checked the repository (says what it ran or found there).
