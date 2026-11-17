#!/usr/bin/env bash
# Install Agent Web Pack into a project.
#
#   ./install.sh /path/to/project
#   ./install.sh .            # the project you are standing in
#
# What it does: links AGENTS.md and .agents/skills into the places each harness looks, leaves
# any real file alone, and then proves the skills are discovered rather than assuming it.
#
# Nothing is copied. The pack stays in one place, so there is no second copy to drift.

set -euo pipefail

PACK="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET="${1:-.}"

if [ ! -d "$TARGET" ]; then
  echo "no such directory: $TARGET" >&2
  exit 1
fi

TARGET="$(cd "$TARGET" && pwd)"

if [ "$TARGET" = "$PACK" ]; then
  echo "refusing to install the pack into itself" >&2
  exit 1
fi

say() { printf '  %s\n' "$1"; }
made=0
skipped=0

link() {
  local src="$1" dest="$2" label="$3"
  if [ -L "$dest" ]; then
    if [ "$(readlink -f "$dest")" = "$(readlink -f "$src")" ]; then
      say "$label already linked"
      skipped=$((skipped + 1))
      return
    fi
    say "$label is a different symlink — leaving it alone"
    skipped=$((skipped + 1))
    return
  fi
  if [ -e "$dest" ]; then
    say "$label exists as a real file — leaving it alone"
    say "  merge by hand if you want the pack's content there"
    skipped=$((skipped + 1))
    return
  fi
  ln -s "$src" "$dest"
  say "$label linked"
  made=$((made + 1))
}

echo "Agent Web Pack → $TARGET"
echo

# Every harness that reads AGENTS.md uses it directly.
link "$PACK/AGENTS.md" "$TARGET/AGENTS.md" "AGENTS.md"

# Claude Code reads CLAUDE.md, and only looks for skills in .claude/skills.
link "$PACK/AGENTS.md" "$TARGET/CLAUDE.md" "CLAUDE.md"
mkdir -p "$TARGET/.claude"
link "$PACK/.agents/skills" "$TARGET/.claude/skills" ".claude/skills"

# Shared location used by DeepSeek Harness and others.
mkdir -p "$TARGET/.agents"
if [ -e "$TARGET/.agents/skills" ] && [ ! -L "$TARGET/.agents/skills" ]; then
  say ".agents/skills already exists in the project — leaving it alone"
else
  link "$PACK/.agents/skills" "$TARGET/.agents/skills" ".agents/skills"
fi

# The skills and the map reference these by relative path, so they have to resolve from the
# project root too. Linked rather than copied for the same reason as everything else.
for dir in standards tokens rulesets scripts schemas; do
  if [ -d "$PACK/$dir" ]; then
    link "$PACK/$dir" "$TARGET/$dir" "$dir/"
  fi
done

# Cursor reads project rules; a pointer saves maintaining a second copy.
mkdir -p "$TARGET/.cursor/rules"
if [ -e "$TARGET/.cursor/rules/agent-web-pack.mdc" ]; then
  say ".cursor rule already present — leaving it alone"
else
  cat > "$TARGET/.cursor/rules/agent-web-pack.mdc" <<'MDC'
---
description: Agent Web Pack — route website work to the right standard
alwaysApply: true
---

The project root AGENTS.md is the map. Read it before starting website work, then load only
the file it points at. Do not load the whole pack.
MDC
  say ".cursor rule written (points at AGENTS.md)"
  made=$((made + 1))
fi

echo
echo "Verifying discovery"

if [ -x "$PACK/.venv/bin/agentskills" ]; then
  ok=0
  fail=0
  for d in "$PACK"/.agents/skills/*/; do
    if "$PACK/.venv/bin/agentskills" validate "$d" >/dev/null 2>&1; then
      ok=$((ok + 1))
    else
      fail=$((fail + 1))
      say "invalid skill: $(basename "$d")"
    fi
  done
  say "$ok skill(s) valid, $fail invalid"
  [ "$fail" -eq 0 ] || exit 1
else
  say "WARNING: skill validation skipped — .venv not present. Run python3 -m venv .venv && .venv/bin/pip install skills-ref, then re-run."
fi

missing=0
for f in "$TARGET/AGENTS.md" "$TARGET/CLAUDE.md" "$TARGET/.claude/skills" "$TARGET/.agents/skills" \
         "$TARGET/standards" "$TARGET/tokens" "$TARGET/rulesets" "$TARGET/scripts" "$TARGET/schemas"; do
  if [ -e "$f" ]; then say "resolves: ${f#"$TARGET"/}"; else say "missing: ${f#"$TARGET"/}"; missing=$((missing + 1)); fi
done
[ "$missing" -eq 0 ] || { echo "  $missing link(s) missing — the pack references them by relative path."; exit 1; }

echo
echo "Done. $made change(s), $skipped left alone."
echo
echo "Aider needs one line in .aider.conf.yml to read AGENTS.md:"
echo "  read: AGENTS.md"
