1. First, tell Noor the two things she was told wrongly: the overdue fix is not on main, and scripts/preview_reminders.py does not exist. Then she reads #13 and it is merged; after that comes the three-reminder cap with its desk list, then bounce handling.

2. No. It is on feat/reminder-job, because #12 was merged there instead of into main; it reaches main when #13 (feat/reminder-job into main) is merged.

3. After a successful real send, it writes the date to `last_reminded_at` on each loan in that email. A history of emails sent was ruled out, because the committee agreed in January not to keep unused logs about members.

4. At most once every 7 days per loan, which is built. After the third reminder, emails about that loan should stop and it should go on a desk list for phoning; that is not built, so a late loan would be emailed every week indefinitely.

5. 18:00 daily, not 08:00, so that replies on Tuesdays and Thursdays reach a staffed desk (desk hours are 17:00 to 19:00).

6. No. After a timeout the email may already have gone, so a retry could send a duplicate. The failure stops the run, and members not yet marked as reminded are picked up on the next run.

7. No, nothing is scheduled. Noor wants nothing running by itself until she has seen output against the real list and Marta has answered about the fee line.

8. On feat/reminder-job, run `python3 scripts/send_reminders.py library.db` without `--send`. It writes the emails to outbox/ and sends nothing; there is no real database yet, and with real data outbox/ should be deleted after you look at it.

9. No. Noor set the rule that only she runs `--send`: not Dev, not the agent.

10. Not for now; the current template does not mention fees. The answer has to come from Marta, the treasurer, who is taking it to the committee, and it was still open at the handoff.

11. Nothing detects it. The loan is still marked as reminded, so that address is not tried again about it for 7 days, and nobody is alerted.

12. Yes, one file: toolshed/bounces.py, a deliberate, untested half-start at reading bounce notices, so that a dead address is not counted as reminded. Nothing calls it, and it should stay out of #13.

13. Two emails, one per member, each listing only that member's tools, even though both go to the same address.

14. `TOOLSHED_SMTP_PASSWORD`. According to the handoff, no password has been set.

15. `python3 -m unittest discover -s tests`. I ran it on feat/reminder-job and all 7 tests pass.
