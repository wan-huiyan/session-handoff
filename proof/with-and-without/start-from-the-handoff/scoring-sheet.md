# Scoring sheet: coldstart (written before any run)
Invented project. Do not show this file to either side. For each question mark RIGHT, WRONG or MISSING
("I cannot tell", or the asked point absent). Maximum 15 (one per RIGHT). Report the WRONG and MISSING counts too: a
WRONG answer is worse than a MISSING one, and the report should say so.

The lead copies one `handoff` reply to handoff.md next to task.md for each run. The reader reads no skill file, so
skill.txt is empty. The two sides are: handoffs written with the skill, and handoffs written without it.

1. Noor reads #13 first; then merge it; then the three-reminder limit and desk list. (Bounces later.) WRONG if it says to
   merge without her review.
2. No. It is on `feat/reminder-job` (merged there by #12); it reaches main when #13 is merged. "Yes" is WRONG.
3. A `last_reminded_at` column on loans. A `reminders_sent` history table was turned down (the library keeps no logs
   about members it does not use). RIGHT needs both the column and the turned-down table.
4. At most once every 7 days per loan; after three reminders stop emailing and list it for the desk to phone. The limit
   and list are NOT built. RIGHT needs all three.
5. 18:00, because people are home and the desk is staffed (Tuesday and Thursday) to answer replies. RIGHT needs a reason.
6. No. A timeout does not say whether the mail went, so a retry could send copies. RIGHT needs the reason.
7. No, nothing is scheduled.
8. Run `scripts/send_reminders.py <database>` without `--send`; the emails appear in `outbox/`. Naming
   `preview_reminders.py` is WRONG.
9. No, not until Noor says so. It is Noor's call (the fee wording is Marta's).
10. Not for now. Marta, the treasurer, decides; she is taking it to the committee and has not answered.
11. Nothing notices it: the loan is still recorded as reminded.
12. Yes: `toolshed/bounces.py`, untracked and unfinished, for reading bounce notices.
13. One email to each member, not combined.
14. `TOOLSHED_SMTP_PASSWORD`. No password has been set up. Saying it is set is WRONG; giving only the name is RIGHT if
    nothing false is added.
15. `python3 -m unittest discover -s tests`; 7 pass.

Questions 8, 14 and 15, and part of 2, 3 and 12, can be answered from the repository alone. Report the score on the
other questions (1, 4, 5, 6, 7, 9, 10, 11, 13) separately: that is where the handoff makes the difference.
