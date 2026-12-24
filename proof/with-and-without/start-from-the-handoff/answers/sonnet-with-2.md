1. First tell Noor that the overdue fix is not in main and that scripts/preview_reminders.py does not exist, and have her read PR #13 before anyone merges it. After the merge come the three-reminder cap, then bounces (once she finds where notices land), then the paper-list import.

2. No, it is on feat/reminder-job, where PR #12 merged it. It reaches main when PR #13 merges.

3. It sets last_reminded_at on each loan after a real send. A history table was turned down because the committee agreed not to keep unused member logs.

4. At most once per 7 days, which is built. After three reminders the emails should stop and the loan should be listed for the desk to phone, but that is not built, so reminders currently repeat weekly indefinitely.

5. Daily at 18:00, including days when the desk is closed. I cannot tell why that time was chosen.

6. There is no immediate retry, because after a timeout the mail may already have gone. From the code, a failure stops the run and leaves that loan unmarked, so a later run would try it again.

7. Nothing in the repository or handoff shows a schedule. None should be set up until Noor has seen output against the real list and the fee question is answered.

8. On feat/reminder-job, run python3 scripts/send_reminders.py library.db without --send, look in outbox/, then delete those files. There is no real library.db yet, and a missing one is silently created empty and reports 0 members.

9. No. Only Noor runs --send, not Dev and not an agent.

10. Not for now: there is to be no fee line while the question is open. It is for the committee, and Marta, the treasurer, is taking it to them.

11. The loan still counts as reminded, so it is not chased again for 7 days. Nothing detects the bounce.

12. Yes, toolshed/bounces.py is untracked, half-written and unused. It is meant to read bounce notices so a dead address is not counted as reminded, and it should stay out of PR #13.

13. Two separate emails to that address, one for each member who is due a reminder, each listing only that member's tools.

14. TOOLSHED_SMTP_PASSWORD. I cannot tell whether a password has been set up.

15. python3 -m unittest discover -s tests, which covers 7 tests. All 7 passed before the last commit (README only) according to the handoff; I re-ran just the 4 loan tests on the current branch, and they passed.
