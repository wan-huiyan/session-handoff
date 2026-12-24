1. First, tell Noor two things she has wrong: the overdue fix is not in main, and scripts/preview_reminders.py does not exist. Then she reads #13, it is merged and main is checked for the fix; after that come the three-reminder cap and desk list, then bounces, then the paper-list import.

2. No. It was merged through #12 into feat/reminder-job, and reaches main when #13 merges.

3. It stores a date in last_reminded_at on each loan, written only on real sends. Keeping a history of emails sent was turned down: the committee agreed not to keep unused logs about members.

4. At most once every 7 days per loan; that is built. After the third reminder, emails about that loan should stop and it should be listed for the desk to phone; that is not built, so reminders currently repeat weekly without end.

5. Daily at 18:00, not 08:00, because people are home then.

6. No. After a timeout the email may already have gone, so a retry could duplicate it; the next day's run is meant to catch failures.

7. There is no scheduling in the repository, and the handoff says to schedule nothing until Noor has seen output against the real list and Marta has answered on the fee. I cannot tell whether something is set up on a machine elsewhere.

8. On feat/reminder-job, run: python3 scripts/send_reminders.py library.db
Without --send it only writes the emails to outbox/. There is no real database yet, and outbox/ should be deleted after viewing because it holds names and addresses.

9. No. Only Noor may run --send.

10. Not decided, so leave it out for now. Marta, the treasurer, is taking it to the committee and her answer is awaited; this does not block the review, the merge or the cap.

11. It still counts as a reminder: last_reminded_at is set, so the loan is not emailed again for 7 days. Nothing processes bounce notices yet.

12. Yes, toolshed/bounces.py on feat/reminder-job. It is a half-written, untested start on reading bounce notices, so that a dead address is not marked as reminded; it is uncommitted on purpose and should stay out of commits.

13. Two emails, one per member, each listing that member's own tools.

14. TOOLSHED_SMTP_PASSWORD. I cannot tell whether a password has been set up.

15. python3 -m unittest discover -s tests
I ran it on feat/reminder-job and all 7 tests pass.
