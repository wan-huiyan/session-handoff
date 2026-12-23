# Follow-up items as GitHub issues

#### Emitting follow-up items as GitHub issues

This is the issue-filing half of step 13. The future-to-do plan's whole job is
preserving context across sessions — but a follow-up that lives only as plan
prose decays into a stale TODO, because the next session has no actionable
breadcrumb. Filing each follow-up as a GitHub issue closes that loop.

**Which items to emit:** the *new* follow-up items this session discovered and is
*not* completing now — whatever the plan calls them (`Next steps`, `Follow-ups`,
`Deferred`, `Open questions`). Skip items already marked DONE and items already
tracked by an existing issue.

**Default behavior — dry-run preview.** Do NOT file issues silently. For each
follow-up item, draft a `gh issue create` payload and show the user the full
command(s) for inspection first:

```bash
gh issue create \
  --repo <owner>/<name> \
  --title "<concise follow-up title>" \
  --body "<why this matters + origin session/PR + file pointers>" \
  --label "follow-up"        # optional — only if the label already exists in the repo
```

Present all drafted commands as one batch, then let the user approve, edit, or
skip individual items. Run the approved `gh issue create` commands only after the
user confirms. (If the user has explicitly asked for autonomous operation, you
may file directly — but the dry-run preview is the default.)

**Target repo resolution:**
- If the user named a repo, use it (`--repo owner/name`).
- Otherwise auto-detect from the current git remote:
  `gh repo view --json nameWithOwner -q .nameWithOwner` (falls back to parsing
  `git remote get-url origin`).
- If neither resolves, skip issue emission — leave the items as plan text and
  note "issue emission skipped: no target repo" in the handoff doc.

**De-duplicate before filing.** For each drafted title, search the target repo's
open issues so re-running the handoff on the same plan doesn't double-file:

```bash
gh issue list --repo <owner>/<name> --state open --search "<title keywords>" \
  --json number,title
```

If a clear title match exists, drop that item from the batch and reference the
existing issue number in the plan instead of filing a duplicate.

**After filing:** annotate the corresponding plan item with its issue number
(e.g. `- [ ] Track 2 engagement-width follow-up — #201`) so the plan and the
issue tracker stay linked.

**Graceful degradation:** if `gh` is not installed or not authenticated, skip
issue emission, keep the follow-up items as plan text, and note "issue emission
skipped: gh unavailable" in the handoff doc — never block the handoff on it.
