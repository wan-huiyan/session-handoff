# Commit, pull request and merge (steps 19-22)

### Phase 4: Commit, PR, and verify (nothing lost)

19. **Check for uncommitted changes:**
    ```bash
    git status --short
    git diff --name-only
    git log --oneline origin/BRANCH..HEAD
    ```

20. **Commit all session work** — stage and commit in logical groups:
    - **Code changes first:** feature code, bug fixes, tests (one commit with descriptive message)
    - **Docs second:** handoff doc, next-session prompt, plan updates, lessons (separate commit)
    - If the session already has multiple commits on a feature branch, add docs as a new commit on the same branch — **unless that branch was already squash-merged.** Check first: `gh pr list --head <branch> --state merged`. If it merged, the branch still carries its pre-squash commits (squash-merge never marks them merged locally), so a docs PR from its HEAD shows the WHOLE feature diff and can conflict with parallel streams that touched the same files after the squash. Instead: commit the docs where you are, then rebuild — `git reset --hard origin/main` + `git cherry-pick <docs-sha>...` onto a fresh docs branch (docs files rarely overlap the feature files, so the picks are clean). Verify before pushing — **three dots, not two**:

      ```bash
      git diff --stat origin/main...HEAD                       # only the docs files
      git diff --diff-filter=D --name-only origin/main...HEAD  # must be empty
      ```

      `A..B` compares tip to tip, so everything `main` gained after you branched renders as deletions *you* appear to be making; two dots are right only in the instant after the reset and wrong the moment a parallel session merges — which is exactly the situation this step exists for. `A...B` diffs from the fork point and reproduces what GitHub shows on the PR. Run the deletion line even when the stat looks fine: a branch whose *tree* is stale (a `git reset --soft`, or an old worktree committed with `git add -A`) is still a clean fast-forward reporting 0 commits behind, and the push then replaces `main`'s tree wholesale. Measured: one such PR deleted a 322-line client-facing file while describing itself as a copy fix. This is the one command that sees it.
    - If uncommitted work is on `main`, create a feature branch first: `git checkout -b feat/sN-description`. With a dated handoff name, use its short name instead of `sN`, here and in the PR title

21. **Push and create PR:**
    ```bash
    git push -u origin <branch-name>
    gh pr create --title "feat(sN): <summary>" --body "<PR body with summary + test plan>"
    ```
    - PR body should include: summary bullets, test plan checklist, line/file counts
    - If the session had no code changes (docs-only), use `docs(sN):` prefix instead of `feat(sN):`

22. **Review + auto-merge for docs-only handoff PRs.** When the PR is purely docs from this skill (handoff doc + next-prompt + maybe a sessions_archive/MEMORY.md edit, no code/tests/deploy), default to: review-with-agent → fix findings → squash-merge. Don't wait for the user to ask. The handoff PR has narrow scope and stalls the loop if it sits open between sessions.

    a. **Launch a review agent** scoped lighter than code review:
       - **Factual accuracy** — cited PR numbers, commit SHAs, issue numbers, tracker IDs all resolve (`gh pr view`, `gh issue view`, `git log <sha> -1`)
       - **Dead-reference check** — every file path / line number / handoff filename mentioned must resolve in current main, OR be explicitly annotated as living on a non-main branch with a `git show <branch>:<path>` recipe. Common trap: predecessor handoff files written on a wip branch that never merged
       - **Internal consistency** — handoff and next-prompt agree on session number or dated name, predecessor refs, branch names, what's done vs deferred
       - **Self-contained next-prompt** — receiver can cold-start; no "see above" or unresolved references
       - **Naming convention** — if `b`/`c` suffix used for parallel-session collision, confirm precedent matches and self-references use the suffixed filename

       Use `voltagent-qa-sec:code-reviewer` (or equivalent code-review agent). Request a <250-word report. Surface only HIGH/MEDIUM findings.

    b. **Address findings** via Edit tool. Common patterns:
       - Predecessor refs to files on a wip branch → annotate with `git show <branch>:<path>` recipe (don't delete the reference; the receiver may want to read it)
       - Self-reference bugs (`session_NNN_handoff.md (this)` where the actual filename includes a `b`/`c` suffix)
       - `module.py:NNN` line numbers drift fast — verify against current main or drop the line number

    c. **Refresh the PR body** if findings meaningfully changed the story (note the review-agent pass + what was fixed).

    d. **Squash-merge**: `gh pr merge <N> --squash --delete-branch`. If `--delete-branch` fails with "main is already used by worktree at..." (common when running from a worktree that has main checked out elsewhere), the merge still succeeded — clean up the remote ref via `gh api -X DELETE repos/<owner>/<repo>/git/refs/heads/<branch>`.

    e. **Sync local main** if possible (`git checkout main && git pull`). Skip silently if the current worktree can't switch (branch checked out elsewhere). Note merge in the final summary table.

    **For non-docs-only PRs** (any code/tests/deploy mixed in): default to leaving the PR open for human review. Only merge if user explicitly asks. Project memory may add a "always run code-reviewer pass before merging PRs" rule — apply that for code PRs.
