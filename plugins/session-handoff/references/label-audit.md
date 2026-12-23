# Label audit (Phase 0)

### Phase 0: Label audit (loose mode, blocking-with-escape-hatch)

Before emitting any handoff doc that contains code → human-label tables (e.g.
`OK — Approved in full` CRM status codes, HTTP-status legends, enum
descriptions), run the label audit. This is the **author-side gate** that
prevents the "predecessor handoff fabricates semantic labels" failure mode
(a label remembered instead of looked up, then copied into the next document).

**Run it on the drafted handoff and next prompt, before you push.** Step 5 in `SKILL.md` runs it for you.

```bash
# Resolve the bundled script across ALL THREE roots. A plugin install creates neither
# of the first two: CLAUDE_PLUGIN_ROOT is often unset in the shell a step runs in, and
# ~/.claude/skills/session-handoff/ does not exist. Checking only two silently skipped
# this audit on every plugin-scope machine.
LABEL_AUDIT="${CLAUDE_PLUGIN_ROOT:+${CLAUDE_PLUGIN_ROOT}/scripts/label_audit.py}"
[ -f "$LABEL_AUDIT" ] || LABEL_AUDIT="$HOME/.claude/skills/session-handoff/scripts/label_audit.py"
[ -f "$LABEL_AUDIT" ] || LABEL_AUDIT="$(find -L "$HOME/.claude/plugins/cache" -mindepth 5 -maxdepth 5 \
    -path '*/session-handoff/*/scripts/label_audit.py' 2>/dev/null \
  | awk -F/ '{print $(NF-2)"\t"$0}' | sort -V -k1,1 | tail -1 | cut -f2-)"

python3 "$LABEL_AUDIT" docs/handoffs/session_N_handoff.md
```

If the script resolves at neither location, log "label audit: not found — tried
&lt;both paths&gt; — labels unverified" in the handoff doc and continue — never block the
handoff on missing tooling. Say "not found" (what you observed), not "not installed"
(what you inferred); see the naming rule in step 24.

**Behavior:**

- **Exit 0 (clean)** — no code-legend rows detected, OR every flagged row
  carries an inline tag. Continue.
- **Exit 1 (blocking — untagged rows)** — print the offending rows, then
  fix one of these ways before continuing:
  - Add `[verified: <repo-relative-path>:<line>]` after the description for
    every row whose label has been confirmed against an authoritative source
    (vendor doc, INFORMATION_SCHEMA, internal data dictionary derived from
    real probes). Cite the file + line that contains the verification.
  - Add `[HYPOTHESIS]` after the description for any row whose label is a
    guess, so the receiving session knows to re-probe.
  - If the table is a retrospective reference (e.g., quoting an old
    fabricated table to explain why the new system exists) and re-tagging is
    onerous, set frontmatter `label-audit-skipped: <reason>` to bypass.
- **Exit 2 (skipped via frontmatter)** — print the skip reason; the
  receiving session sees it and knows to treat ALL labels in this doc as
  unverified.

**The escape hatch is a load-bearing feature**, not a workaround. False
positives (e.g., a git-commit-hash table with 3-letter codes) cost 30s of
human ack to bypass; false negatives cost a fabricated label shipping to a
client. The asymmetry is by design.

**But keep the escape hatch RARE, or it stops meaning anything.** A frontmatter
skip waives the whole file, so a document that reaches for it to clear one
nuisance table also waives the real code legend eight sections down. That is
why §7's own severity column — `P0`/`P1`/`P2`/`P3`, `HIGH`/`MEDIUM`/`LOW`,
`SEV1` — is **exempt in the scanner** rather than left to the hatch: those are
grades the author assigned to their own findings, so there is no external
system to fabricate against, the row's description IS the claim, and the
disposition column already cites where it was fixed. Before this exemption the
skill's own prescribed handoff shape blocked every time (2026-08-07), which
taught authors to skip the file by reflex. **If you find yourself using the
hatch routinely, the pattern belongs in the scanner — say so rather than
normalising the waiver.**

**Run the same scanner against any next-session prompts you write in
Phase 3** (`session_N+1_prompt.md`, parallel prompts) — the receiving
session is downstream of these too.
