HANDOFF: toolshed, end of Tuesday 10 March 2026

Goal: email tool library members about late tools, replacing the list Dev works through by hand. Noor owns the software and decides; she can run a command but can't debug.

TWO THINGS NOOR WAS TOLD WRONGLY: tell her first
1. The overdue query fix is not in main. #12 was merged into feat/reminder-job, not main. On main, `overdue` still includes returned tools and tools due today. The fix reaches main when #13 merges, so #13 contains it as well as the job.
2. scripts/preview_reminders.py does not exist. She was told Dev could use it on Thursday. The command is `python3 scripts/send_reminders.py library.db` (on feat/reminder-job), which writes emails to outbox/ and sends nothing. There is no real database or import yet, so there are no real reminders for Dev to see.

STATE
- main (c38aa77): #11, email template and mailer.
- feat/reminder-job (ed5de63, pushed, checked out): the job, `loans.last_reminded_at`, the script, README lines and the query fix. All 7 tests pass.
- #13 (feat/reminder-job into main) is open. Noor wants to read it before it is merged.
- toolshed/bounces.py is uncommitted, untested and not called from anywhere. It is a deliberate half-start; keep it out of #13.
- Nothing is scheduled and no SMTP password is set (`TOOLSHED_SMTP_PASSWORD`).

NEXT, in Noor's order
1. Noor reads #13, then it is merged.
2. Build the three-reminder cap: a `reminder_count` column on loans; after the third reminder, stop emailing about that loan and put it on a desk list for phoning. Agreed list format: printed after the script's summary line, with member name, tool, due date and last reminder date. Until this exists, a late loan is emailed every week indefinitely.
3. Bounces, once Noor finds out where the notices arrive (loans@ inbox or provider dashboard). Until then, a bounced email still counts as a reminder.
The paper list import can come at any time. It should reject dates not in YYYY-MM-DD form and name the row. Dev shouldn't type anything in yet, and should leave out long-lost tools.

LIMITS NOOR SET
- Only Noor runs `--send`: not Dev, not the agent.
- Nothing runs by itself until she has seen output against the real list and Marta (treasurer) has answered about the fee line.
- No mention of fees in the email until Marta answers. She is taking it to the committee.

DECISIONS
- At most one reminder per loan per 7 days. Run daily at 18:00, not 08:00, so replies on Tuesdays and Thursdays reach a staffed desk.
- No automatic retry: after a timeout the mail may already have gone, so a retry could send duplicates. A failure stops the run; unmarked members are picked up next run.
- One email per member, even when two share an address.
- No history of emails sent: the committee agreed in January not to keep unused logs about members. A date and a count are fine.
- Plain text, friendly, subject "Tools due back", no day counts. Noor approved the wording.
- No phone numbers in the database; the desk uses the paper forms. No opt-out: the terms cover contact about loans.
- One script, standard library only.
- Delete outbox/ after looking at it; with real data it holds names and addresses.
