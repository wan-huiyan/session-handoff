#!/usr/bin/env python3
"""Check that every file path in a handoff or next-session prompt exists.

usage: check_paths.py [--no-git] FILE.md [FILE.md ...]

A path counts when it is written in backticks, in a fenced block, as a markdown
link, or as a bare word with a slash and a file extension. `file.py:12` is checked
as `file.py`. `git show <rev>:<path>` is checked against that revision.

Paths are read from the repository root, then from the folder of the file that
names them, then from any folder a `cd` in the file names. A file that exists
here but is in no commit fails too: the next session, in another checkout, will
not have it. A missing path that ends like a committed one gets that one named.

Not checked, and listed as such: URLs, placeholders (<name>, N+1, *, $VAR),
slash commands and web routes, branch names, a name with no folder (`notes.md`,
`config/`) that is nowhere in the repository, and any line marked "(new)",
"(to be created)", "(deleted)" or "(removed)". On a line marked "(not committed)",
"(uncommitted)" or "(untracked)" a path must exist here but need not be in a commit.

exit 0  every path found
exit 1  at least one path is missing or not committed
exit 2  wrong usage
exit 3  could not check: unreadable, empty or cut-off file, no paths found,
        or no git repository (use --no-git to check existence only)
"""

import argparse
import os
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote

EXTENSIONS = set(
    "md mdx py js mjs cjs ts tsx jsx json jsonl yml yaml toml sh bash zsh sql sqlx "
    "html css scss txt csv tsv ipynb swift go rs java kt rb php c h cpp hpp lock cfg "
    "ini env xml svg png jpg jpeg gif pdf xlsx docx pptx parquet r scala tf proto vue "
    "svelte astro j2 plist gradle".split()
)
KNOWN_NAMES = {"Makefile", "Dockerfile", "LICENSE", "Procfile", "Gemfile", "Rakefile"}
PLANNED_RE = re.compile(r"\((?:new|to be created|to create|will be created|deleted|removed)\)", re.I)
LEFT_OUT_RE = re.compile(r"\((?:not committed|uncommitted|untracked)\)", re.I)
PLACEHOLDER_RE = re.compile(r"[<>{}*$]|\.\.\.|…|N\+1|NNN|(?<![A-Za-z])N_|_N(?![A-Za-z])|YYYY|XXX")
GIT_SHOW_RE = re.compile(r"git\s+(?:-C\s+\S+\s+)?show\s+([^\s:`]+):([^\s`'\")]+)")
FENCE_RE = re.compile(r"^\s*(`{3,}|~{3,})")


def git(root, *args):
    env = {k: v for k, v in os.environ.items() if k not in ("GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE")}
    try:
        return subprocess.run(
            ["git", "-C", str(root), *args], capture_output=True, text=True, env=env, timeout=30
        )
    except (OSError, subprocess.TimeoutExpired) as error:
        return subprocess.CompletedProcess(args, 127, "", str(error))


def candidates(text):
    """Yield (line number, token, written_as_code) for every path-like string."""
    fence = None
    for number, line in enumerate(text.split("\n"), 1):
        marker = FENCE_RE.match(line)
        if marker:
            mark = marker.group(1)
            if fence is None:
                fence = mark
            elif mark[0] == fence[0] and len(mark) >= len(fence) and not line.strip(" `~"):
                fence = None
            continue
        if PLANNED_RE.search(line):
            for token in re.findall(r"`([^`]+)`", line):
                yield number, token, "planned"
            for word in re.sub(r"`[^`]*`", " ", line).split():
                if classify(clean(word), "bare", None) == "path":
                    yield number, word, "planned"
            continue
        for rev, path in GIT_SHOW_RE.findall(line):
            yield number, f"{rev}:{path.rstrip('.,;')}", "git-show"
        line = GIT_SHOW_RE.sub(" ", line)
        if fence:
            for word in line.split():
                yield number, word, "fence"
            continue
        for spaced, plain in re.findall(r"\]\(\s*(?:<([^>]+)>|([^)\s]+))[^)]*\)", line):
            # A link writes a space as %20; the file name does not.
            yield number, unquote(spaced or plain), "link"
        line = re.sub(r"\[([^\]]*)\]\([^)]*\)", r" \1 ", line)
        for span in re.findall(r"`([^`]+)`", line):
            words = span.split()
            if len(words) > 1 and spaced_path(words):
                yield number, span, "code"
                continue
            # `python3 scripts/run.py --x` is a command: look at each word of it.
            for word in words:
                yield number, word, "code" if len(words) == 1 else "fence"
        for word in re.sub(r"`[^`]*`", " ", line).split():
            yield number, word, "bare"
    if fence:
        yield 0, "", "unclosed"


def spaced_path(words):
    """True when a backticked span reads as one path with spaces in it."""
    # A lone "-" is part of a file name; "-x" and "--flag" mean a command.
    if any(w.startswith("-") and len(w) > 1 for w in words) or "/" not in words[0]:
        return False
    if words[0].startswith(("~/", "/")):
        return True
    # `scripts/run.sh input.csv` is a command: its first word is already a file.
    last = words[-1].rsplit(".", 1)[-1].lower()
    first_is_file = words[0].rsplit(".", 1)[-1].lower() in EXTENSIONS
    return last in EXTENSIONS and not first_is_file


def clean(token):
    token = token.strip().strip("\"'|,;!?*").rstrip(".:")
    token = token.lstrip("([")
    while token.endswith((")", "]")) and token.count("(") + token.count("[") < token.count(")") + token.count("]"):
        token = token[:-1]
    token = token.split("#")[0]
    token = re.sub(r":~?\d+(?:[-–:]\d+)*$", "", token.rstrip(".,;:"))
    return token


def classify(token, how, root, line=""):
    """Return 'path', or the reason this token is not checked, or None (not a path)."""
    if not token or token.startswith("-") or "=" in token:
        return None
    if "://" in token or token.startswith(("www.", "mailto:", "git@")):
        return "URL"
    name = token.rstrip("/").rsplit("/", 1)[-1]
    extension = name.rsplit(".", 1)[1].lower() if "." in name.lstrip(".") else ""
    has_slash = "/" in token
    looks_file = extension in EXTENSIONS or name in KNOWN_NAMES
    if PLACEHOLDER_RE.search(token) or (has_slash and token.endswith(("-", "_"))):
        return "placeholder" if (has_slash or looks_file) else None
    if token.startswith("refs/"):
        return "git ref"
    if how == "bare":
        return "path" if has_slash and extension in EXTENSIONS else None
    if how == "link":
        return "path"
    if "@" in token or "(" in token:
        return None
    if token.startswith("/") and not extension:
        # `/reports` and `/api/items` are routes; `/Users/me/project` is a folder.
        if token.count("/") == 1 or not Path("/", token.split("/")[1]).is_dir():
            return "slash command or route"
    if looks_file:
        return "path"
    if not has_slash:
        return None
    if not token.endswith("/") and re.search(r"\bbranch(es)?\b", line, re.I):
        return "branch name"
    # A trailing slash says "folder"; a branch name never ends with one.
    if token.endswith("/") or token.startswith(("/", "~/", "./", "../")) or (root / token.split("/")[0]).is_dir():
        return "path"
    return "branch name or other slash word" if how == "code" else None


def locate(token, bases):
    expanded = Path(os.path.expanduser(token))
    if expanded.is_absolute():
        return expanded if expanded.exists() else None
    for base in bases:
        if (base / expanded).exists():
            return (base / expanded).resolve()
    return None


def find_by_name(token, root, tracked):
    name = token.rstrip("/")
    if token.endswith("/"):
        for path in tracked:
            parts = path.split("/")[:-1]
            if name in parts:
                return root.joinpath(*parts[: parts.index(name) + 1])
        return None
    matches = [t for t in tracked if t.rsplit("/", 1)[-1] == name]
    return root / matches[0] if matches else None


def check_file(path, root, use_git, tracked):
    """Return (missing, uncommitted, skipped, found, could_not)."""
    try:
        text = Path(path).read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as error:
        return [], [], [], 0, f"cannot read: {error}"
    if not text.strip():
        return [], [], [], 0, "file is empty"
    missing, uncommitted, skipped, seen = [], [], [], set()
    text_lines = text.split("\n")
    found = 0
    could_not = None
    bases = [root, Path(path).resolve().parent]
    # A command block that does `cd sub` writes its later paths from `sub`.
    bases += [root / d for d in re.findall(r"\bcd\s+([\w./-]+)", text) if (root / d).is_dir()]
    for line, raw, how in candidates(text):
        if how == "unclosed":
            could_not = "a fenced block is never closed: the file may be cut off"
            continue
        if how == "git-show":
            rev, rel = raw.split(":", 1)
            if PLACEHOLDER_RE.search(raw):
                skipped.append((line, raw, "placeholder"))
            elif use_git and git(root, "cat-file", "-e", f"{rev}:{rel}").returncode == 0:
                found += 1
            elif use_git:
                missing.append((line, f"git show {raw}"))
            else:
                skipped.append((line, raw, "needs git"))
            continue
        token = clean(raw)
        if how == "planned":
            skipped.append((line, token, "line marked as not there yet, or deleted"))
            continue
        kind = classify(token, how, root, text_lines[line - 1])
        if kind is None or token in seen:
            continue
        seen.add(token)
        if kind != "path":
            skipped.append((line, token, kind))
            continue
        where = locate(token, bases)
        # A name with no folder (`settings.json`, `config/`) may live anywhere.
        name_only = "/" not in token.rstrip("/")
        if where is None and name_only:
            where = find_by_name(token, root, tracked)
        if where is None:
            # `origin/main` and `feat/login.v2` are refs, not files.
            refs = (token, f"origin/{token}")
            if use_git and any(git(root, "rev-parse", "--verify", "--quiet", r).returncode == 0 for r in refs):
                skipped.append((line, token, "git ref"))
            elif name_only:
                skipped.append((line, token, "name only, not found in this repository"))
            else:
                near = [t for t in tracked if t.endswith("/" + token)]
                missing.append((line, f"{token}  (did you mean {near[0]}?)" if near else token))
            continue
        found += 1
        if use_git and (where == root or root in where.parents):
            rel = where.relative_to(root).as_posix()
            if rel != "." and git(root, "cat-file", "-e", f"HEAD:{rel}").returncode != 0:
                if LEFT_OUT_RE.search(text_lines[line - 1]):
                    skipped.append((line, token, "exists here, line marked as not committed"))
                else:
                    uncommitted.append((line, token))
    if not (found or missing) and could_not is None:
        could_not = "no paths found, so nothing was checked"
    return missing, uncommitted, skipped, found, could_not


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("files", nargs="+", metavar="FILE.md")
    parser.add_argument("--no-git", action="store_true", help="check that paths exist, not that they are committed")
    args = parser.parse_args(argv)

    first = Path(args.files[0]).resolve().parent
    top = git(first if first.is_dir() else Path.cwd(), "rev-parse", "--show-toplevel")
    use_git = not args.no_git and top.returncode == 0
    root = Path(top.stdout.strip()).resolve() if top.returncode == 0 else Path.cwd().resolve()
    tracked = git(root, "ls-files").stdout.split("\n") if use_git else []

    failed = unchecked = False
    for name in args.files:
        missing, uncommitted, skipped, found, could_not = check_file(name, root, use_git, tracked)
        for line, token in missing:
            print(f"MISSING        {name}:{line}  {token}")
        for line, token in uncommitted:
            print(f"NOT COMMITTED  {name}:{line}  {token}")
        for line, token, why in skipped:
            print(f"not checked    {name}:{line}  {token}  ({why})")
        if could_not:
            print(f"COULD NOT CHECK  {name}: {could_not}")
            unchecked = True
        failed = failed or bool(missing or uncommitted)
        print(f"{name}: {found} found, {len(missing)} missing, {len(uncommitted)} not committed, {len(skipped)} not checked")
    if not args.no_git and not use_git:
        print("COULD NOT CHECK  commit status: not a git repository (--no-git checks existence only)")
        unchecked = True

    if failed:
        print("path check: FAILED")
        return 1
    if unchecked:
        print("path check: COULD NOT CHECK")
        return 3
    print("path check: ok")
    return 0


if __name__ == "__main__":
    sys.exit(main())
