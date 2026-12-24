Handoff: toolshed reminder emails, as of Tuesday 10 March 2026

The user is Noor, who maintains the software. She is not a programmer and can't debug.

TELL NOOR FIRST: she was given two wrong facts and left believing them.
1. The overdue fix is NOT in main. PR #12 was merged into feat/reminder-job (cb52ca8). main (c38aa77) still chases returned tools and tools due today. The fix reaches main when #13 merges.
2. scripts/preview_reminders.py does not exist. She was told Dev could use it on Thursday to see what would go out. The preview is `python3 scripts/send_reminders.py library.db` without --send (on feat/reminder-job). There is no real database yet, so there is nothing real to preview. A wrong or missing path creates an empty database and reports 0.

STATE
- #11 (mailer, template) is merged to main.
- #13 (feat/reminder-job into main, head ed5de63) is open and pushed: reminder job, script, overdue fix, README.
- Last recorded test run: 7 passed, before the #12 merge and a README commit. No test covers a real send or the exact 7-day boundary.
- toolshed/bounces.py is untracked, half written, untested and unused. Deliberately left out of #13.
- Nothing is scheduled (the README's "meant to run" is intent), no SMTP password was set, and there is no import code.

LIMITS NOOR SET
- Don't merge #13 until she has read it.
- Only Noor runs --send: not Dev, not the agent.
- No scheduling until she has seen output from the real list and Marta (treasurer) has answered on late fees.
- No fee line in the email meanwhile. Marta is taking it to the committee, so it is still open.

NEXT, IN NOOR'S ORDER
1. She reads #13, then it is merged.
2. Three-reminder cap and desk list. Add loans.reminder_count; after the third reminder, stop emailing about that loan. The same script prints, after its summary line: member name, tool, due date, last reminder date, for Dev to print. Until built, reminders repeat weekly without limit.
3. Bounces, once Noor finds where notices arrive (loans@ inbox or provider dashboard). Today a bounced email still counts as reminded.
4. Paper-list import, whenever. Reject dates not in YYYY-MM-DD and name the row (Dev writes 3/4, meaning 3 April). Lost pre-flood tools should be left out or marked returned. Dev shouldn't type anything in yet.

DECIDED
- At most one reminder per loan per 7 days; job to run daily at 18:00, so replies arrive nearer desk hours.
- No automatic retries: after a timeout the mail may already have gone, risking duplicates. A failed send stops the run; unmarked members are picked up next run. A persistently refused address would block everyone after it.
- No sent-history table: the committee agreed not to keep unused member logs. A reminder count is fine. If run output is ever saved to a file, first check that errors don't expose addresses.
- One email per member, even with a shared address.
- Plain text, friendly, no threats or money, general subject (lock screens), no days-late count, signed "The tool library".
- One script, dry run by default; standard library only.
- No phone numbers (desk uses paper forms) and no opt-out (membership terms, section 4).

HOUSEKEEPING
Dry runs write names and addresses to outbox/. Delete it after looking.

The database schema change only applies to newly created databases. No real one exists, but any made before adding reminder_count will need the column added.
