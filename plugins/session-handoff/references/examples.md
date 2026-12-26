# Anti-patterns, tips and a worked example

## Anti-patterns

- **Don't concatenate handoff docs** — the value of consolidation is resolving conflicts and surfacing gaps, not appending
- **Don't assume handoff docs are current** — check git/PR status for every claim
- **Don't keep resolved decisions as open** — clutters the decision queue
- **Don't hardcode test counts or line counts** — they go stale immediately; use "as of PR #N" instead
- **Don't skip the lessons scan** — debugging patterns are the most valuable long-term knowledge
- **Don't write "see above" in next-session prompts** — they must be paste-ready with full context
- **Don't refer to the next-session prompt only by nickname.** "The S386 prompt", "the next-session
  prompt", "see the handoff" — none of these is openable. The user's next action is to paste a path
  into a fresh session; if your summary doesn't contain that path in a selectable block, you have
  made them grep `docs/handoffs/` for a filename you already knew. **Naming a prompt is not
  delivering it** (step 26a)

## Tips

- Start with git log to see what happened. Take times from it too, not from memory
- Check reference files and architectural decisions for staleness
- If the session had a critical bug, add it to project CLAUDE.md (not just lessons)
- The next session prompt should be paste-ready — include all context needed to start immediately
- After consolidation, archive older handoff docs to reduce clutter
- The consolidated plan is a living document — update it when new sessions complete

## Example output

A completed handoff produces this structure:

```
docs/handoffs/
  session_12_handoff.md      # What happened, what remains
  session_13_prompt.md       # Primary next-session prompt
  session_13b_auth_cleanup_prompt.md  # Parallel stream (zero file overlap)

docs/plans/
  future_sessions_plan.md    # (if Phase 5 ran) single source of truth
```

Parallel prompt example (`session_13b_auth_cleanup_prompt.md`):
```markdown
# Session 13b — Auth Token Cleanup (Parallel)
**Branch:** `feat/s13b-auth-cleanup` (from main after PR #15 merge)

## Parallel session
S13 (rate limiting) runs on `feat/s13-rate-limiting`.
**No file overlap** — this session touches `auth/tokens/` only;
S13 touches `middleware/` + `config/`.
```

Handoff doc sections:

```markdown
# Session 12 Handoff — Add user authentication flow

## Completed
- [x] OAuth2 integration (PR #15, 3 commits)
- [x] Token refresh middleware (42 tests pass)

## Remaining (prioritised)
1. **Rate limiting** — needs Redis config (ADR-0008)
2. **Session expiry UI** — stale mock data in fixtures

## Blockers & Open Issues
- **Redis not provisioned** — rate limiting blocked until infra team sets up Redis (asked in #ops-requests)
- **CI flake on auth tests** — intermittent timeout in `test_token_refresh`, not related to our changes

## Key Decisions
| Decision | Resolution | Rationale |
|---|---|---|
| Token storage | httpOnly cookies | XSS protection vs localStorage |

## Review findings (panel ran — PR #15)
| Severity | Finding | Caught by (persona · speciality) | Disposition |
|---|---|---|---|
| P1 | Token refresh race under concurrent requests | Correctness Hawk · `voltagent-qa-sec:code-reviewer` | Fixed `a1b2c3d` |
| P2 | Error messages leak the auth provider name | Security Auditor · `voltagent-qa-sec:security-auditor` | Fixed `a1b2c3d` |
| P3 | Suggest extracting the cookie helper | Architecture Critic · `voltagent-qa-sec:architect-reviewer` | Deferred (backlog #31) |

## Branch Status
- `feature/auth-flow` — 4 commits ahead of main, ready for PR
```

Decision supersession example (from consolidated plan):

```markdown
## Decision Queue

1. **Should we add WebSocket support?** — OPEN, blocked on load testing results
2. ~~**Defer rate limiting?**~~ RESOLVED (Session 8). Implemented in PR #22 after abuse incident.
3. ~~**localStorage for tokens?**~~ SUPERSEDED (Session 5 reversed Session 3). httpOnly cookies chosen for XSS protection.
```

**When any queue entry is the OWNER's rather than a future session's, the entry
points at the tickable page instead of restating the question** (step 17b):

```markdown
## Decision Queue

1. **Four shape decisions — waiting on the owner's ticks.**
   `docs/deliverables/<report>.html` — tick on the page, hit "Copy my decisions as
   a prompt", paste the result back. The page carries the case for and against each
   one; do not re-ask them here, or the answer lands in two places.
2. **Should we add WebSocket support?** — OPEN, a future session's to settle.
```
