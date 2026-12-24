1. First correct two things with Noor: the overdue-query fix is not in main, and scripts/preview_reminders.py does not exist. Then Noor reads PR #13 and it is merged, followed by the reminder cap with a desk list, then bounce handling, then the paper-list import.

2. No. It is on feat/reminder-job (merged there by PR #12), and it reaches main when PR #13 is merged, which must wait until Noor has read it.

3. It stores last_reminded_at on each loan, updated only on a real send, with a reminder count agreed but not built. A send history was turned down because the committee doesn't keep unused logs about members.

4. At most once per loan every 7 days, which is built. After three reminders the job should stop emailing that loan and list it for the desk, which is not built.

5. It is meant to run daily at 18:00. I cannot tell why that time was chosen.

6. No. After a timeout the mail may already have gone, so retrying could send a duplicate.

7. Nothing in the handoff or repository schedules it. Nothing should be scheduled until Noor has seen output from the real list and Marta has answered on the late fee.

8. On feat/reminder-job, run python3 scripts/send_reminders.py library.db without --send and read the files in outbox/, then delete them. Check the database path, because there is no real database yet and a wrong path silently creates an empty one and reports 0 members.

9. No. Only Noor runs --send, a limit Noor set.

10. Not for now: there is to be no fee or money line in the email. Marta is taking the question to the committee and had not answered at the end of the last session.

11. The loan still counts as reminded, so it is not emailed again for 7 days, and nothing flags the bounce.

12. Yes, toolshed/bounces.py is untracked, half-written, untested and not called. It is meant to read bounce notices so a dead address is not counted as reminded, and it shouldn't be swept into a commit.

13. One email per member, so two separate emails go to the shared address.

14. TOOLSHED_SMTP_PASSWORD. No password had been set as of the handoff.

15. python3 -m unittest discover -s tests. The handoff records 7 passing after the query fix, with only the README changed since, and the branch has 7 tests; I did not rerun them.
