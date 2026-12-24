HANDOFF: toolshed, Tuesday 10 March 2026

TELL NOOR FIRST (she was told otherwise)
1. The overdue fix is NOT in main. PR #12 merged into feat/reminder-job. main (c38aa77) still chases returned tools and tools due today. The fix arrives when #13 merges, so #13's diff includes it.
2. scripts/preview_reminders.py does not exist, though Noor was told Dev could run it on Thursday (12 March). The preview is: python3 scripts/send_reminders.py library.db (no --send), currently only on feat/reminder-job. There is no real library.db yet, and a missing file is silently created empty, reporting 0 members.

STATE
PR #11 (email template, mailer) is in main. PR #13 (reminder job, script, README, fix) is open, feat/reminder-job into main, tip ed5de63. All 7 tests passed before the README commit; I re-ran only the 4 loan tests since.

toolshed/bounces.py is untracked, half-written, untested and unused. Keep it out of #13.

NEXT, IN NOOR'S ORDER
1. She reads #13. Do not merge before she has.
2. Merge.
3. Build the cap: add loans.reminder_count (real sends only). After three reminders for a loan, stop emailing and list it for the desk to phone. The script prints the list after its summary line: member name, tool, due date, last reminder date. No file, second command or phone numbers. Until built, reminders repeat weekly indefinitely.
4. Bounces, once Noor finds where notices land (loans@ inbox or provider dashboard). Accepted-then-bounced mail currently counts as reminded.
5. Paper-list import, whenever.

LIMITS
Only Noor runs --send: not Dev, not an agent. Schedule nothing until she has seen output against the real list and the fee question is answered. Marta (treasurer) is taking it to the committee; no fee line meanwhile.

DECIDED
- One reminder per loan per 7 days; one email per member, even at shared addresses.
- Daily at 18:00, including non-desk days (desk is Tuesday/Thursday 17:00-19:00).
- No retries: after a timeout the mail may already have gone.
- last_reminded_at, no history table: the committee agreed not to keep unused member logs.
- Plain text, subject "Tools due back", no day counts or threats, signed "The tool library".
- One script, standard library only, keep the database small.

WATCH
- An address the server refuses stops the run, and can block members after it every day until corrected.
- Dry runs leave names and addresses in outbox/; delete them after looking.
- Before keeping any scheduled-run log, check whether error output exposes addresses.
- For the import: Dev should not start typing yet. Reject dates not in YYYY-MM-DD form, naming the row. Leave out, or mark returned, tools lost before the flood.

Noor can type commands but cannot debug, so give her exact ones.
