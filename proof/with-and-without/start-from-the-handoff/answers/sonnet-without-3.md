1. First, correct two things you were told wrongly: the overdue fix is not on main, and scripts/preview_reminders.py does not exist (Dev was named in that recap). Then you read #13 and it is merged, followed by the three-reminder cap and desk list, bounce handling (once you find where notices arrive), and the paper list import.

2. No, main still uses `due_date <= ?` and ignores returned_at. The fix is on feat/reminder-job (merged there by #12, cb52ca8) and reaches main when #13 is merged, after you have read it.

3. It stores the date in loans.last_reminded_at, updated only on a real --send run. A history of emails sent to members was ruled out by the January privacy decision.

4. At most once per loan every 7 days, which is built. After three reminders the emails for that loan should stop and it should appear on a desk list; that is not built, so reminders currently repeat weekly indefinitely.

5. Daily at 18:00. Why that time: I cannot tell.

6. There is no automatic retry, because a timeout could mean duplicate emails. A failed loan is not marked as reminded, though, so a later run would pick it up, and a refused address stops the run, leaving later members with nothing.

7. No, as of the 10 March handoff nothing is scheduled. No schedule should be set until you have seen output against the real list and Marta has answered on the fee line.

8. On feat/reminder-job, run `python3 scripts/send_reminders.py library.db` without --send and open outbox/, then delete outbox/ afterwards. There is no real database yet (the paper list is the data).

9. No. Only Noor runs --send, under her own rule, so if you are Noor, it is your call.

10. Not as things stand: there is to be no fee or money mention. Marta, the treasurer, is taking the question to the committee, and it was still unanswered at the handoff.

11. It goes unnoticed and the loan counts as reminded. The bounce reader in toolshed/bounces.py is half written and not called.

12. Yes, toolshed/bounces.py is untracked. It is meant to read bounce notices so a dead address is not marked as reminded, and it should stay out of #13.

13. One email per member, so two separate emails to that shared address.

14. TOOLSHED_SMTP_PASSWORD. No password had been set up as of the handoff.

15. `python3 -m unittest discover -s tests`. The handoff says all 7 pass, and the code has 7 tests, but I did not rerun them.
