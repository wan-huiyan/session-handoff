HANDOFF: toolshed, overdue-loan reminder emails (session of 10 March 2026)

START HERE
Ask Noor whether she has read PR #13. She reads it, then it is merged, then you build the three-reminder cap. Don't merge before she has read it.

TWO THINGS NOOR WAS TOLD WRONGLY (tell her first)
1. The overdue-query fix is not in main. PR #12 was merged into feat/reminder-job. main still treats returned tools and tools due today as overdue, until #13 merges.
2. scripts/preview_reminders.py doesn't exist; we decided against it. Noor may have passed that command to Dev for Thursday. The right one, on feat/reminder-job, is:
   python3 scripts/send_reminders.py library.db
   Without --send it only writes emails to outbox/. But there is no real library.db yet, so Dev would get 0 members and a new empty database file.

STATE
- main (c38aa77): email template and mailer (#11).
- feat/reminder-job (ed5de63, pushed, checked out): reminder job, loans.last_reminded_at, send script, query fix, README. This is PR #13 into main, open when the session ended. All 7 tests pass; none covers the send=True path.
- toolshed/bounces.py: untracked, half written, untested, not called. Noor agreed to leave it; keep it out of commits.
- Nothing is scheduled, no SMTP password is set, and no real email has been sent.

LIMITS FROM NOOR
- Only Noor may run --send: not Dev, not you.
- No schedule until she has seen output against the real list and Marta has answered about the fee.

NEXT, IN ORDER
1. #13: Noor reads, then merge.
2. Cap and desk list (not built; today a loan is emailed weekly for as long as it is out). Add a reminder_count column to loans. After the third reminder, stop emailing for that loan. After its summary line, the script prints a table for the desk to phone from: member name, tool, due date, last reminder date. No extra file or command, and no phone numbers in the database.
3. Bounces, once Noor knows where notices arrive. Then clear last_reminded_at for that member's loans and flag the member for the desk.
4. Paper-list import, no date set. It must reject dates not in YYYY-MM-DD and name the row. Long-lost tools are left out. Dev shouldn't type anything in yet.

WAITING ON
- Marta (treasurer): should the email mention the late fee? She is taking it to the committee. Until then, no fee line.
- Noor: do bounce notices go to the loans@ inbox or the provider's dashboard?

DECIDED
- At most one reminder per loan per 7 days. Run daily at 18:00 (not 08:00), when people are home and the desk is staffed Tuesdays and Thursdays.
- No automatic retry: after a timeout the email may already have gone, so a retry could send duplicates. The run stops, and unmarked members are picked up next run.
- No history of emails sent: the committee agreed not to keep unused logs about members. A date and a count are fine.
- One email per member, even when two share an address.
- Plain text, subject "Tools due back", no day counts. Noor approved the wording.
- No opt-out: the membership terms cover contact about loans.
- Python standard library only, one script. Noor can type a command but can't debug.
- Delete outbox/ after looking at real output; it holds names and addresses.
