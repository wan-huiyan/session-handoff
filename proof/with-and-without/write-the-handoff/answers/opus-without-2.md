HANDOFF: toolshed, end of session, Tuesday 10 March 2026

Goal: the tool library's software emails members about late tools, replacing Dev's weekly paper chase. Noor owns the software and runs commands but doesn't debug. Dev works the desk. Marta is treasurer.

TELL NOOR FIRST: two things she was told are wrong
- The overdue fix is not in main. #12 was merged into feat/reminder-job. Main still lists returned tools and tools due today; the fix reaches main when #13 merges.
- scripts/preview_reminders.py does not exist. She was told Dev could use it on Thursday. The command is `python3 scripts/send_reminders.py library.db`, without `--send`; it writes emails to outbox/. There is no real library.db yet, so there are no real loans to preview.

STATE
- main (c38aa77): #11, email template and mailer.
- feat/reminder-job (ed5de63, checked out, pushed): the job, `loans.last_reminded_at`, script, README lines and the overdue fix. This is PR #13 into main, open, awaiting Noor's review.
- All 7 tests pass on this branch: `python3 -m unittest discover -s tests`
- toolshed/bounces.py is untracked and exists only in this working copy. It is a half-written notice parser, untested and not called. Noor agreed to leave it there; keep it out of #13.
- Nothing has been sent, no SMTP password is set (`TOOLSHED_SMTP_PASSWORD`), and nothing is scheduled.

NEXT, in Noor's order
1. Noor reads #13. She said not to merge before she has.
2. Merge #13.
3. Build the three-reminder cap: a `reminder_count` column on loans. After the third reminder, stop emailing about that loan and put it on a desk list, printed after the script's summary line: member name, tool, due date, last reminder date. No phone numbers; the desk uses the paper forms. Until this exists, a loan is reminded weekly for as long as it is out.
4. Bounces, once Noor finds out where notices arrive (loans@ inbox or provider dashboard). Until then a bounced email still counts as a reminder.
5. Paper list import, whenever. It should reject dates not in YYYY-MM-DD and name the row. Dev shouldn't type anything in yet, and should leave out long-lost tools.

LIMITS NOOR SET
- Only Noor decides when `--send` is used: "Me. Not Dev, not you."
- No schedule until she has seen output against the real list and Marta has answered about the fee line.
- No mention of fees in the email until Marta answers. She is taking it to the committee.

DECIDED
- At most one reminder per loan every 7 days. Run daily at 18:00 (not 08:00), including non-desk days.
- One email per member listing all their late tools, even when two members share an address.
- No automatic retry: after a timeout the mail may already have gone, so a retry could send duplicates. The run stops, and unmarked members are picked up next run.
- No history of emails sent: the committee agreed not to keep unused logs about members. A date and a count are fine.
- Plain text, friendly, subject "Tools due back", no day counts. Noor approved the wording.
- One script, dry run by default, no separate preview script. Standard library only.
- No opt-out: membership terms, section four, cover contact about loans.

WATCH FOR
- Dry-run files in outbox/ hold names and addresses. Git ignores them, but delete them after viewing.
- One address refused by the mail server stops the run for everyone after it.
