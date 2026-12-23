#!/bin/sh
# Synthetic demo of the two closing checks. Builds a throwaway repository in a
# temporary folder, loses some work on purpose, and runs both scripts on it.
#   sh examples/closing-checks/run.sh > examples/closing-checks/output.txt
set -eu
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 GIT_TEMPLATE_DIR=
export GIT_AUTHOR_NAME=demo GIT_AUTHOR_EMAIL=demo@example.com
export GIT_COMMITTER_NAME=demo GIT_COMMITTER_EMAIL=demo@example.com
export GIT_AUTHOR_DATE=2026-01-01T00:00:00Z GIT_COMMITTER_DATE=2026-01-01T00:00:00Z

SCRIPTS=$(cd "$(dirname "$0")/../../plugins/session-handoff/scripts" && pwd)
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

git init -q --bare -b main "$TMP/origin.git"
git clone -q "$TMP/origin.git" "$TMP/work" 2>/dev/null
cd "$TMP/work"
git checkout -q -B main
mkdir -p src docs/handoffs
echo "def total(rows): return sum(rows)" > src/report.py
git add src/report.py && git commit -qm "start" && git push -q -u origin main

echo "def export(rows): return ','.join(map(str, rows))" > src/export.py
git add src/export.py && git commit -qm "add export (squash merge of a PR)" && git push -q
MERGED=$(git rev-parse HEAD)

cat > docs/handoffs/session_2_prompt.md <<'PROMPT'
Start at `src/export.py`. The settings are in `src/settings.py`.
PROMPT
git add docs/handoffs/session_2_prompt.md && git commit -qm "next prompt" && git push -q

echo '$ python3 check_paths.py docs/handoffs/session_2_prompt.md'
python3 "$SCRIPTS/check_paths.py" docs/handoffs/session_2_prompt.md && code=0 || code=$?
echo "exit $code"

# Someone else's commit, made from an old tree, drops the export. No conflict.
git rm -q src/export.py && git commit -qm "unrelated copy fix" && git push -q

echo
echo '$ python3 check_on_main.py <merge commit of the export PR>'
python3 "$SCRIPTS/check_on_main.py" "$MERGED" && code=0 || code=$?
echo "exit $code"
