#!/usr/bin/env python3
"""Check that merged work is still on the main branch.

usage: check_on_main.py [--remote origin] [--branch NAME] COMMIT [COMMIT ...]

COMMIT is the commit that landed on main: a squash or merge commit
(`gh pr view N --json mergeCommit -q .mergeCommit.oid`), or a range `A..B` for a
rebase merge. The script fetches the branch, then compares every file those
commits touched with what the branch holds now.

It does not use ancestry. A commit can be an ancestor of main while a later
merge from a stale tree has removed or rolled back everything it did.

GONE         a file you added or changed is not on the branch
ROLLED BACK  the file is as it was before your change, or your deletion was undone
LINES LOST   lines you added are missing, or lines you removed are back
CHECK        the file changed again and lines cannot settle it (binary, or only
             very short lines): read it yourself

exit 0  every file holds your change
exit 1  GONE, ROLLED BACK or LINES LOST
exit 2  wrong usage
exit 3  could not check (fetch failed, unknown commit, nothing to compare, or
        only CHECK results)

A later, deliberate edit of your lines also shows as LINES LOST. Read the file
and `git log` for it before you restore anything.
"""

import argparse
import os
import subprocess
import sys
from collections import Counter

FETCH_TIMEOUT = 60
EMPTY_TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904"
TRIVIAL = 4  # lines shorter than this (braces, fences) prove nothing


class CouldNotCheck(Exception):
    pass


def git(*args, timeout=30):
    env = {k: v for k, v in os.environ.items() if k not in ("GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE")}
    env["GIT_TERMINAL_PROMPT"] = "0"
    try:
        return subprocess.run(["git", *args], capture_output=True, env=env, timeout=timeout)
    except subprocess.TimeoutExpired:
        raise CouldNotCheck(f"git {args[0]} did not finish in {timeout} s")
    except OSError as error:
        raise CouldNotCheck(f"cannot run git: {error}")


def out(*args):
    result = git(*args)
    if result.returncode != 0:
        raise CouldNotCheck(f"git {' '.join(args)}: {result.stderr.decode(errors='replace').strip()}")
    return result.stdout.decode(errors="replace")


def blob(rev, path):
    """Object id of path at rev, or None when it is not there."""
    result = git("rev-parse", "--verify", "--quiet", f"{rev}:{path}")
    return result.stdout.decode().strip() if result.returncode == 0 else None


def lines(blob_id):
    """Line counts of a blob. None when it is binary."""
    if blob_id is None:
        return Counter()
    data = git("cat-file", "blob", blob_id)
    if data.returncode != 0:
        raise CouldNotCheck(f"cannot read object {blob_id}")
    if b"\0" in data.stdout:
        return None
    return Counter(line.rstrip("\r") for line in data.stdout.decode(errors="replace").split("\n"))


def expand(specs):
    commits = []
    for spec in specs:
        if ".." in spec:
            found = out("rev-list", "--reverse", "--first-parent", spec, "--").split()
            if not found:
                raise CouldNotCheck(f"range {spec} holds no commits")
            commits += found
        else:
            commits.append(out("rev-parse", "--verify", f"{spec}^{{commit}}").strip())
    # Oldest first, so that a later commit of yours overrides an earlier one. Ordered by
    # ancestry, not by date: a rebase merge stamps all its commits with the same second.
    wanted = set(commits)
    return [c for c in out("rev-list", "--topo-order", "--reverse", *commits).split() if c in wanted]


def touched(commits):
    """path -> (blob before your first change, blob after your last change)."""
    changes = {}
    for commit in commits:
        parents = out("rev-list", "--parents", "-n", "1", commit).split()[1:]
        if not parents and "\nparent " in out("cat-file", "commit", commit).split("\n\n", 1)[0]:
            raise CouldNotCheck(f"the parent of {commit[:10]} is not in this shallow clone: run git fetch --unshallow")
        before = parents[0] if parents else EMPTY_TREE
        names = out("diff", "--name-only", "--no-renames", "-z", before, commit).split("\0")
        for path in filter(None, names):
            first = changes[path][0] if path in changes else blob(before, path)
            changes[path] = (first, blob(commit, path))
    return changes


def compare(before, after, now):
    """Return (status, detail) for one file; status 'ok' means your change holds."""
    if now == after:
        return "ok", ""
    if after is None:
        if now == before:
            return "ROLLED BACK", "you deleted it; it is back as it was"
        return "ok", "you deleted it; a different file has that name now"
    if now is None:
        return "GONE", "not on the branch"
    if now == before:
        return "ROLLED BACK", "same as before your change"
    old, mine, current = lines(before), lines(after), lines(now)
    if old is None or mine is None or current is None:
        return "CHECK", "binary file, changed since"
    added = [l for l in mine if mine[l] > old[l] and len(l.strip()) >= TRIVIAL]
    removed = [l for l in old if old[l] > mine[l] and len(l.strip()) >= TRIVIAL]
    if not added and not removed:
        return "CHECK", "changed since, and your change has no line long enough to search for"
    lost = [l for l in added if current[l] < mine[l]]
    back = [l for l in removed if current[l] >= old[l]]
    if lost or back:
        sample = (lost or back)[0].strip()[:80]
        return "LINES LOST", f"{len(lost)} added line(s) missing, {len(back)} removed line(s) back, e.g. {sample!r}"
    return "ok", "changed since, your lines are still there"


def default_branch(remote):
    head = git("symbolic-ref", "--short", f"refs/remotes/{remote}/HEAD")
    if head.returncode == 0:
        return head.stdout.decode().strip().split("/", 1)[1]
    return "main"


def check(args):
    out("rev-parse", "--git-dir")
    branch = args.branch or default_branch(args.remote)
    ref = f"refs/remotes/{args.remote}/{branch}"
    fetched = git("fetch", "--quiet", args.remote, f"+refs/heads/{branch}:{ref}", timeout=FETCH_TIMEOUT)
    if fetched.returncode != 0:
        # Never fall back to the copy already here: it is exactly what may be out of date.
        raise CouldNotCheck(f"fetch of {args.remote}/{branch} failed: {fetched.stderr.decode(errors='replace').strip()}")
    tip = out("rev-parse", "--verify", ref).strip()
    changes = touched(expand(args.commits))
    if not changes:
        raise CouldNotCheck("those commits touch no files")

    counts = Counter()
    for path, (before, after) in sorted(changes.items()):
        status, detail = compare(before, after, blob(tip, path))
        counts[status] += 1
        if status != "ok":
            print(f"{status:12} {path}  ({detail})")
    print(f"{len(changes)} file(s) compared with {args.remote}/{branch} at {tip[:10]}")
    if counts["GONE"] or counts["ROLLED BACK"] or counts["LINES LOST"]:
        print("on-main check: FAILED")
        return 1
    if counts["CHECK"]:
        print("on-main check: COULD NOT CHECK the files marked CHECK")
        return 3
    print("on-main check: ok")
    return 0


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("commits", nargs="+", metavar="COMMIT")
    parser.add_argument("--remote", default="origin")
    parser.add_argument("--branch", help="default: the remote's default branch, else main")
    args = parser.parse_args(argv)
    try:
        return check(args)
    except CouldNotCheck as error:
        print(f"on-main check: COULD NOT CHECK: {error}")
        return 3


if __name__ == "__main__":
    sys.exit(main())
