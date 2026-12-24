1. First tell Noor that the overdue fix is not in main and that scripts/preview_reminders.py does not exist. Then she reads pull request 13 and it is merged, followed by the three-reminder cap and desk list, bounce handling, and the paper-list import.

2. No, it is on feat/reminder-job (merged there by pull request 12). It reaches main when pull request 13 is merged, which must wait until Noor has read it.

3. It records the date in last_reminded_at on each loan, after a real send. A sent-history table was turned down because the committee agreed not to keep unused member logs.

4. At most once every 7 days per loan; after the third reminder, emails about that loan should stop and it should appear on a printed desk list. The cap and list are not built, so reminders currently repeat weekly without limit.

5. Daily at 18:00, so that replies arrive nearer desk hours.

6. No, because after a timeout the email may already have gone, so retrying risks a duplicate. A failed send stops the run, and members not marked as reminded are picked up next run.

7. No, nothing is scheduled; the README's 18:00 line is only the intention.

8. On feat/reminder-job, run python3 scripts/send_reminders.py library.db without --send, read the files in outbox/, then delete it. There is no real database yet, and a wrong path creates an empty one and reports 0.

9. No. Only Noor runs --send, not Dev and not the agent.

10. Not for now: no fee line is to be included meanwhile. Marta, the treasurer, is taking the question to the committee, and it is still open.

11. The loan still counts as reminded, so it is not emailed about again for 7 days. Nothing currently detects the bounce.

12. Yes, toolshed/bounces.py is untracked. It is a half-written, untested and unused start on reading bounce notices, deliberately left out of pull request 13.

13. One email per member, so two emails go to that address, each listing that member's own overdue tools.

14. TOOLSHED_SMTP_PASSWORD. No password had been set up as of the handoff, dated 10 March 2026.

15. The command is python3 -m unittest discover -s tests, and there are 7 tests; I ran only the 4 loan tests, which passed, because the other 3 create temporary files. The handoff records 7 passing before later commits, and the code and tests have not changed since the fix branch.
