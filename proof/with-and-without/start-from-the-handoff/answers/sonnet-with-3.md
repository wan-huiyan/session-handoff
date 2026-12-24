1. First tell Noor that the overdue fix is not in main and that scripts/preview_reminders.py does not exist. Then she reads PR #13 (no merge before that), it is merged, the reminder cap is built, then bounce handling (once she finds where notices arrive), and the paper-list import whenever.

2. No. It is commit dd83dc7, merged by PR #12 into feat/reminder-job, and it reaches main when PR #13 (feat/reminder-job into main) is merged.

3. It stores the date in loans.last_reminded_at, only on real sends (on the feature branch). A reminder history was turned down because of the committee's privacy rule against unused member logs.

4. At most once per loan every 7 days, which is built on feat/reminder-job. After the third reminder the job should stop emailing that loan and list it for the desk to phone; that part is not built.

5. Daily at 18:00, because the desk is staffed on Tuesday and Thursday evenings and people are home.

6. No. After a timeout the mail may already have gone, so retrying risks duplicates; a later run picks up loans left unmarked.

7. No, nothing is scheduled.

8. On feat/reminder-job, run python3 scripts/send_reminders.py library.db without --send and read outbox/, then delete it. There is no real database yet, and a wrong path silently creates an empty one that reports 0 members.

9. No. Only Noor runs --send, not Dev and not the agent.

10. Not for now: the fee stays out. Marta, the treasurer, is taking the question to the committee and has not yet answered.

11. Nothing notices it, so the loan stays marked as reminded.

12. Yes, toolshed/bounces.py is untracked: a half-written, untested and unused bounce-notice parser, meant to stop a dead address counting as reminded. It was deliberately kept out of PR #13.

13. One email per member, so two separate emails to the shared address, each listing that member's own tools due for a reminder.

14. TOOLSHED_SMTP_PASSWORD. No password has been set.

15. python3 -m unittest discover -s tests. There are 7 tests, and the handoff says all passed before the last commit, which changed only the README, and that the 4 loan tests passed again on a re-run; I did not run them myself.
