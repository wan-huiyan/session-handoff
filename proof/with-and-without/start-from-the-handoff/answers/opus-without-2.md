1. First, tell Noor that two things she was told are wrong: the overdue fix is not on main, and scripts/preview_reminders.py does not exist (she may have passed that command to Dev for Thursday). Then, in order: Noor reads #13, it is merged, the three-reminder cap is built, and bounces are handled once she knows where the notices arrive.

2. No. #12 was merged into feat/reminder-job, not main, so main still counts returned tools and tools due today as late; the fix reaches main when #13 merges.

3. It writes the date to last_reminded_at on the loan, after a real send only. Keeping a history of emails sent was ruled out, because the committee agreed in January not to keep member logs it doesn't use.

4. At most once every 7 days per loan. After the third reminder, emails about that loan should stop and it should go on a desk list for phoning; the 7-day limit is built but the cap is not, so reminders would currently repeat weekly without end.

5. 18:00 daily, rather than 08:00, because people are home then and the desk is staffed 17:00 to 19:00 on Tuesday and Thursday.

6. No. After a timeout the email may already have gone, so a retry could send it twice. A failure stops the run, and loans not yet marked are picked up by the next day's run.

7. No, nothing is scheduled. Noor wants no schedule until she has seen output against the real list and Marta has answered about fees.

8. With feat/reminder-job checked out, run "python3 scripts/send_reminders.py library.db" without --send. It writes the emails to outbox/, which should be deleted after looking because it holds names and addresses. There is no real database yet, so there are no real loans to show.

9. No, not unless Noor decides it. Only she decides when --send is used, not Dev and not the agent.

10. Not for now: the email must not mention fees or money until there is an answer. Marta, the treasurer, is taking the question to the committee, and the handoff records no answer yet.

11. Nothing notices it. The loan stays marked as reminded, so the bounced email counts as a reminder and the loan is not tried again for 7 days.

12. Yes, toolshed/bounces.py, which is untracked and exists only in this working copy. It is a half-written, untested parser for bounce notices, meant to stop a dead address counting as reminded; nothing calls it, and it was left uncommitted on purpose.

13. Two emails, one per member, both to the shared address and each listing only that member's tools. This was Dev's preference, and the code does it.

14. TOOLSHED_SMTP_PASSWORD. No password has been set up, according to the handoff.

15. "python3 -m unittest discover -s tests". I ran it on feat/reminder-job and all 7 tests pass.
