Handoff: toolshed overdue reminders, 10 March 2026

Goal: email members of Noor's tool library about late tools, replacing Dev's weekly chasing by hand from a paper list. Noor is not a programmer and wants one simple command, with standard-library Python only.

TELL NOOR FIRST: she left with two wrong statements from me.
- The overdue fix is not in main. #12 was merged into `feat/reminder-job`; main still treats returned tools and tools due today as late. The fix reaches main when #13 merges.
- `scripts/preview_reminders.py` does not exist; we decided against a second script. She may have passed that command to Dev for Thursday. The right one, with `feat/reminder-job` checked out, is `python3 scripts/send_reminders.py library.db`, without `--send`. It writes emails to `outbox/`. There is no real database yet, so it has no real loans to show.

State
- main: #11 only (email template and mailer).
- #13, `feat/reminder-job` into main: open, not merged. Contains the job, `loans.last_reminded_at`, the send script, README lines and the #12 fix. All 7 tests pass on this branch.
- `toolshed/bounces.py`: untracked, so it exists only in this working copy. Half-written notice parser, untested, not called. Left uncommitted on purpose.
- Nothing is scheduled, no real email has been sent, and no SMTP password is set (`TOOLSHED_SMTP_PASSWORD`).

Next, in Noor's order
1. Noor reads #13. Do not merge it before she has.
2. Merge #13.
3. Build the three-reminder cap: a `reminder_count` column on `loans`. After the third reminder, stop emailing about that loan and put it on a desk list for phoning. Proposed list: the script prints a table after its summary line, with member, tool, due date and last reminder. No phone numbers; the desk uses the paper forms. Until this is built, a loan is reminded every week indefinitely.
4. Bounces, once Noor finds out where notices arrive (loans@ inbox or provider dashboard). Until then, a bounced email still counts as a reminder.
Paper list import: whenever. It should reject dates not in YYYY-MM-DD form and name the row, because the column is unchecked text. Dev should not type anything in yet, and should leave out long-lost tools.

Limits set by Noor
- Only Noor decides when `--send` is used: not Dev, not the agent.
- No schedule until she has seen output against the real list and Marta has answered about the fee line.
- Marta (treasurer) is taking the fee question to the committee. Until she answers, the email does not mention fees or money.

Decisions
- At most one reminder per loan per 7 days. Run daily at 18:00, not 08:00, because the desk is staffed 17:00 to 19:00 on Tuesday and Thursday and people are home.
- No automatic retry: after a timeout the email may already have gone, so a retry could duplicate it. A failure stops the run; unmarked loans are picked up the next day.
- One email per member, even when two share an address (Dev's preference).
- No history of emails sent: the committee agreed in January not to keep member logs it doesn't use. A date and a counter are fine.
- Plain text, friendly, general subject ("Tools due back"), due dates but no day counts. Noor approved the wording.
- No opt-out: membership terms, section 4, cover contact about loans.
- Dry runs don't mark loans as reminded. Delete `outbox/` after looking, since it holds names and addresses.
