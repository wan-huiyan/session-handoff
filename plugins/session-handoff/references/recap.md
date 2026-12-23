# Explainer page and chat recap (Phase 6)

### Phase 6: User-facing recap — a `show-and-tell` page, then the chat summary

After Phases 0-5 produce the persisted artefacts (handoff doc + buckets + PR),
deliver a **separate, user-facing explanation** of what the session actually did.
This is for the human, not for Claude: handoff docs are written for *a future
session* (dense, technical, complete), and the person reading needs a different
register — what changed, why it matters, what they should check themselves.

30a. **Build a `show-and-tell` page — REQUIRED on any session with substantive
     findings, and it comes BEFORE the chat recap.**

    Standing instruction from the owner, 2026-08-07: *"please make sure for all
    sessions running in this repo, using show and tell to explain a session's
    work is always part of the session-handoff ritual."*

    A chat recap scrolls away and cannot be re-read next week; a handoff doc is
    written in a register the owner has explicitly asked us not to use on him.
    The `show-and-tell` skill produces the third thing: a self-contained HTML
    explainer in plain English, built on one everyday metaphor, with the real
    numbers beside each plain claim, an engineer's-note layer so technical
    readers are not shortchanged, a foregrounded limits box, and a bundled
    fact-verifier that checks every claim back against the source documents.

    - **Load the `show-and-tell` skill and follow it** — do not hand-roll a
      "summary page", which is how the honesty box and the fact-verifier get
      dropped.
    - **Commit it to `docs/deliverables/`** (bucket 7) and register it as an
      artifact in the project tracker, like any other deliverable.
    - **If the session also ends in owner decisions**, put the `promptback`
      widgets INSIDE this page under each question's own context (step 17b) —
      not in a second document.
    - **Run its fact-verifier before shipping.** A plain-English translation is
      exactly where a number drifts: the whole point is re-wording, and re-wording
      is when "9.58 km" quietly becomes "under 10 km" becomes "about 8".

    **Skip only when the session produced nothing a non-specialist would care
    about** — pure repo hygiene, a one-line revert, tracker reconciliation. Then
    say so in one line rather than manufacturing a page.

31-35 below are the CHAT recap, which still happens: the page is what the owner
keeps, the chat is what they read before closing the session. Where the session
shipped user-visible product changes, keep the chat recap framed as "shipped
change → what you'll see"; where it shipped findings rather than features, let
the chat recap be short and point at the page.

31. **Structure the recap as "shipped change → user-visible effect"**, one
    section per merged PR or material change. Skip purely internal work
    (tracker entries, repo hygiene, doc-only PRs) — those don't surface to
    the user.

    For each change, write 2-4 lines covering:
    - **Where to look** (which page / route / drawer / report)
    - **Before vs. after**, framed in what the user actually perceived (not
      class names, not SQL — what they SAW)
    - Optional: any caveat (e.g. "no visible change but cleaner codebase")

32. **Group by venue, not by PR**, when multiple PRs land on the same page.
    If three PRs all changed `/drivers`, write one `/drivers` recap section
    summarising the net visible delta — not three sequential sections that
    force the user to mentally compose.

33. **Mention the baker / pipeline run if you ran one.** "Baked payload
    refreshed on `<job-name>` — the new labels are live now, not waiting
    for the nightly bake." This closes the loop on "did the change
    actually reach my eyes" — without it, the user wonders whether they're
    looking at fresh data.

34. **Flag pre-existing failures as pre-existing.** If a test failed both
    before and after your work, say so explicitly in the recap. Otherwise
    the user assumes you introduced it.

35. **Skip the recap when the work is purely internal.** If the session was
    e.g. memory-hygiene + skill edits + tracker reconciliation with zero
    product-visible changes, just say so in one line: "Session was
    internal-only — no live-dashboard impact." Don't manufacture user-
    facing prose for backend hygiene.

**Template** (use as scaffolding; collapse sections that don't apply):

```markdown
## 🌐 What you'll see in the live dashboard

### <Venue 1, e.g. `/drivers` chevron — `Days Since FAFSA` row>
- **Before:** <what the user used to see>
- **After:** <what the user sees now>
- <optional caveat>

### <Venue 2 — group multiple related PRs on the same page together>
...

### Baker / pipeline run *(only if you ran one)*
<job name> succeeded — <what's now live without waiting>.

### Notes
- <pre-existing failures you verified weren't introduced>
- <anything the user should sanity-check themselves>
```

**Anti-patterns for the recap:**

- ❌ Listing PR numbers + commit SHAs as the structure (that's the handoff doc's job)
- ❌ Quoting class names, function names, or SQL — user doesn't care
- ❌ "We shipped 4 PRs" with no per-PR what-they'll-see — useless
- ❌ Skipping the baker / pipeline run note when one was triggered
- ❌ Manufacturing user-visible prose for internal-only sessions

**Good signal:** the recap reads like release notes for someone who didn't
follow the session — not like a status update for someone who did.
