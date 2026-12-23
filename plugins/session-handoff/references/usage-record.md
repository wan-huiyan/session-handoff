# Session usage record (steps 24c and 24d)

24c. **Persist session usage metrics** — archive this session's cctime output as a structured
    record under `~/.claude/usage-tracking/` for cross-session analytics (Karpathy-style usage tracking).

    **THIS STEP OVERWRITES `$OUT.json` AND `$OUT.md`, AND STEP 24d'S WORK LIVES IN BOTH.**
    Every write below is `>`, not `>>`, so a refresh replaces the file wholesale and nothing
    warns you. The record afterwards looks complete — tokens, models, transcript counts all
    present — it simply has no `review_findings` in it, and the cross-session roll-up those
    findings exist for is gone. This is not a hypothetical re-run: the sanity-check further
    down this step tells you to "redirect its output over the fork's files", and the numbers
    keep moving as a session continues, so refreshing near the end is the normal thing to do.
    Observed 2026-08-07 — a session refreshed its record to pick up later subagents and wiped
    **fifteen merged review findings**, caught only by listing the JSON's top-level keys
    afterwards. **Order: 24c first, then 24d, never the reverse. If you re-run 24c after 24d,
    24d must be re-applied.** The fence carries the JSON half across automatically; the
    Markdown half you re-append by hand (see below).

    **Canonical generator is the cctime FORK, invoked BY ABSOLUTE PATH** (not the bare
    `cctime` name — see the name-collision warning below):

    ```bash
    SID="${CLAUDE_CODE_SESSION_ID:?session id required}"
    OUT="$HOME/.claude/usage-tracking/$(date -u +%Y-%m-%d)_${SID:0:8}_<project-short>"
    CCTIME_FORK="$HOME/.claude/tools/cctime-fork/dist/index.js"

    # Keep the pre-refresh record so step 24d's merged fields survive this overwrite.
    # `-s`, not `-f`: a 0-byte record from a failed earlier run must not replace a good
    # .prev, which is what would then be carried forward.
    [ -s "$OUT.json" ] && cp "$OUT.json" "$OUT.json.prev"

    if [ -f "$CCTIME_FORK" ]; then
      node "$CCTIME_FORK" --session "$SID" --json > "$OUT.json"   # canonical record
      node "$CCTIME_FORK" --session "$SID"        > "$OUT.md"     # human-readable companion
    else
      # Fork not present → in-skill recompute (same message.id dedup + recursive
      # subagent accounting as the fork; tokens only, no cost math).
      # Resolve the bundled script — plugin install first, then git-clone install:
      # Three roots, as everywhere else — a plugin install creates neither of the first two.
      SM="${CLAUDE_PLUGIN_ROOT:+${CLAUDE_PLUGIN_ROOT}/scripts/session_metrics.py}"
      [ -f "$SM" ] || SM="$HOME/.claude/skills/session-handoff/scripts/session_metrics.py"
      # Self-contained third root: $FOS belongs to step 24's fence, and fences do not
      # reliably share a shell.
      [ -f "$SM" ] || SM="$(find -L "$HOME/.claude/plugins/cache" -mindepth 5 -maxdepth 5 \
          -path '*/session-handoff/*/scripts/session_metrics.py' 2>/dev/null \
        | awk -F/ '{print $(NF-2)"\t"$0}' | sort -V -k1,1 | tail -1 | cut -f2-)"

      # GUARD BEFORE REDIRECTING. `> "$OUT.json"` creates and truncates the file before
      # python3 is even exec'd, so an unguarded call leaves a 0-byte record behind that
      # reads as a written record to anything scanning the directory later.
      if [ -n "$SM" ] && [ -f "$SM" ]; then
        python3 "$SM" --session "$SID" --project=<slug-with-leading-dash> --json > "$OUT.json"
        python3 "$SM" --session "$SID" --project=<slug-with-leading-dash> --print-summary > "$OUT.md"
      else
        echo "session metrics: not found — tried \$CLAUDE_PLUGIN_ROOT/scripts/," \
             "\$HOME/.claude/skills/session-handoff/scripts/, and the plugin cache." \
             "No usage record written; report the step as skipped."
      fi
    fi

    # Carry 24d's fields across the overwrite, then PRINT THE TOP-LEVEL KEYS. The print
    # is the verification, not a comment: if a review panel ran this session, that list
    # MUST contain review_findings and review_summary. If it does not, 24d's merge is
    # gone — re-apply it before you report the record written.
    if [ -s "$OUT.json" ]; then
      python3 - "$OUT.json" <<'PY'
    import json, os, sys
    p = sys.argv[1]; prev = p + ".prev"
    d = json.load(open(p))
    if os.path.exists(prev) and os.path.getsize(prev):
        old = json.load(open(prev))
        d.update({k: old[k] for k in ("review_findings", "review_summary") if k in old})
        json.dump(d, open(p, "w"), indent=2)
        os.remove(prev)
    print("top-level keys:", sorted(d))
    PY
    fi
    ```

    **The Markdown companion has no such carry.** 24d appends its findings table to
    `$OUT.md` with `cat >>`; this step's `>` deletes it and there is nothing to recover it
    from. After any 24c refresh, re-run 24d's `cat >> "$OUT.md"` block. Then read the two
    files rather than the exit status — a round trip is the only proof the fields are
    actually there.

    **CRITICAL — invoke the fork by PATH, never the bare `cctime`.** The fork's
    `package.json` keeps the upstream package name `@dioptx/cctime`, so the global
    `cctime` symlink is *ambiguous and unstable*: a `npm link` from the fork points it at
    the fork, but any later `npm install -g @dioptx/cctime` (or a fresh machine) silently
    clobbers it back to the **broken upstream**, and `cctime -V` reports `1.0.0` either way
    so you can't tell them apart. Calling `node ~/.claude/tools/cctime-fork/dist/index.js`
    sidesteps the symlink entirely and is deterministic. (This is the
    `cctime-record-main-loop-inflated-by-stale-binary` failure mode — a stale-upstream
    binary inflates main-loop cost ~1.8–2× via streaming-partial double-count, and the
    wrong number is baked into the stored JSON.)

    Why the fork at all: upstream (a) misattributes overnight-idle gaps to "Claude
    thinking" (background-agent completion events during sleep classified as assistant
    work), and (b) under-counts subagent tokens. Both are fixed in
    [`wan-huiyan/cctime`](https://github.com/wan-huiyan/cctime) (PRs to upstream pending).

    **One-time fork setup** (only if `~/.claude/tools/cctime-fork/dist/index.js` is absent):
    ```bash
    git clone --depth 1 https://github.com/wan-huiyan/cctime ~/.claude/tools/cctime-fork
    cd ~/.claude/tools/cctime-fork && npm install && npm run build
    # No `npm link` needed — the skill calls dist/index.js by path.
    ```

    Sanity check: on a session with an overnight gap, the fork reports "Xh away" as a
    separate top-line beside "active"; upstream merges it into "Claude thinking" at ~98%.

    **Fallback (`session_metrics.py`)** — if cctime isn't installed or the fork isn't available,
    use the bundled Python recompute (resolve the path plugin-first, as above):

    ```bash
    SM="${CLAUDE_PLUGIN_ROOT:+${CLAUDE_PLUGIN_ROOT}/scripts/session_metrics.py}"
    [ -f "$SM" ] || SM="$HOME/.claude/skills/session-handoff/scripts/session_metrics.py"
    [ -f "$SM" ] || SM="$(find -L "$HOME/.claude/plugins/cache" -mindepth 5 -maxdepth 5 \
        -path '*/session-handoff/*/scripts/session_metrics.py' 2>/dev/null \
      | awk -F/ '{print $(NF-2)"\t"$0}' | sort -V -k1,1 | tail -1 | cut -f2-)"
    if [ -f "$SM" ]; then
      python3 "$SM" --session "$SID" --project=<slug-with-leading-dash> --print-summary
    else
      echo "session metrics: not found — tried all three roots"
    fi
    ```

    This script dedupes tokens by `message.id` (whole-file, keeping the max-output chunk) and
    sums main + recursively-discovered subagent JSONLs — the same accounting rules as the fork.
    Tokens only: it does no time/idle-gap analysis and **no cost math** (pricing constants go
    stale; cost estimation is delegated to the cctime fork / token-torch). Slower than cctime,
    but works without it.

    **Subagent token/cost accounting — VERIFY the record, don't trust the fix claims.** Both tools
    were patched 2026-05-29 (fork + `session_metrics.py`, agreeing on the reference session's 17
    transcripts), BUT on 2026-07-16 the fork STILL wrote `enhancedStats.subagent: 0` /
    main-only cost on a session whose only subagents were 82 workflow transcripts (recorded cost
    ~30% of the true total). So after 24c writes the record, ALWAYS sanity-check
    `find <session>/subagents -name 'agent-*.jsonl' | wc -l` (recursive) against it; if transcripts
    exist but subagent spend ≈ 0, re-run the bundled `session_metrics.py` (recursive, produced the correct total)
    and redirect its output over the fork's files so the canonical record is the complete one.
    **That redirect is the overwrite warned about at the top of this step** — it destroys any
    24d merge already in the files, so do it through the same carry-then-print-keys fence, and
    re-append 24d's Markdown table afterwards.
    **Unit-mismatch variant (2026-07-23, same failure family, non-zero this time):** the fork's
    scalar `enhancedStats.subagent` can be non-zero yet ~2× off the itemized truth (1.07M vs a
    workflow's self-reported 2.44M; `session_metrics.py` itemized subagent output 514k + cache
    fields) — the scalar's UNIT is not the itemized sum, so "non-zero" does NOT clear the check.
    Same resolution: the token-itemized `session_metrics.py` record wins; note the fork figure in
    `cost_note`. Three
    traps — relevant if you write your own recompute:
    - **Nesting:** Workflow subagents live one level deeper than foreground ones —
      `<session>/subagents/agent-*.jsonl` (foreground) vs
      `<session>/subagents/workflows/wf_<runid>/agent-*.jsonl` (workflow). RECURSE; a flat
      `glob("agent-*.jsonl")` misses the fleet (tens of % of true cost).
    - **Per-message dedup must keep the HIGHEST-output chunk, not the first.** Streaming chunks share
      a message.id/requestId; the first carries full input/cache but output_tokens≈0, so first-wins
      under-counts OUTPUT ~8x.
    - **Dedup each request ONCE across the whole file, not just consecutive chunks.** An
      order-preserving dedup that flushes its group on every non-assistant row (the cctime parser's
      `deduplicateAssistant`) re-counts a request key that recurs across tool-result boundaries,
      inflating subagent input/cache ~50%. cctime's NEW subagent path uses a whole-file dedup
      (`src/subagents.ts`) instead of routing subagent files through the parser. (The main-loop path
      still uses the order-preserving parser — its over-count is a minor ~1-3% and is left alone
      because phase/time analysis needs message order.)
    See skill `claude-code-workflow-subagent-tokens-nested-undercount`.

    **Heads-up — the bundled `session_metrics.py` prints to stdout only** and never writes files
    on its own, so it cannot clobber the cctime outputs. To persist the record, redirect its
    `--json` output to `$OUT.json` and its `--print-summary` output to `$OUT.md` as shown in the
    step-24c snippet above. Its record is tokens-only (no `$` figures) — if you need cost in the
    archived record, install the cctime fork.

    The step writes a pair of files: `<date>_<8-char-session-id>_<project>.{json,md}`. The JSON is the
    canonical record (schema versioned, accumulatable via `jq -s` across sessions); the Markdown
    is a human-readable companion. See `~/.claude/usage-tracking/README.md` for schema, methodology,
    and cross-session query patterns.

    **Wire behavior:**
    - If `~/.claude/usage-tracking/README.md` doesn't exist, the script doesn't create it — surface
      to the user that they should set up the tracking folder once.
    - If neither cctime nor `session_metrics.py` resolves, log "session metrics: not found — tried &lt;paths&gt;"
      and continue.
    - If both main and subagent JSONLs are missing for the session, skip silently — likely a
      session that didn't go through the regular Claude Code transcript flow.
    - On the FIRST run after a Claude Code update, sanity-check cctime against the Anthropic
      billing dashboard — pricing constants may have moved.
    - **NEW-MODEL sessions** (model id absent from the cctime fork's rate table — grep the fork's
      `dist/index.js` for it): the bundled `session_metrics.py` recompute emits tokens only, so its
      record has no dollars to diverge — but the fork's dollar figure is unreliable when the model
      is unpriced (2026-07-23 `claude-fable-5` instance: dollar figures diverged >2× while token
      counts agreed). Keep the tokens-only `session_metrics.py` record canonical with a `cost_note`,
      recompute dollars when rates are pinned — do NOT keep-the-low.
      See `cctime-record-main-loop-inflated-by-stale-binary` (new-model variant).

24d. **Augment the usage record with review findings** (only when a review panel / code-review
    agent ran this session — same trigger as handoff §7). The cost/token record from 24c answers
    "what did this session cost"; this block answers "what did the review gate **catch**, and which
    perspective caught it" — so accumulating `$OUT.json` across sessions (`jq -s`) reveals, e.g.,
    which reviewer persona/speciality reliably finds which bug class, and the panel's true hit rate.
    Merge a `review_findings` array into the auto-written JSON and append a section to the `.md`.
    Pull from the review report's Action Items + `integration_log.jsonl` — do NOT hand-reconstruct.

    **This step runs AFTER 24c, and 24c must not be run again without re-applying it.** 24c
    writes both files with `>` and will silently replace everything below. If you refresh the
    metrics for any reason, come back here and re-merge.

    ```bash
    # One object per finding the panel RAISED (fixed + documented + rejected).
    python3 - "$OUT.json" <<'PY'
    import json, sys
    p = sys.argv[1]
    d = json.load(open(p))
    d["review_findings"] = [
      # severity: P0|P1|P2|P3 · disposition: fixed|documented|rejected|deferred
      {"severity": "P1",
       "finding": "Client .j2 rendered new negative phrases as 'inconclusive' — contradicted headline",
       "reviewer_persona": "Correctness Hawk",
       "reviewer_speciality": "voltagent-qa-sec:code-reviewer",
       "disposition": "fixed", "ref": "7ae73a0", "epistemic_label": "[VERIFIED]"},
      # ... one row per finding ...
    ]
    # roll-up so cross-session jq stays cheap
    from collections import Counter
    sev = Counter(f["severity"] for f in d["review_findings"])
    disp = Counter(f["disposition"] for f in d["review_findings"])
    d["review_summary"] = {"panel_ran": True, "n_findings": len(d["review_findings"]),
                           "by_severity": dict(sev), "by_disposition": dict(disp),
                           "review_report": "docs/reviews/<dir>/review_panel_report.md"}
    json.dump(d, open(p, "w"), indent=2)
    print("review_findings merged:", d["review_summary"])
    PY
    # human-readable companion — append the same table that's in handoff §7
    cat >> "$OUT.md" <<'MD'

## Review findings (this session)
| Severity | Finding | Caught by (persona · speciality) | Disposition |
|---|---|---|---|
| P1 | … | Correctness Hawk · voltagent-qa-sec:code-reviewer | Fixed `7ae73a0` |
MD
    ```

    - If 24c wrote nothing (metrics tooling absent / no transcript), still record the findings:
      write a minimal `$OUT.json` containing just `review_summary` + `review_findings` so the audit
      trail isn't lost when the cost half is unavailable.
    - If NO review ran, set `"review_summary": {"panel_ran": false}` (or omit) — never fabricate findings.
    - Keep `severity`, `reviewer_persona`, `reviewer_speciality`, `disposition` as the stable keys
      (the cross-session query contract); add free-form fields freely.
    - **Verify by reading the file back, after this step and after any 24c re-run** —
      `python3 -c 'import json,sys; print(sorted(json.load(open(sys.argv[1]))))' "$OUT.json"`.
      `review_findings` and `review_summary` must both be in the printed list, and
      `grep -c '^## Review findings' "$OUT.md"` must be 1. The merge script's own
      "review_findings merged: …" line proves what it wrote, not what is still on disk.
