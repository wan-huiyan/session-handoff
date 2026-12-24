1. First, Noor reads PR #13; she said not to merge before she has. Then, in her order: merge #13, build the three-reminder cap, handle bounces once she finds out where notices arrive, and import the paper list whenever.

2. No. It was merged through #12 into feat/reminder-job, not main, so main still lists returned tools and tools due today. It reaches main when PR #13 is merged.

3. Each loan has a last_reminded_at date, set after its email is sent. A history of emails sent was turned down: the committee agreed not to keep unused logs about members, though a date and a count are fine.

4. At most once every 7 days per loan, and that is built. After the third reminder, emails about that loan should stop and it should go on a printed desk list; that is not built, so for now reminders would continue weekly while the tool is out.

5. 18:00 every day, including non-desk days. I cannot tell why: the handoff says "not 08:00" but gives no reason.

6. No. After a timeout the email may already have gone, so a retry could send a duplicate. The run stops there, and members not yet marked as reminded are picked up on the next run.

7. No, nothing is scheduled. Noor wants no schedule until she has seen output against the real list and Marta has answered about the fee line.

8. Run `python3 scripts/send_reminders.py library.db` without `--send`; it writes the emails to outbox/. There is no real library.db yet, so there are no real loans to preview. The files hold names and addresses, so delete them after viewing.

9. No, not unless Noor decides so. She alone decides when `--send` is used: "Me. Not Dev, not you."

10. Not for now; the current email doesn't mention them. Noor is waiting for an answer from Marta, the treasurer, who is taking it to the committee; no answer is recorded.

11. Nothing detects it. The loan is still marked as reminded, so the member isn't emailed about it again for 7 days, and nobody is told.

12. Yes, toolshed/bounces.py, which is untracked and exists only in this working copy. It is a half-written, untested parser for bounce notices, meant to stop a dead address counting as reminded. Nothing calls it; Noor agreed to leave it there, and it should stay out of #13.

13. Two separate emails to that address, one per member, each listing that member's own late tools (assuming both have reminders due). The code already does this, because it groups by member, not by address.

14. `TOOLSHED_SMTP_PASSWORD`. No password has been set, according to the handoff.

15. `python3 -m unittest discover -s tests`. All 7 tests pass on feat/reminder-job; I ran the suite again to check.
