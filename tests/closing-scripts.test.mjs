/**
 * check_paths.py and check_on_main.py, run against scratch git repositories.
 *
 * Every git call here has GIT_* removed from its environment. `npm test` runs from
 * .githooks/pre-push, where git exports GIT_DIR, and a fixture that inherits it
 * commits into this repository instead of its own.
 */
import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, cpSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPTS = resolve(dirname(fileURLToPath(import.meta.url)), "..", "plugins/session-handoff/scripts");
// No user or system git config either: a global hook template or commit signing
// would run inside the fixtures.
const ENV = {
  ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_"))),
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_TEMPLATE_DIR: "",
};

let TMP;
before(() => { TMP = mkdtempSync(join(tmpdir(), "closing-scripts-")); });
after(() => { if (TMP) rmSync(TMP, { recursive: true, force: true }); });

function git(cwd, ...args) {
  const r = spawnSync("git", args, { cwd, env: ENV, encoding: "utf-8" });
  assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
}

function write(repo, rel, text) {
  mkdirSync(dirname(join(repo, rel)), { recursive: true });
  writeFileSync(join(repo, rel), text);
}

function commit(repo, files, message = "change") {
  for (const [rel, text] of Object.entries(files)) {
    if (text === null) git(repo, "rm", "-q", rel);
    else { write(repo, rel, text); git(repo, "add", "--", rel); }
  }
  git(repo, "commit", "-qm", message);
  return git(repo, "rev-parse", "HEAD");
}

function newRepo(name, files) {
  const repo = join(TMP, name);
  mkdirSync(repo, { recursive: true });
  git(repo, "init", "-q", "-b", "main");
  git(repo, "config", "user.email", "t@e.st");
  git(repo, "config", "user.name", "t");
  git(repo, "config", "commit.gpgsign", "false");
  if (files) commit(repo, files, "seed");
  return repo;
}

function run(script, repo, args) {
  const r = spawnSync("python3", [join(SCRIPTS, script), ...args], { cwd: repo, env: ENV, encoding: "utf-8", timeout: 30000 });
  return { status: r.status, out: r.stdout + r.stderr };
}

// ---------------------------------------------------------------------------

describe("check_paths.py", () => {
  const seed = {
    "src/app.py": "print(1)\n",
    "docs/handoffs/session_1_handoff.md": "# h\n",
    "Makefile": "all:\n",
    "web/settings.json": "{}\n",
  };
  const prompt = (repo, body) => {
    commit(repo, { "docs/handoffs/session_2_prompt.md": body }, "prompt");
    return run("check_paths.py", repo, ["docs/handoffs/session_2_prompt.md"]);
  };

  it("passes when every written path exists, in each way of writing one", () => {
    const repo = newRepo("paths-ok", seed);
    const r = prompt(repo, [
      "Read `src/app.py:1` and `Makefile`, then the [handoff](session_1_handoff.md).",
      "Folder `docs/handoffs/`, bare docs/handoffs/session_1_handoff.md, name `settings.json`.",
      "```bash",
      "python3 src/app.py --verbose",
      "git show HEAD:src/app.py",
      "cd web && cat ./settings.json",
      "```",
    ].join("\n"));
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /path check: ok/);
  });

  for (const [label, body] of [
    ["inline code", "Start at `src/gone.py`."],
    ["a line-numbered path", "See `src/gone.py:40-52`."],
    ["a markdown link", "See [notes](docs/gone.md)."],
    ["a fenced command", "```bash\npython3 src/gone.py\n```"],
    ["a bare path", "Start at src/gone.py today."],
    ["a directory", "Look in `src/gone_dir/`."],
    ["a path with a space in it", "Read `docs/gone notes.md`."],
    ["a two-level route-like folder on disk", "See `docs/gone/deeper`."],
    ["an extensionless file", "Run `src/gone-tool`."],
    ["git show of a path that is not there", "`git show HEAD:src/gone.py`"],
  ]) {
    it(`fails on ${label}`, () => {
      const repo = newRepo(`paths-${label.replace(/\W+/g, "-")}`, seed);
      const r = prompt(repo, `Also \`src/app.py\`.\n${body}\n`);
      assert.equal(r.status, 1, r.out);
      assert.match(r.out, /MISSING .*gone/);
    });
  }

  it("finds a committed path with a space in it", () => {
    const repo = newRepo("paths-space", { ...seed, "docs/my notes - v2.md": "x\n" });
    const r = prompt(repo, "Read `docs/my notes - v2.md`.");
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /1 found/);
  });

  it("reads a link whose path has a space in it, encoded or in angle brackets", () => {
    const repo = newRepo("paths-link-space", { ...seed, "docs/my notes.md": "x\n" });
    const ok = prompt(repo, "See [a](docs/my%20notes.md) and [b](<docs/my notes.md>).");
    assert.equal(ok.status, 0, ok.out);
    assert.match(ok.out, /1 found, 0 missing/);
    const bad = prompt(repo, "See [a](docs/my%20notes.md) and [b](<docs/gone notes.md>).");
    assert.equal(bad.status, 1, bad.out);
    assert.match(bad.out, /MISSING .*docs\/gone notes\.md/);
  });

  it("names the committed file a shortened path probably meant", () => {
    const repo = newRepo("paths-near", { ...seed, "pkg/core/run.py": "1\n" });
    const r = prompt(repo, "Open `core/run.py`.");
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /did you mean pkg\/core\/run\.py\?/);
  });

  it("does not read a planned branch, a web route or a bare name elsewhere as a missing file", () => {
    const repo = newRepo("paths-false-alarms", seed);
    const r = prompt(repo, [
      "`src/app.py`. Work on a new branch `docs/s15-cleanup`.",
      "The route `/api/items`, a memory file `MEMORY.md`, a folder `shots/`, ref `refs/heads/old`.",
      "Files named `docs/decisions/0001-`.",
    ].join("\n"));
    assert.equal(r.status, 0, r.out);
    for (const why of ["branch name", "route", "name only", "git ref", "placeholder"]) {
      assert.ok(r.out.includes(why), `${why} should be listed:\n${r.out}`);
    }
  });

  it("fails on a file that exists here but is in no commit", () => {
    const repo = newRepo("paths-untracked", seed);
    write(repo, "notes/scratch.md", "x\n");
    const r = prompt(repo, "Read `notes/scratch.md`.");
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /NOT COMMITTED .*notes\/scratch\.md/);
  });

  it("lets a line say a leftover file is not committed, but only if the file is there", () => {
    const repo = newRepo("paths-left-out", seed);
    write(repo, "src/scratch.py", "x\n");
    const ok = prompt(repo, "`src/app.py`. Left over: `src/scratch.py` (not committed).");
    assert.equal(ok.status, 0, ok.out);
    assert.match(ok.out, /not checked .*src\/scratch\.py .*marked as not committed/);
    const gone = prompt(repo, "`src/app.py`. Left over: `src/gone.py` (not committed).");
    assert.equal(gone.status, 1, gone.out);
    assert.match(gone.out, /MISSING .*src\/gone\.py/);
    const other = prompt(repo, "Left over: `src/app.py` (not committed).\nRead `src/scratch.py`.");
    assert.equal(other.status, 1, other.out);
    assert.match(other.out, /NOT COMMITTED .*src\/scratch\.py/);
  });

  it("lists a path on a marked line when it is written without backticks", () => {
    const repo = newRepo("paths-marked-bare", seed);
    const r = prompt(repo, "`src/app.py`.\nCreate src/later.py (new).");
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /not checked .*src\/later\.py/);
  });

  it("lists what it does not check instead of failing or hiding it", () => {
    const repo = newRepo("paths-skips", seed);
    const r = prompt(repo, [
      "`src/app.py`, https://example.com/a/b.md, `docs/handoffs/session_<N>_prompt.md`,",
      "`/session-handoff`, branch `feat/s13-limits`, `meta.deployed_rev`, e.g. 1.2.3.",
      "Create `src/later.py` (new). Dropped `src/old.py` (deleted).",
    ].join("\n"));
    assert.equal(r.status, 0, r.out);
    for (const token of ["placeholder", "slash command", "feat/s13-limits", "not there yet, or deleted", "src/old.py"]) {
      assert.ok(r.out.includes(token), `${token} should be listed:\n${r.out}`);
    }
  });

  for (const [label, body] of [
    ["an empty file", ""],
    ["a file with no paths", "Nothing to open here.\n"],
    ["a file cut off inside a fenced block", "`src/app.py`\n```bash\necho hi\n"],
  ]) {
    it(`says it could not check ${label}`, () => {
      const repo = newRepo(`paths-${label.replace(/\W+/g, "-")}`, seed);
      const r = prompt(repo, body);
      assert.equal(r.status, 3, r.out);
      assert.doesNotMatch(r.out, /path check: ok/);
    });
  }

  it("says it could not check a file that does not exist", () => {
    const repo = newRepo("paths-nofile", seed);
    assert.equal(run("check_paths.py", repo, ["nope.md"]).status, 3);
  });

  it("outside git it checks existence only when told to", () => {
    const dir = join(TMP, "paths-nogit");
    write(dir, "a.py", "1\n");
    write(dir, "p.md", "`a.py`\n");
    const env = { ...ENV, GIT_CEILING_DIRECTORIES: TMP };
    const go = (args) => spawnSync("python3", [join(SCRIPTS, "check_paths.py"), ...args], { cwd: dir, env, encoding: "utf-8" });
    assert.equal(go(["p.md"]).status, 3);
    assert.equal(go(["--no-git", "p.md"]).status, 0);
  });
});

// ---------------------------------------------------------------------------

describe("check_on_main.py", () => {
  const base = { "a.txt": "alpha line one\nalpha line two\n", "b.txt": "bravo line one\n" };
  const mine = {
    "a.txt": "alpha line one\nalpha line two\nalpha line THREE added\n",
    "new.txt": "a brand new file\n",
  };

  /** A clone of a bare "remote" whose main holds `base`. */
  function cloned(name, files = base) {
    const origin = join(TMP, `${name}.git`);
    const seed = newRepo(`${name}-seed`, files);
    git(TMP, "clone", "-q", "--bare", seed, origin);
    const repo = join(TMP, name);
    git(TMP, "clone", "-q", origin, repo);
    for (const [k, v] of [["user.email", "t@e.st"], ["user.name", "t"], ["commit.gpgsign", "false"]]) {
      git(repo, "config", k, v);
    }
    return { repo, origin };
  }

  /** Squash-merge a feature branch into main and push it, as GitHub would. */
  function squashMerge(repo, files) {
    git(repo, "checkout", "-q", "-b", "feat", "main");
    commit(repo, files, "feature");
    git(repo, "checkout", "-q", "main");
    git(repo, "merge", "-q", "--squash", "feat");
    git(repo, "commit", "-qm", "feature (squashed)");
    git(repo, "push", "-q", "origin", "main");
    return git(repo, "rev-parse", "HEAD");
  }

  const push = (repo, files, message) => {
    const sha = commit(repo, files, message);
    git(repo, "push", "-q", "origin", "main");
    return sha;
  };

  it("passes after a squash merge, although the feature commit is not an ancestor", () => {
    const { repo } = cloned("main-squash");
    const landed = squashMerge(repo, mine);
    const r = run("check_on_main.py", repo, [landed]);
    assert.equal(r.status, 0, r.out);
    assert.match(r.out, /2 file\(s\) compared/);
  });

  it("fails when a later commit from a stale tree removed the work", () => {
    const { repo } = cloned("main-stale");
    const landed = squashMerge(repo, mine);
    push(repo, { "new.txt": null, "a.txt": base["a.txt"] }, "stale tree");
    const r = run("check_on_main.py", repo, [landed]);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /GONE +new\.txt/);
    assert.match(r.out, /ROLLED BACK +a\.txt/);
  });

  it("fails when the file was edited since and your line is no longer in it", () => {
    const { repo } = cloned("main-lines");
    const landed = squashMerge(repo, mine);
    push(repo, { "a.txt": "alpha line one\nalpha line two\nsomeone else wrote this\n" });
    const r = run("check_on_main.py", repo, [landed]);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /LINES LOST +a\.txt/);
  });

  it("passes when others added to the file and your line is still there", () => {
    const { repo } = cloned("main-added");
    const landed = squashMerge(repo, mine);
    push(repo, { "a.txt": `${mine["a.txt"]}a later line from someone else\n` });
    assert.equal(run("check_on_main.py", repo, [landed]).status, 0);
  });

  it("fetches: a loss pushed from another clone is seen", () => {
    const { repo, origin } = cloned("main-fetch");
    const landed = squashMerge(repo, mine);
    const other = join(TMP, "main-fetch-other");
    git(TMP, "clone", "-q", origin, other);
    for (const [k, v] of [["user.email", "o@e.st"], ["user.name", "o"], ["commit.gpgsign", "false"]]) {
      git(other, "config", k, v);
    }
    push(other, { "new.txt": null });
    const r = run("check_on_main.py", repo, [landed]);
    assert.equal(r.status, 1, r.out);
    assert.match(r.out, /GONE +new\.txt/);
  });

  it("orders a rebase merge by ancestry when every commit has the same second", () => {
    const { repo } = cloned("main-same-second");
    const start = git(repo, "rev-parse", "HEAD");
    ENV.GIT_AUTHOR_DATE = ENV.GIT_COMMITTER_DATE = "2026-01-01T00:00:00Z";
    try {
      for (const word of ["first", "second", "third"]) commit(repo, { "b.txt": `the ${word} version\n` });
    } finally {
      delete ENV.GIT_AUTHOR_DATE;
      delete ENV.GIT_COMMITTER_DATE;
    }
    git(repo, "push", "-q", "origin", "main");
    const range = `${start}..${git(repo, "rev-parse", "HEAD")}`;
    const held = run("check_on_main.py", repo, [range]);
    assert.equal(held.status, 0, held.out);
    // Back to your own first commit: the later two are lost.
    push(repo, { "b.txt": "the first version\n" });
    const lost = run("check_on_main.py", repo, [range]);
    assert.equal(lost.status, 1, lost.out);
  });

  it("says it could not check a commit whose parent a shallow clone left out", () => {
    const { repo, origin } = cloned("main-shallow-src");
    squashMerge(repo, mine);
    const shallow = join(TMP, "main-shallow");
    git(TMP, "clone", "-q", "--depth", "1", `file://${origin}`, shallow);
    const r = run("check_on_main.py", shallow, ["HEAD"]);
    assert.equal(r.status, 3, r.out);
    assert.match(r.out, /shallow/);
  });

  it("a deletion that was undone fails; a later commit of yours is not a loss", () => {
    const { repo } = cloned("main-delete");
    const removed = squashMerge(repo, { "b.txt": null });
    assert.equal(run("check_on_main.py", repo, [removed]).status, 0);
    const restored = push(repo, { "b.txt": base["b.txt"] });
    assert.equal(run("check_on_main.py", repo, [removed]).status, 1);
    // Naming both commits says the restore was yours too.
    assert.equal(run("check_on_main.py", repo, [removed, restored]).status, 0);
  });

  it("fails for a commit that never reached main", () => {
    const { repo } = cloned("main-unmerged");
    git(repo, "checkout", "-q", "-b", "feat");
    const sha = commit(repo, mine, "not merged");
    const r = run("check_on_main.py", repo, [sha]);
    assert.equal(r.status, 1, r.out);
  });

  it("says it could not check: bad commit, no remote, unreachable remote", () => {
    const { repo, origin } = cloned("main-could-not");
    const landed = squashMerge(repo, mine);
    assert.equal(run("check_on_main.py", repo, ["not-a-commit"]).status, 3);
    assert.equal(run("check_on_main.py", repo, ["--remote", "nowhere", landed]).status, 3);
    // The old origin/main ref is still here and holds the work: it must not be used.
    rmSync(origin, { recursive: true, force: true });
    const r = run("check_on_main.py", repo, [landed]);
    assert.equal(r.status, 3, r.out);
    assert.doesNotMatch(r.out, /on-main check: ok/);
  });

  it("says it could not check a changed binary file", () => {
    const { repo } = cloned("main-binary");
    const landed = squashMerge(repo, { "img.bin": "a\0b\n" });
    push(repo, { "img.bin": "a\0c\n" });
    assert.equal(run("check_on_main.py", repo, [landed]).status, 3);
  });
});

// ---------------------------------------------------------------------------

describe("SKILL.md steps 5 and 7, executed on a plugin install", () => {
  const PLUGIN = resolve(SCRIPTS, "..");
  const fence = (name) => {
    const all = [...readFileSync(join(PLUGIN, "SKILL.md"), "utf-8").matchAll(/```bash\n([\s\S]*?)```/g)];
    const found = all.map((m) => m[1]).filter((code) => code.includes(name));
    assert.equal(found.length, 1, `expected one bash block that runs ${name}`);
    return found[0].slice(found[0].indexOf("FOS="));
  };

  /** A HOME where the skill is only in the plugin cache, and a repo with a remote. */
  function setup(label) {
    const home = join(TMP, `${label}-home`);
    cpSync(PLUGIN, join(home, ".claude/plugins/cache/mkt/session-handoff/9.9.9"), { recursive: true });
    const repo = newRepo(label, {
      "docs/handoffs/session_1_handoff.md": "Done: `app.py`.\n",
      "docs/handoffs/session_2_prompt.md": "Start at `app.py`.\n",
      "app.py": "print(1)\n",
    });
    git(TMP, "clone", "-q", "--bare", repo, join(TMP, `${label}.git`));
    git(repo, "remote", "add", "origin", join(TMP, `${label}.git`));
    return { home, repo };
  }

  const bash = (code, { home, repo }) => {
    const env = { ...ENV, HOME: home };
    delete env.CLAUDE_PLUGIN_ROOT;
    const r = spawnSync("bash", ["-c", code], { cwd: repo, env, encoding: "utf-8", timeout: 60000 });
    return r.stdout + r.stderr;
  };

  it("step 5 finds both scripts and runs them on the two documents", () => {
    const code = fence("check_paths.py")
      .replace("session_N_handoff", "session_1_handoff")
      .replace("session_N+1_prompt", "session_2_prompt");
    const out = bash(code, setup("fence-five"));
    assert.match(out, /label audit: exit 0/, out);
    assert.match(out, /path check: ok\npath check: exit 0/, out);
    assert.doesNotMatch(out, /SKIPPED/);
  });

  it("step 7 finds its script and compares the merged commit with main", () => {
    const code = fence("check_on_main.py").replace("<merge-commit> [<merge-commit> ...]", "HEAD");
    const out = bash(code, setup("fence-seven"));
    assert.match(out, /on-main check: ok/, out);
  });

  it("with no skill installed, both steps say SKIPPED", () => {
    const { repo } = setup("fence-none");
    const home = join(TMP, "fence-none-empty-home");
    mkdirSync(home, { recursive: true });
    assert.match(bash(fence("check_paths.py"), { home, repo }), /path check: SKIPPED/);
    assert.match(bash(fence("check_on_main.py"), { home, repo }), /on-main check: SKIPPED/);
  });
});
