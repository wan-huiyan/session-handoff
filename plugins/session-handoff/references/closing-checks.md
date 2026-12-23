# Closing checks and the final path (steps 25, 25c, 26, 26a)

25. **THE TWO CLOSING CHECKS — run them before you say the handoff is done.**

    Both exist because a user had to ask for them. On 2026-08-05 a session
    completed every phase above, reported the wrap-up as finished, and the owner
    asked *"has everything been updated in the tracker about this session's work?
    Can I close and tell the next session to execute the prompt, and it would
    know everything?"* **Both halves of that question found a real gap.** The
    fix is not to remember harder; it is that neither gap is visible from
    inside the artifacts you just wrote — each needs a fact from outside them.

    **(a) Enumerate the session's merged PRs and match them against the cards.**
    Do not eyeball this and do not trust that the field is populated.

    ```bash
    # every PR this session merged, oldest first
    gh pr list --state merged --limit 30 --json number,title,mergedAt \
      --jq '[.[] | select(.mergedAt > "<session-start-ISO>")] | sort_by(.number) | .[] | "\(.number)\t\(.title)"'
    ```

    Then read the tracker/ledger back and assert **every one of those numbers
    appears on some card**.

    **Two things this check reliably turns up, both seen on 2026-08-07.**

    - **A PR belonging to a session that has already wrapped.** #840 merged nine
      minutes after its owning session left the running board, and that session's
      card carried seven of its eight PRs. Nobody was coming back. Before adding the
      chip, confirm which card owns it: check whether the PR added a session card of
      its own (`git show <sha> -- <ledger> | grep '"id": "s-'`), and whether it
      closes a task already listed on an existing card. Attribute on that evidence,
      not on the date.
    - **The fix needs its own chip — TERMINATE THE CHAIN IN ONE PR.** A PR that adds
      a missing chip immediately becomes a merged PR with no chip, and re-running the
      enumeration finds it. Do not iterate: open the PR, read its number, and add
      **both** the number you were fixing and the PR's own, in that same PR, before
      merging. The repo convention that makes this legible is a title of the form
      *"The chip chain terminates here — #842 and this PR"*. A PR that merged after its card was written is
    invisible to that card by construction — this enumeration is the only thing
    that sees it. Add the missing numbers, and if a card's own PR is still open,
    leave `prs_none_reason` and come back.

    **(b) Cold-start the next-session prompt — read it as someone with no
    memory of this session.** You wrote it knowing everything, which is exactly
    why you cannot tell whether it stands alone. Ask three questions of it:

    - **Does it carry the CONTEXT, or only the TASK?** A prompt can be perfectly
      executable and still read as a trivial chore because the reason it matters
      lives only in your head. The 2026-08-05 prompt described a coordinate-
      convention bug flawlessly and never said it was the gate on the owner's
      central ask. **Put the two or three documents to read first at the top,
      plus the handful of findings that frame the work**, so a cold session has
      them even if it reads nothing else.
    - **Does every path, function and line number in it resolve?** You verified
      them when you wrote it; verify again if anything merged since.
      `scripts/check_paths.py` (step 5 in `SKILL.md`) checks the paths; function
      names and line numbers are still yours to check.
    - **Does it say what only the owner can do**, separately from what the
      session can — even when the answer is "nothing"? Saying "nothing here
      needs you" is itself load-bearing information.

    If the answer to the user's question would be *"yes, but they should also
    read X"*, then **X belongs in the prompt** and the answer is currently no.

25c. **VERIFY YOUR OWN WORK STILL EXISTS ON `main` — after the last sibling merge, not when you wrote it.**

    Steps 25a/25b check that the *record* is complete. This checks the *work is
    still there*, and it is a different question with a different answer. **A
    merged, green PR is not evidence your work survived it.**

    On 2026-08-07 a PR built with a stale tree (its parent WAS current `main`, so
    every "am I behind?" check passed) deleted **59 files and 5,081 lines** already
    on `main` — source, tests, analysis pages, prompts and hand-maintained ledger
    entries belonging to **four** sessions. No conflict, PR green, the project's own
    validator passed, the tracker still rendered. One session declared its wrap-up
    complete and reported "all parts updated" **while four of its files and six of
    its ledger entries had already been deleted**, and did not find out for 3½ hours.

    **Why no gate catches it:** a deletion is a valid state of a file. A validator
    reads what is there and cannot know what should be. So this must be an explicit
    step, and it must run **last** — after the final merge of the session, because
    anything merging after you re-checks nothing.

    `scripts/check_on_main.py <merge-commit> ...` (step 7 in `SKILL.md`) does
    passes 1 and 2 below for every file your merged PRs touched. Pass 3 is still
    yours when the repo keeps a ledger: the script compares lines, not records.

    Three passes, in order — each catches what the previous cannot:

    ```bash
    git fetch origin main

    # 1. FILES exist
    for f in <every file you created or edited>; do
      git cat-file -e origin/main:"$f" 2>/dev/null && echo "OK   $f" || echo "GONE $f"
    done

    # 2. CONTENT survived — a file can exist and be rolled back
    git show origin/main:<file> | grep -c "<a distinctive marker of your change>"

    # 3. LEDGER TEXT, not just ids — parse the ledger at origin/main and at the
    #    commit your PR merged as, and diff story/detail/settled per object
    ```

    **Pass 3 is the one people skip and it is where the silent damage lives.** A
    task can survive by `id` while its `detail` is reverted to pre-session wording
    byte for byte. No id-presence check, and no validator, sees that.

    **If something is missing: splice it back from the last commit where it was
    intact — never `git revert` the offending PR.** Its own content is usually
    legitimate work, and reverting it destroys everything merged since: the same
    failure aimed the other way.

    **Check how it was lost before you write the cause down.** The commit on the
    other branch and the merge that landed it are different suspects:

    ```bash
    git show <commit-on-the-other-branch> -- <file>          # did it change your lines at all?
    git merge-tree --write-tree <merge>^1 <merge>^2          # exit 1: it conflicted, and the merge chose a side
    ```

    The second needs git 2.38 and a real merge commit; a squash merge has one
    parent, so read `git show <squash-commit> -- <file>` instead. If you did not
    check, write "lost by PR #N, how is not checked".

    **Then tell the other sessions.** Losses are per-session and invisible to
    everyone else; the ones belonging to a session that has already wrapped are
    found by nobody. Send a short broadcast with a copy-pasteable `git cat-file -e`
    loop and the three passes above. See `agent-traffic-control`'s
    `pr-from-stale-branch-silently-reverts-newer-main-files` for the detection
    (`git diff --diff-filter=D`) that prevents it at the other end.

26. **Final confirmation** to user: list all artifacts produced, grouped by bucket

26a. **Emit the next-session prompt's PATH as a copy-pasteable block — not as prose.**

    The user's next action after reading your summary is to open a fresh session and
    point it at the prompt. If the only mention of that prompt is a prose phrase like
    *"the S386 next-session prompt"* or *"see the next-session prompt"*, they cannot do
    that without going back and grepping `docs/handoffs/` for a filename you already
    knew. This is a **hard requirement**, not a nicety — a prompt that exists but is
    unreachable is a prompt that did not get written.

    Close the summary with a fenced block containing the **repo-relative path**, alone,
    so it can be selected and pasted in one action:

    ```
    docs/handoffs/2026-08-06-s386-next-session-prompt-deferred-recuts.md
    ```

    Rules:
    - **Fenced block, on its own.** Not inline backticks inside a sentence, not a
      markdown link, not a table cell — those are all harder to select cleanly on
      mobile, which is where handoffs are most often read.
    - **Repo-relative**, exactly as it would be typed to a fresh session. Not the
      absolute worktree path (which is wrong in any other checkout), not the bare
      filename (which is not openable).
    - **Verify it resolves before you print it** — `ls <path>` — and, if the session
      committed it, that the commit landed (`git log --oneline -1 -- <path>`). Printing
      a path that 404s is worse than printing none.
    - **More than one prompt?** Print the primary first, labelled, then the parallel
      ones, each in its own block, and say in one line which to start with and why.
    - **No prompt written?** Print, in the same slot, the reason —
      `no next-session prompt — stream closed, no recommended next action` — so the
      absence reads as deliberate rather than forgotten.

    Suggested framing (adapt the wording, keep the shape):

    > **Start your next session with:**
    >
    > ```
    > docs/handoffs/<the-file>.md
    > ```
