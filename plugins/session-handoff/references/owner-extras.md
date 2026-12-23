# Owner's extras

Standing preferences of the skill's author. Each one applies only when its tool
or folder is present, so on another machine most of them are skipped. When one
does apply, it is part of the run, and the final table says "ran" or
"skipped: reason" for it. "Installed" means the skill is in this session's skill
list, or its folder is under `~/.claude/skills/` or `~/.claude/plugins/cache/`.

| Preference | Applies when | Detail |
|---|---|---|
| Every session with real findings gets a plain-English HTML explainer page, built with the `show-and-tell` skill, before the chat recap. A chat recap does not replace it. | the `show-and-tell` skill is installed | `recap.md`, step 30a |
| Questions for the owner go on a page they can tick, built with the `promptback` skill, with a button that copies the answers back. They are not left as a list in the handoff. | the `promptback` skill is installed | `owner-decisions.md` |
| Every session writes a usage record (tokens, models, review findings) to `~/.claude/usage-tracking/`. The preferred generator is a fork of `cctime`, called by its full path. | that folder exists | `usage-record.md` |
| Skills used in the session are improved from what the session showed, after comparing the installed copy with its source. | any skill was used | `improve-skills.md` |
| The next prompt is always prepared or refreshed when there is any next work. | always | `next-prompt.md` |
| Handoff labels for external codes are checked against a source, never remembered. | always | `label-audit.md` |
