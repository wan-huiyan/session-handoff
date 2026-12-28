# Rehearse the handover (step 5), and look once more (step 8)

You wrote the prompt, so you can't read it as a stranger: you fill its gaps without noticing. Let somebody try it who knows nothing.

## When it's worth it

Do it when at least one of these is true. Otherwise read the prompt yourself, as step 5 says, and report "rehearsal skipped: one stream, nothing running".

- Something still runs when this session ends: a loop, a timer, a queue, a remote job.
- Another account, another machine or another person takes over.
- The prompt covers more than one stream of work.

## How

Start one fresh helper. Give it **only the text the next session will get**, and this order:

> Work out what you would do first with this, and what would go wrong. Start nothing, change nothing, send nothing. For each fault give the line, and better wording. Then say: what is running, what is finished, what must never be done again, what waits for the owner.

Mend what it finds and read its four answers against what you know. In one handover with many streams this took about 17 minutes and found ten faults on a page its author had called ready.

## What it usually finds

- **Finished work is ordered again.** The task list is older than the notes it points to. Say which of the two wins.
- **An old commit** is still named further down.
- **A program that ends with this session.** The next one finds it running, starts none, and it stops when you log out. For each program write who owns it, whether it ends with you, and the command that starts it again.
- **A shared "last seen" mark.** What your watcher has already shown, the next one never shows. Name the channel to read once by hand, and from what time.
- **A used-up yes.** The owner's "yes, tonight" reads like an order the next day. Replace finished ones with "done, do not do this again".
- **A ban without a source.** For every "the owner does not want this" without their words and a date, look for the words. If there are none, ask, and until then write "no source found" beside it.
- **Our reading taken for the owner's words.** Keep the quote and your interpretation apart.
- **Something only the old account can open**: a page, a lock with this session's id, a saved schedule with the old text.
- **A question that has been answered** since the page was written. Link the one list of open questions instead of copying it.

## Many streams at once

If you hand over several live streams, or a usage limit is near, and the `agent-traffic-control` plugin is installed, use its skill `usage-limit-handoff-one-page-with-paste-in-starters`. It covers telling running helpers, moving timers and a paste-in line for each stream.

## The last look (step 8, and again when the user says they are leaving)

Helpers and tests come back after the handoff is written, and a session that says "finished" has only finished its turn. One coordinator had a note for every stream and called the handoff complete. The user asked, "have we checked all background tasks?" It had checked its own; eight other sessions still had programs running.

1. **List what still runs, in every session on this computer.** If the `agent-traffic-control` plugin is installed, run the `what_still_runs.py` of its usage-limit skill (from 2.12.0 on). Its EARLY lines may be tool servers or work: look. Otherwise follow each session's program number through `ps -Ao pid,ppid,etime,command`.
2. **For each one write:** what it is, what is saved so far, what is lost if it stops, the command that starts it again. What hands out turns or places to the others comes first.
3. **Let short jobs finish** and add their results. A long one that saves as it goes needn't hold anybody up.
4. **Read the git block of step 1 again** in every folder the sessions used, then put what is new into items 1 to 6, commit and push.
5. **Say what you looked at,** not "all clear".
