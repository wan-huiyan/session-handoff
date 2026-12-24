HANDOFF: toolshed overdue-reminder emails (session of 10 March 2026)

Noor looks after the software and is not a programmer. Dev does the chasing by hand. Marta is treasurer.

CORRECT THESE WITH NOOR FIRST (both were told wrong)
1. The overdue-query fix is NOT in main. PR #12 was merged into feat/reminder-job, not main. main still chases returned tools and tools due today. The fix arrives when #13 merges.
2. scripts/preview_reminders.py does not exist. Noor was told Dev could run it on Thursday. The preview is: python3 scripts/send_reminders.py library.db (no --send), currently on feat/reminder-job. There is no real database yet, and a missing or mistyped path silently creates an empty one and reports 0 members.

STATE
- #11 (template and mailer) is merged into main.
- #13 (feat/reminder-job into main, head ed5de63: job, query fix, script, README) was open and unmerged at session end.
- 7 tests passed after the query fix; only the README changed afterwards.
- toolshed/bounces.py is untracked, half-written, untested and not called. It exists only in this working copy. Don't sweep it into a commit.

LIMITS NOOR SET
- Don't merge #13 until Noor has read it.
- Only Noor runs --send: not Dev, not you.
- Schedule nothing until Noor has seen output from the real list and Marta has answered on the late fee.
- No fee or money line in the email. Marta is taking it to the committee; no answer yet.

NEXT, IN NOOR'S ORDER
1. Noor reads #13, then it is merged.
2. Build the cap (agreed, not built): add loans.reminder_count; after three reminders for a loan, stop emailing it. The same script prints a desk list after its summary line: member name, tool, due date, last reminder date. No phone numbers (desk uses paper forms).
3. Bounces, once Noor finds where notices arrive (loans@ inbox or provider dashboard). A bounced message currently counts as reminded. Intended: clear last_reminded_at and flag the member for the desk.
4. Paper-list import, whenever.

DECIDED
- At most one reminder per loan per 7 days; job to run daily at 18:00.
- No retries: after a timeout the mail may already have gone, so retrying could duplicate it.
- Only last_reminded_at (plus the count), no send history: the committee doesn't keep unused logs about members.
- One email per member, even when two share an address.
- Plain text, friendly, general subject, no day counts.
- One script, dry run by default, standard library only.
- Delete outbox/ after looking: it holds names and addresses.

WATCH FOR
- A refused address stops the run, and would likely block the members after it every day until fixed.
- For the import: reject dates not in YYYY-MM-DD and name the row (nothing checks them now; Dev writes 3/4 for 3 April). Leave out the unrecoverable pre-flood loans. Dev shouldn't start typing anywhere yet.
- The SMTP host and sender use toolshed.example, apparently placeholders, and no password is set.
- Before keeping any scheduled-run output file, check that error messages don't put addresses in it.
