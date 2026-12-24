1. Ask Noor whether she has read PR #13; it is merged only after she has. Tell her first about the two things she was told wrongly (see 2 and 8). After the merge comes the three-reminder cap with the desk list, then bounces, then the paper-list import.

2. No. It is on feat/reminder-job, where PR #12 was merged, and it reaches main when PR #13 is merged. Until then main still treats returned tools and tools due today as overdue.

3. It writes the date to last_reminded_at on each loan after a real send; a dry run does not mark anything. A history of emails sent was turned down, because the committee agreed not to keep unused logs about members.

4. At most once per 7 days, which is built. After the third reminder, emails for that loan should stop and the script should print a table for the desk to phone from; that is not built, so today a loan is emailed weekly for as long as it is out.

5. 18:00 daily, not 08:00, because people are home then and the desk is staffed on Tuesdays and Thursdays (17:00 to 19:00).

6. No. After a timeout the email may already have gone, so a retry could send a duplicate. The run stops, and members not yet marked are picked up on the next run.

7. No. Noor wants no schedule until she has seen output against the real list and Marta has answered about the fee.

8. On feat/reminder-job, run `python3 scripts/send_reminders.py library.db` without --send; it writes the emails to outbox/. There is no real library.db yet, so for now you would get 0 members and a new empty database file. scripts/preview_reminders.py, which Noor was told about, does not exist.

9. No. Only Noor may run --send, and that is her rule.

10. Undecided, so no fee line for now. Marta, the treasurer, was asked and is taking it to the committee; no answer is recorded.

11. Nothing detects it. The loan is already marked as reminded, so the member is simply emailed again after 7 days if the tool is still out.

12. Yes: toolshed/bounces.py, untracked, half written, untested and not called. It is meant to read bounce notices so a dead address is not counted as reminded. Noor agreed to leave it, so keep it out of commits.

13. One email per member, so two emails to the shared address, provided both members have loans due for a reminder.

14. TOOLSHED_SMTP_PASSWORD. According to the handoff, no password has been set.

15. `python3 -m unittest discover -s tests`, run from input/repo. All 7 tests pass on feat/reminder-job (I ran them), but none covers real sending.

PR status and Marta's answer are as of the 10 March 2026 handoff; the folder cannot show whether either has changed since.
