HANDOFF: toolshed overdue-reminder emails (session of Tuesday 10 March 2026, with Noor)

TELL NOOR FIRST: my closing recap was wrong twice
1. The overdue fix is not in main. PR #12 was merged into feat/reminder-job. Main still chases returned tools and tools due today. The fix reaches main when #13 merges; don't redo it.
2. scripts/preview_reminders.py does not exist. Noor was told Dev could run it on Thursday. The real command, only on feat/reminder-job until #13 merges, is:
python3 scripts/send_reminders.py library.db
Without --send it only writes emails to outbox/. But there is no real database yet, so on Thursday Dev would get 0 members and a new empty library.db.

STATE
- Main (c38aa77) has #11: email template and mailer.
- PR #13, feat/reminder-job into main (ed5de63), was open at session end: job, script, README and the #12 fix. All 7 tests pass there.
- toolshed/bounces.py is untracked, unfinished, untested and unused. It exists only in this working copy. Keep it, but out of #13.

NEXT, in Noor's order
1. Noor reads #13. Do not merge before she has.
2. Merge it.
3. Build the three-reminder cap (not started; today a loan is chased weekly forever). Add reminder_count to loans, counting real sends only. After the third, stop emailing about that loan and list it for the desk to phone. The script prints that list after its summary line: member, tool, due date, last reminder. No extra file or command, no phone numbers.
4. Bounces: a bounced address currently counts as reminded. Once we know where notices arrive, clear last_reminded_at for that member's loans and flag them for the desk.
5. Paper-list import, "whenever". Reject dates not in YYYY-MM-DD form and name the row. Lost pre-flood tools stay out. Dev should not type anything in yet.

LIMITS
- Only Noor may approve --send: "Me. Not Dev, not you."
- No schedule until she has seen output against the real list and Marta has answered on fees. The first needs the paper list imported, so step 5 holds up going live.

WAITING ON
- Noor: reading #13 (blocks steps 2 and 3).
- Noor: do bounces reach the loans@ inbox or the provider's dashboard? (blocks step 4)
- Marta, treasurer: should the email mention late fees? She is taking it to the committee. Blocks going live, not the cap. Leave fees out until then.

DECIDED
- At most one reminder per loan per 7 days; run daily at 18:00 (replaces 08:00), set in the scheduler, not the code.
- No retries: a timeout doesn't show whether the email went, so a retry could send duplicates.
- No history of emails sent: the committee keeps no unused member logs. A date and a counter are fine.
- One email per member, even at a shared address.
- Plain text, subject "Tools due back", no day counts, no opt-out.
- Delete outbox/ after looking; real runs will hold names and addresses.

KNOWN GAP
If the mail server refuses an address, the run stops there. Members after it get nothing, and it will recur daily until the address is fixed.
