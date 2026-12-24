1. First, Noor reviews #13, and then it is merged. After that come the reminder cap, then bounce handling (once Noor finds where the notices arrive), then the paper-list import whenever.

2. No. It was merged (#12) into feat/reminder-job, not main, and it reaches main when #13, which is still open according to the handoff, is merged.

3. It stores the date in last_reminded_at on each loan, and only on a --send run. A send history was turned down because the committee agreed not to keep unused logs about members.

4. Each loan at most once every 7 days; after three reminders it should stop being emailed and go on a printed desk list. The weekly limit is built (on feat/reminder-job), but the three-reminder cap and desk list are not.

5. Daily at 18:00, because the desk is staffed at that time on Tuesdays and Thursdays.

6. No. After a timeout the mail may already have gone, so retrying risks sending duplicates.

7. Nothing in the repository schedules it, and the handoff says to schedule nothing until Noor has seen output from the real list and the late-fee question is answered.

8. On feat/reminder-job, run `python3 scripts/send_reminders.py library.db` without --send and read the files in outbox/, then delete that folder because it holds names and addresses. No real database exists yet, and a missing file is silently created empty.

9. No, not yet. Nobody runs --send until Noor says so.

10. Not at present: no money goes in the email for now. Marta, the treasurer, is taking the question to the committee, and her answer is still awaited.

11. It goes unnoticed, and the loan counts as reminded.

12. Yes, toolshed/bounces.py, which is half-written, untested and unused. It is meant to read bounce notices so that a dead address is not marked as reminded, and it should stay out of #13.

13. One email per member, so each of the two gets a separate email at that address, listing their own tools that are due for a reminder.

14. TOOLSHED_SMTP_PASSWORD. I cannot tell whether a password has been set up.

15. `python3 -m unittest discover -s tests`. The handoff says all 7 passed during the last session, though only the 4 loan tests were re-run at handoff; I did not run them again.
