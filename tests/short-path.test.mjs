/**
 * The short path has to be found first and stay short, and the names, the start-up
 * hook and the path check have to agree. The size limits keep SKILL.md from growing
 * back: move text to references/ instead of raising them.
 */
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN = resolve(dirname(fileURLToPath(import.meta.url)), "..", "plugins/session-handoff");
const core = readFileSync(join(PLUGIN, "SKILL.md"), "utf-8");
const frontmatter = core.match(/^---\n([\s\S]*?)\n---/)[1];
const description = frontmatter.match(/^description: "(.*)"$/m)?.[1] ?? "";
const section = (start, end) => core.slice(core.indexOf(start), core.indexOf(end));
const shortPath = section("## Short path", "## How to run it");

// As in closing-scripts.test.mjs: a fixture must never inherit GIT_DIR from a hook.
const ENV = {
  ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_"))),
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_TEMPLATE_DIR: "",
};
let TMP;
before(() => { TMP = mkdtempSync(join(tmpdir(), "short-path-")); });
after(() => { if (TMP) rmSync(TMP, { recursive: true, force: true }); });

function git(cwd, ...args) {
  const r = spawnSync("git", args, { cwd, env: ENV, encoding: "utf-8" });
  assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
}

function newRepo(name) {
  const repo = join(TMP, name);
  mkdirSync(join(repo, "docs/handoffs"), { recursive: true });
  git(repo, "init", "-q", "-b", "main");
  git(repo, "config", "user.email", "t@e.st");
  git(repo, "config", "user.name", "t");
  writeFileSync(join(repo, "app.py"), "print(1)\n");
  git(repo, "add", "app.py");
  git(repo, "commit", "-qm", "seed");
  return repo;
}

const py = (script, args, options) =>
  spawnSync("python3", [join(PLUGIN, "scripts", script), ...args], { env: ENV, encoding: "utf-8", ...options });

describe("SKILL.md size and description", () => {
  it("SKILL.md is at most 11,717 bytes", () => {
    assert.ok(Buffer.byteLength(core) <= 11717, `${Buffer.byteLength(core)} bytes`);
  });

  it("the description is at most 450 characters and keeps the words people type", () => {
    assert.ok(description.length > 0 && description.length <= 450, `${description.length} characters`);
    const typed = ["wrap up", "hand over", "write handoff", "create handoff", "session handoff",
      "end of session", "consolidate", "what's the current state", "start here document", "usage limit"];
    assert.deepEqual(typed.filter((t) => !description.includes(t)), []);
  });

  it("has no triggers list: Claude Code ignores that field", () => {
    assert.doesNotMatch(frontmatter, /^triggers:/m);
  });
});

describe("the short path", () => {
  it("comes before step 1 and has under 20 lines of text", () => {
    assert.ok(shortPath.length > 0, "no short path section");
    assert.ok(core.indexOf("## Short path") < core.indexOf("## 1."));
    const lines = shortPath.split("\n").filter((l) => l.trim());
    assert.ok(lines.length < 20, `${lines.length} lines`);
  });

  it("names every item of the handoff's list, so none is dropped silently", () => {
    const numbers = (text) => [...new Set(text.match(/\b\d\b/g))].sort();
    const items = section("## 2. Write", "## 3. Write").match(/^\d(?=\. )/gm);
    const order = shortPath.match(/from step 2's list items (.*)/)?.[1];
    assert.ok(items?.length >= 7 && order, "the list or the short path's order is gone");
    assert.deepEqual(numbers(order), [...items].sort());
  });

  it("a note still being written says so in its first line", () => {
    assert.match(shortPath, /its first line is\s+`In progress since/);
  });

  it("its commit command commits the note and leaves other staged work alone", () => {
    const repo = newRepo("commit");
    const note = "docs/handoffs/session_2_prompt.md";
    writeFileSync(join(repo, note), "Start at `app.py`.\n");
    writeFileSync(join(repo, "other.py"), "half done\n");
    git(repo, "add", "other.py");
    const code = shortPath.match(/```bash\n([\s\S]*?)```/)[1].replace("session_N+1_prompt", "session_2_prompt");
    const r = spawnSync("bash", ["-c", code], { cwd: repo, env: ENV, encoding: "utf-8" });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.equal(git(repo, "show", "--name-only", "--format=", "HEAD"), note);
    assert.equal(git(repo, "diff", "--cached", "--name-only"), "other.py");
  });

  it("the final report and the consolidation know the note", () => {
    for (const file of ["summary-table.md", "consolidate.md"]) {
      assert.match(readFileSync(join(PLUGIN, "references", file), "utf-8"), /Short path, not run:/, file);
    }
    assert.match(shortPath, /Short path, not run:/);
  });
});

describe("dated names", () => {
  const pattern = core.match(/`(session_YYYY-MM-DD_short-name)_handoff\.md`/)?.[1];
  const stem = pattern?.replace("YYYY-MM-DD", "2026-03-04").replace("short-name", "search-speed");

  it("the start-up hook finds a prompt with the dated name", () => {
    assert.ok(stem, "SKILL.md no longer states the dated name");
    const repo = newRepo("hook");
    writeFileSync(join(repo, `docs/handoffs/${stem}_prompt.md`), "x");
    const r = py("sessionstart_handoff_context.py", [], { input: JSON.stringify({ cwd: repo }) });
    assert.ok(JSON.parse(r.stdout).hookSpecificOutput.additionalContext.includes(`${stem}_prompt.md`));
  });

  it("the path check reads a dated name as a path, not as a placeholder", () => {
    assert.ok(stem, "SKILL.md no longer states the dated name");
    const repo = newRepo("paths");
    const handoff = `docs/handoffs/${stem}_handoff.md`;
    writeFileSync(join(repo, handoff), `Next: \`docs/handoffs/${stem}_prompt.md\`.\n`);
    const r = py("check_paths.py", [handoff], { cwd: repo });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stdout, /MISSING .*_prompt\.md/);
  });
});

describe("the contents the skill asks for", () => {
  // The label audit once blocked a table that the skill itself prescribed.
  it("a handoff with the example table, a restart command and marked files passes both checks", () => {
    const repo = newRepo("contents");
    const doc = readFileSync(join(PLUGIN, "references/handoff-doc.md"), "utf-8");
    const table = doc.match(/\| Time \| What changed[\s\S]*?\n\n/)?.[0];
    assert.ok(table, "handoff-doc.md no longer shows the table of outside changes");
    const outside = join(TMP, "outside.conf");
    writeFileSync(outside, "x");
    writeFileSync(join(repo, "notes.txt"), "left over\n");
    const handoff = "docs/handoffs/session_2026-03-04_search-speed_handoff.md";
    writeFileSync(join(repo, handoff), [
      "Next: `app.py`.",
      "Still runs: the watcher. Ends with this session. Start it again: `python3 app.py --watch`.",
      "Refused, not worked around: the pre-push hook refused the branch, 14:10 UTC.",
      "", table, `Changed outside: \`${outside}\`.`,
      "Only on this machine: `notes.txt` (not committed).", ""].join("\n"));
    git(repo, "add", handoff);
    git(repo, "commit", "-qm", "docs");
    for (const script of ["label_audit.py", "check_paths.py"]) {
      const r = py(script, [handoff], { cwd: repo });
      assert.equal(r.status, 0, script + r.stdout + r.stderr);
    }
  });
});

describe("SKILL.md step 1, executed", () => {
  it("shows the time, a stash and a commit that no remote has", () => {
    const repo = newRepo("look");
    writeFileSync(join(repo, "app.py"), "print(2)\n");
    git(repo, "stash");
    const code = section("## 1. See", "## 2. Write").match(/```bash\n([\s\S]*?)```/)[1];
    const r = spawnSync("bash", ["-c", code], { cwd: repo, env: ENV, encoding: "utf-8" });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^\d{4}-\d\d-\d\d \d\d:\d\d /);
    assert.match(r.stdout, /stash@\{0\}/);
    assert.match(r.stdout, /[0-9a-f]{7,} seed\s*$/);
  });
});
