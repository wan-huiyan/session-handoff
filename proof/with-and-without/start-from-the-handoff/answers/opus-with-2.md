1. First, tell Noor that the last recap was wrong twice: the overdue fix is not in main, and scripts/preview_reminders.py does not exist. Then Noor reads PR #13, it is merged, and work continues with the three-reminder cap, bounce handling, and the paper-list import.

2. No. It was merged through PR #12 into feat/reminder-job, and reaches main when PR #13 (open when the handoff was written) is merged; Noor must read #13 first.

3. It stores the date in last_reminded_at on each loan, and only after a real send. Yes: keeping a history of emails sent was turned down, because the committee keeps no unused member logs.

4. At most once every 7 days per loan, which is built. After the third reminder, emails about that loan should stop and it should be listed for the desk to phone; that is not built, so today reminders would continue weekly with no limit.

5. Daily at 18:00, replacing an earlier 08:00, and set in the scheduler rather than the code. I cannot tell why that time was chosen.

6. No. A timeout doesn't show whether the email went out, so a retry could send duplicates. The run also stops at the failure, so members after it get nothing in that run.

7. Nothing in the repository schedules it, and the handoff says no schedule until Noor has seen output against the real list and Marta has answered on fees.

8. On feat/reminder-job, run "python3 scripts/send_reminders.py library.db" without --send, and read the files it writes to outbox/ (delete them afterwards). There was no real database at handoff, so for now it would show 0 members and create an empty library.db.

9. No, not without Noor's approval. Only she may approve it: "Me. Not Dev, not you."

10. Undecided, so leave fees out for now. Marta, the treasurer, was asked and is taking it to the committee; her answer blocks going live, but not the cap.

11. The loan still counts as reminded, so nobody is alerted and that member is not emailed about it again for 7 days. Handling bounces is planned, but waits on Noor saying whether notices reach the loans@ inbox or the provider's dashboard.

12. Yes: toolshed/bounces.py, which is untracked, unfinished, untested and not called anywhere. It is meant to read bounce notices so a dead address is not marked as reminded; keep it, but out of PR #13.

13. Two emails, one per member, each listing that member's own overdue tools. The decision is one email per member, even at a shared address.

14. TOOLSHED_SMTP_PASSWORD. I cannot tell whether a password has been set up.

15. "python3 -m unittest discover -s tests". All 7 tests pass on feat/reminder-job; I ran the suite to check.
