#!/bin/sh
# The same synthetic handoff, which names one file that does not exist, through
# two validators. softaworks/agent-toolkit is not bundled here: clone it first.
#
#   git clone https://github.com/softaworks/agent-toolkit.git /tmp/agent-toolkit
#   git -C /tmp/agent-toolkit checkout 3027f20
#   sh examples/compare-softaworks/run.sh /tmp/agent-toolkit
set -eu
THEIRS=$(cd "$1" && pwd)/skills/session-handoff/scripts/validate_handoff.py
OURS=$(cd "$(dirname "$0")/../../plugins/session-handoff/scripts" && pwd)/check_paths.py
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/.claude/handoffs"
cp "$(dirname "$0")/handoff.md" "$TMP/.claude/handoffs/handoff.md"
cd "$TMP"

echo '$ python3 validate_handoff.py .claude/handoffs/handoff.md     # softaworks'
python3 -I "$THEIRS" .claude/handoffs/handoff.md && code=0 || code=$?
echo "exit $code"
echo
echo '$ python3 check_paths.py --no-git .claude/handoffs/handoff.md   # this repo'
python3 "$OURS" --no-git .claude/handoffs/handoff.md && code=0 || code=$?
echo "exit $code"
