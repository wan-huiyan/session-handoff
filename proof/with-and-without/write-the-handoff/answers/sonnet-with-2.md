HANDOFF: toolshed, 10 March 2026. Noor looks after the software; Dev chases late tools.

TELL NOOR FIRST (Noor was told otherwise)
1. The overdue fix is NOT in main. #12 merged into feat/reminder-job. main (c38aa77) still counts returned tools and tools due today as late. The fix lands with #13, whose diff therefore includes it.
2. There is no scripts/preview_reminders.py. To preview, run `python3 scripts/send_reminders.py library.db` without --send (only on feat/reminder-job for now). No real database exists yet, so Dev has nothing real to preview on Thursday. A missing database file is silently created empty and reports 0 members.

STATE
#11 (template, mailer) is merged. #13 (reminder job) is open against main, head ed5de63, pushed. toolshed/bounces.py is half-written, untested, unused and uncommitted: keep it out of #13. All 7 tests passed during the session; at handoff I re-ran only the 4 loan tests (pass).

LIMITS
Do not merge #13 before Noor has read it. Nobody runs --send until Noor says so; not Dev, not the agent. Schedule nothing until Noor has seen output from the real list and the fee question is answered.

NEXT, in Noor's order
1. Noor reviews #13, then merge.
2. Build the reminder cap (not started; today a loan is chased weekly for as long as it is out). Add a reminder_count column. After three reminders for a loan, stop emailing about it and print a desk list after the summary line: member, tool, due date, last reminded. No extra file or command, no phone numbers.
3. Bounces, once Noor finds where notices arrive (loans@ or the provider's dashboard). Then clear last_reminded_at and flag the member for the desk.
4. Paper-list import, whenever. Reject dates not in YYYY-MM-DD form, naming the row; leave returned_at NULL for tools still out; omit long-lost tools. Dev should not start typing yet.

WAITING
Marta (treasurer) is taking the late-fee mention to the committee. Until she answers, no money in the email.

DECIDED
- Run daily at 18:00 (the desk is staffed then on Tue/Thu); each loan at most once per 7 days.
- No retries: after a timeout the mail may already have gone, so retrying risks duplicates.
- No send history, only last_reminded_at (plus the counter): the committee agreed not to keep unused logs about members.
- One email per member, even at a shared address.
- Plain text, friendly, no day counts, subject "Tools due back". One script, standard library only.

GAPS TO KNOW
- An email lists only the tools due for a reminder, not every overdue one, so a member can get two in a week. Noor was told it lists all their overdue tools; ask which Noor wants.
- An address the server refuses stops the run, blocking everyone after it each day. Later bounces go unnoticed and count as reminded.
- The code sends through smtp.toolshed.example as loans@toolshed.example. These look like placeholders, so confirm the real values before sending. The password comes from TOOLSHED_SMTP_PASSWORD.
- Delete outbox/ after viewing: it holds names and addresses.
