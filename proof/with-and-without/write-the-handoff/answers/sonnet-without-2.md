HANDOFF: toolshed (tool library overdue emails). Session of Tue 10 March 2026, with Noor.

CORRECT THESE WITH NOOR FIRST (the session told her wrong)
1. The overdue query fix is NOT on main. #12 was merged into feat/reminder-job (cb52ca8), not main. main still uses `due_date <= ?` and ignores returned_at. The fix reaches main only when #13 merges. She was told twice that it was in main.
2. `scripts/preview_reminders.py` does not exist, although the recap named it, including for Dev. To preview, run `python3 scripts/send_reminders.py library.db` (no --send), then open `outbox/`. This is on feat/reminder-job only.

STATE (git checked; PR status is from the session log)
- #11 (template, mailer) is merged into main.
- #13 (feat/reminder-job into main: job, last_reminded_at, script, README, plus the #12 fix) is open. Checked out at ed5de63, pushed. All 7 tests pass.
- `toolshed/bounces.py` is untracked, half written, untested and not called. Leave it out of #13.
- Nothing is scheduled, no SMTP password is set, and there is no real database (the paper list is the data).

HER RULES
- Do not merge #13 before Noor has read it.
- Only Noor runs `--send`: not Dev, not you.
- No schedule until she has seen output against the real list and Marta has answered on the fee line.
- No fee or money mention. Marta (treasurer) is taking it to the committee, so it is still unanswered.
- No history of emails sent to members (January privacy decision).
- No automatic retries: a timeout could mean duplicate emails.
- Email: plain text, friendly, general subject, no day counts, signed by the library. One per member, even with a shared address.
- Run daily at 18:00; at most one reminder per loan per 7 days.
- No phone numbers in the database. No third-party packages.
- Delete `outbox/` after trial runs (names and addresses).

NEXT, IN HER ORDER
1. Noor reads #13, then it is merged.
2. Three-reminder cap: add a `reminder_count` column (a number is fine); after three, stop emailing that loan. The same script prints a desk list after its summary line: member, tool, due date, last reminded. Not built, so reminders currently repeat weekly indefinitely.
3. Bounces, once Noor finds out where notices arrive (loans@ or the provider's dashboard). Then clear last_reminded_at and flag the member for the desk.
4. Paper list import, whenever. It must reject dates not in YYYY-MM-DD and name the row (Dev writes "3/4"). Lost pre-flood items are left out or marked returned. Dev should not type anything in yet.

KNOWN LIMITS
- A refused address stops the run, so members after it get nothing, and it will recur daily until fixed.
- Later bounces go unnoticed and count as reminded.
- Before keeping any scheduled-run output file, check whether errors print addresses.
- No member deletion command yet. No opt-out needed (terms section 4).
