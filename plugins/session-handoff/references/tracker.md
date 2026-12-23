# Project tracker and prompt index (steps 14 and 25d)

14. **Update the project's own tracker / roadmap / ledger — EVERY part of its
    ritual, not the easy ones**

    Many repos keep a hand-maintained progress tracker with its own documented
    wrap-up procedure (DoodleRun: `docs/site/assets/data.js`, seven parts, listed
    in that file's own header). **That header IS the checklist — read it and do
    all of it.** A session that ships work without updating the tracker has left
    the repo lying, and the parts people skip are always the same ones.

    - **Do every part.** Typically: a session card; task statuses (folding in any
      live/overlay ticks the owner made from a phone, then CLEARING the overlay);
      new rulings appended, never silently edited — supersede instead; newly
      committed pages registered as artifacts; refreshed issue/state snapshots;
      **your session taken OFF any running board** (nothing expires it — no
      heartbeat, no TTL — so a card left up keeps telling the owner your session
      is alive); and the "last updated" stamp bumped.
    - **Run its validator if it has one** (`node docs/site/tools/validate_data.mjs`
      and friends). Validators here enforce enums the schema does not document,
      so run them rather than guessing.
    - **Splice, never re-dump.** If the ledger is machine-parseable and
      hand-formatted, a full re-serialise comes back with dozens of lines of diff
      that are other sessions' escaping — which lands as a conflict on work you
      never touched. Locate the one object, render just that, splice it back,
      then re-parse the whole file to prove you did not break it.

    **FOUR PARTS OF THIS OUTLIVE THE WRAP-UP, so the wrap-up cannot be the last
    thing you do.** Doing all N parts and still leaving the repo lying is the
    normal failure, not a careless one:

    1. **The PR chip cannot be written at wrap-up, because the PR does not exist
       yet.** A tracker entry is finished when the PR is **merged**, not when the
       card is written — go back and add the number, and the same for any
       artifact whose page lands in that PR.

       **AND THE VARIANT THAT SURVIVES DOING THAT: a card is finished when the
       LAST of its PRs merges, not the first.** The obvious failure is `prs: []`.
       The one that gets past it is a card carrying a *plausible, non-empty*
       chip that is simply short — you added the number when the card was
       written, then kept working and merged three more. On 2026-08-05 a session
       shipped eight PRs across three cards and **three of them (#534, #536,
       #541) were on no card at all**; every card looked correct in the diff and
       passed the validator, because a validator can only see that the field is
       populated. **Only step 25's enumeration catches it** — the card cannot
       know about a PR that merged after it.

       **AND THE TERMINATING CHIP: NEVER PREDICT YOUR OWN PR NUMBER — CREATE,
       READ, THEN AMEND.** Chasing the last chip needs a final PR that names
       both its predecessor and *itself*, or the chain never ends. That tempts
       you to write the number before the PR exists. **It will be wrong**: on
       2026-08-07 a session wrote `846` from the last number it had seen and
       GitHub allocated **849**, three others having opened in between. The
       order that works is:

           git commit … && git push
           gh pr create …            # read the number it prints
           # edit the chip to that number
           git commit --amend && git push --force-with-lease

       A guessed chip is the worst kind of wrong here, because it is *plausible*
       — it points at a real, recently-merged pull request belonging to somebody
       else's work, so nothing looks broken and the validator passes. Read the
       number; do not derive it.
    2. **Every figure you paste into a tracker is a COPY, and a parallel session
       can rot it inside an hour.** Rebasing resolves the text conflict and tells
       you nothing about the values. After any rebase onto someone else's work,
       re-grep the figures you wrote against the artifacts they came from.
    3. **Flipping a task to `done` is half a status change.** Closing one block
       makes the next block due, and the successor normally has no home. **Ask
       what falls due BECAUSE you finished, and give it a task — and an issue —
       before you close yours.**
    4. **A tracker field that mirrors LIVE state is a copy of something outside
       the repo, and nothing in the repo can check it.** Item 2 is about figures
       a parallel session can rot; this is worse, because no rebase, no
       validator and no diff can see it. On 2026-08-05 DoodleRun's
       `meta.deployed_rev` read `doodlerun-00025-lc8` while the live service was
       **two revisions behind main** — so a feature that had merged, shipped to
       TestFlight and been verified four ways was **unreachable in production**,
       and the owner found it on his phone in one try. **Check any such field
       against the thing itself** (`gcloud run services describe`, a `curl` of
       the deployed endpoint) — never against the repo, which agrees with itself
       by construction.

       The general form, worth stating because it outruns trackers: **a harness
       that stands in for a dependency proves your code handles a shape. Only
       the dependency proves the shape arrives.** Before a card says a
       server-fed surface is ready to look at, read the deployed contract.

25d. **IF THE REPO HAS A PROMPT INDEX, RECONCILE THE ROW AGAINST THE PAGE — the row
     is what gets read first, and it rots on a different clock.**

    Step 26a makes the next prompt *reachable*. This makes it *true*. Many repos keep
    a one-row-per-prompt index (`docs/handoffs/next_session_prompt.md` or similar)
    whose rows carry a summary and a status. **A row and the page it links to are two
    copies of the same claim, maintained by different sessions at different times, and
    the row is the one a fresh session reads first.** Nothing makes them agree.

    Measured on 2026-08-07, both rows on the same index, wrong in **opposite**
    directions while both prompt pages were current:

    | row said | reality | what it cost a reader |
    |---|---|---|
    | "what is left is four files and five ledger entries, verified absent from `main`" | all four present; the page's own foot said *"the file restoration is finished"* | **advertised finished work as the remaining work**, so the actual remainder — a content audit — went unadvertised |
    | "expect `main` to be red for reasons of its own (#839)" | #839 closed, `main` measured green | **pre-authorised the reader to ignore red**, which is how a real failure gets waved through |

    The first is the ordinary direction. **The second is the dangerous one**, because a
    stale "expect it to be broken" does not merely misinform — it disables a check.
    Treat any row that lowers a future reader's guard as load-bearing.

    Three checks, cheap:

    ```bash
    # 1. Does the row's headline claim still hold? Re-derive it, don't re-read it.
    #    "four files are missing" -> list them at origin/main
    #    "main is red"            -> run the suite, or check the issue is still open

    # 2. Does the row AGREE with its own page? A page corrected at its foot while the
    #    row kept the superseded summary is the normal failure, not a rare one.
    grep -n "<the row's key figure>" <the page it links to>

    # 3. Grep the FIGURE across the repo, not just the row you were looking at.
    #    The same sentence is usually pasted into a ledger entry as well.
    grep -rn "<the stale phrase>" docs/ <ledger file>
    ```

    **And when you close an item, the row is part of closing it.** A row still marked
    live for a merged PR sends the next session to a branch that no longer exists —
    the same shape as an issue telling its reader to extend a file that has since been
    deleted. If your session finished something the index advertises, fix the row in
    the same PR, and say what is left instead of deleting the row.

    **Structural version of the same defect, worth one look while you are there: is
    the page's remaining work at the TOP?** A prompt that grows by appending dated
    corrections ends up as a long finished job with the live work in a coda after the
    archive. A reader working top-down re-runs the completed part. If that has
    happened, lead with what is left and demote the finished half to an archive
    section, keeping only the warnings that earned their place.
