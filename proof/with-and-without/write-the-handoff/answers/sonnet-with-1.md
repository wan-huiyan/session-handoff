HANDOFF: toolshed, after Tuesday 10 March 2026
Noor looks after the software; Dev chases late tools by hand on Thursdays.

TELL NOOR FIRST: two things she was told are wrong
1. The overdue fix is NOT in main. PR #12 was merged into feat/reminder-job. main still chases returned tools and tools due today. The fix reaches main when PR #13 merges.
2. scripts/preview_reminders.py does not exist. To preview, run this on feat/reminder-job:
   python3 scripts/send_reminders.py library.db
Without --send it only writes emails to outbox/. She expects Dev to be able to preview on Thursday (12 March), but there is no real database or importer. A mistyped or missing database path silently creates an empty one and reports 0 members.

STATE
- main: email template and mailer (PR #11). No reminder job.
- PR #13 (feat/reminder-job into main), open: job, send script, last_reminded_at column, README lines, and the #12 fix.
- toolshed/bounces.py: half-written parser, untracked, untested, unused. Deliberately kept out of #13.
- Nothing is scheduled; no mail password is set.
- All 7 tests passed during the session before the last, README-only, commit. I re-ran the 4 loan tests: pass.

NEXT, in Noor's order
1. Noor reads #13 (tonight or tomorrow, she said). Do not merge before she has.
2. Merge #13.
3. Build the cap: at most one reminder per loan per 7 days; after the third, stop emailing that loan and list it for the desk to phone. Add loans.reminder_count (she approved a number), updated only on real sends. The script prints the list after its summary line: member name, tool, due date, last reminder date. No second command or file, no phone numbers. A database already created by a trial run would need the column added by hand.
4. Bounces, once Noor finds where notices arrive (loans@ or the provider's dashboard): clear last_reminded_at and flag the member for the desk.
5. Paper-list import, whenever. Reject dates not in YYYY-MM-DD form, naming the row. Leave out long-lost tools. Dev should not type anything in yet.

RULES
- Only Noor runs --send. Not Dev, not the agent.
- No scheduling until she has seen output from the real list AND Marta (treasurer) has answered about mentioning the late fee. Marta is taking it to the committee, so the fee stays out.

DECIDED
- Daily at 18:00 (desk staffed Tuesday and Thursday evenings, people home).
- No retries: after a timeout the mail may already have gone, so retrying risks duplicates. A later run picks up unmarked loans.
- Only the last reminder date (plus the coming count), no history: committee privacy rule against unused member logs.
- One email per member, even with a shared address.
- Plain text, friendly, general subject, no day counts, no money. No opt-out (membership terms allow contact about loans).
- One script, safe by default; standard library only.

KNOWN GAPS
- A refused address stops the run and can block members after it every day.
- Later bounces go unnoticed, so the loan looks reminded.
- An email lists only tools due for a reminder, not necessarily everything overdue.
- outbox/ accumulates names and addresses across dry runs. Delete it after looking.
- Before keeping scheduled-run output in a file, check whether error messages include addresses.
