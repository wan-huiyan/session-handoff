HANDOFF: toolshed, overdue-loan reminder emails (session of 10 March 2026)

Goal: replace Dev's hand-chasing of late tools with emails. Noor owns the software; she can run a written command but not debug.

TELL NOOR FIRST (she left believing otherwise)
1. The overdue fix is not in main. #12 was merged into feat/reminder-job. On main, toolshed/loans.py still lists returned tools and tools due today. The fix arrives when #13 merges; no separate PR needed.
2. scripts/preview_reminders.py does not exist, though she was told Dev could use it on Thursday. The command is: python3 scripts/send_reminders.py library.db (without --send it only writes to outbox/). It is only on feat/reminder-job until #13 merges. There is no real database yet, so Dev has nothing real to preview.

STATE
- #11 (email template, mailer) is in main.
- #13, feat/reminder-job into main, is open: job, last_reminded_at column, script, README, plus the #12 fix. Pushed at ed5de63; all 7 tests pass.
- toolshed/bounces.py is uncommitted on purpose: half written, untested, called by nothing. Leave it there and out of commits.

NEXT, in Noor's order
1. Noor reads #13. Do not merge before she has.
2. Merge it, then confirm main's toolshed/loans.py has "returned_at IS NULL".
3. From updated main, build the three-reminder cap and desk list. Until then a loan is reminded weekly without end.
   - Add a reminder_count column on loans, raised only on real sends.
   - After the third reminder, stop emailing about that loan and list it for the desk to phone.
   - The script prints the list after its summary line: member name, tool, due date, last reminder date. No extra file, command or phone numbers.
4. Bounces, once Noor knows where the notices arrive. Today a bounced email still counts as a reminder.
5. Paper-list import, whenever. It must reject dates not in YYYY-MM-DD form and name the row. Dev should not type anything in yet.

LIMITS
- Only Noor may run --send.
- Schedule nothing until she has seen output against the real list and Marta has answered on the fee.

WAITING ON
- Noor: her review of #13; where bounce notices land (loans@ inbox or provider's dashboard?).
- Marta, treasurer: should the email mention the late fee? She is taking it to the committee. Until she answers, leave it out. This does not block steps 1 to 3.

DECIDED
- At most one reminder per loan per 7 days; run daily at 18:00, not 08:00, when people are home.
- No retries: after a timeout the mail may already have gone, so a retry could duplicate it. The next day's run catches failures.
- No history of emails sent: the committee agreed not to keep unused logs about members. A date and a count are fine.
- One email per member, even at a shared address.
- Plain text, subject "Tools due back", no day counts.
- One script, dry run by default, standard library only.
- Delete outbox/ after viewing; it holds names and addresses.
