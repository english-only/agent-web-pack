#!/usr/bin/env bash
# Install Agent Web Pack into a project.
#
#   ./install.sh /path/to/project
#   ./install.sh .                        # the project you are standing in
#   ./install.sh . --profile=design       # core plus the design assets
#   ./install.sh . --dry-run              # print what would happen, write nothing
#   ./install.sh . --yes                  # allow replacing real files you already have
#
# Profiles (SPEC §11; default full, which is the pre-profile behaviour):
#   core        AGENTS.md, CLAUDE.md, DOMAINS/, .agents/skills/, standards/, tokens/,
#               rulesets/, schemas/, scripts/
#   design      core + assets/{theme,section,motion,font,icons,manifest}
#   engineering core + assets/{gate,config,security}
#   full        everything, including any other assets/ subtree
#
# Nothing is copied. The pack stays in one place, so there is no second copy to drift.
# Any real file already in the project is left alone unless --yes is given.

set -euo pipefail

PACK="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TARGET=""
PROFILE="full"
DRY_RUN=0
YES=0

for arg in "$@"; do
  case "$arg" in
    --profile=*)
      PROFILE="${arg#--profile=}"
      case "$PROFILE" in
        core|design|engineering|full) ;;
        *) echo "unknown profile: $PROFILE (core|design|engineering|full)" >&2; exit 1 ;;
      esac
      ;;
    --dry-run) DRY_RUN=1 ;;
    --yes|-y) YES=1 ;;
    -*)
      echo "unknown option: $arg (use --profile=core|design|engineering|full, --dry-run, --yes)" >&2
      exit 1
      ;;
    *)
      if [ -n "$TARGET" ]; then
        echo "unexpected argument: $arg" >&2
        exit 1
      fi
      TARGET="$arg"
      ;;
  esac
done

TARGET="${TARGET:-.}"

if [ ! -d "$TARGET" ]; then
  echo "no such directory: $TARGET" >&2
  exit 1
fi

TARGET="$(cd "$TARGET" && pwd)"

if [ "$TARGET" = "$PACK" ]; then
  echo "refusing to install the pack into itself" >&2
  exit 1
fi

# Refuse the destinations where a recursive replace would destroy the machine or the user's home.
# A pack that can `rm -rf /scripts` under sudo is not a risk worth accepting for convenience.
case "$TARGET" in
  / | /bin | /boot | /dev | /etc | /lib | /lib64 | /proc | /root | /sbin | /sys | /usr | /usr/* | /var | /var/* | /opt | /srv)
    echo "refusing to install into a system directory: $TARGET" >&2
    exit 1
    ;;
esac
if [ "$TARGET" = "$HOME" ]; then
  echo "refusing to install directly into the home directory; make a project folder instead" >&2
  exit 1
fi

say() { printf '  %s\n' "$1"; }
made=0
skipped=0

rel() { printf '%s' "${1#"$TARGET"/}"; }

# True when $1 is a directory holding entries we did not create: those are never replaced in
# place, whatever --yes says, because the content is the user's.
holds_user_content() {
  local dir="$1"
  [ -d "$dir" ] || return 1
  [ -L "$dir" ] && return 1
  [ -n "$(ls -A "$dir" 2>/dev/null)" ]
}


# Create a real directory on the target side when a link needs somewhere to live (.claude,
# .agents, .cursor/rules, assets). A real non-directory in the way is a conflict like any other.
ensure_dir() {
  local dir="$1"
  if [ -d "$dir" ]; then return 0; fi
  if [ -e "$dir" ]; then
    if [ "$YES" = 1 ]; then
      if holds_user_content "$dir"; then
        echo "refusing to delete $(rel "$dir"): it is a directory with your files in it." >&2
        skipped=$((skipped + 1))
        return 0
      fi
      if [ "$DRY_RUN" = 1 ]; then
        say "would replace $(rel "$dir")"
      else
        rm -rf "$dir"
        mkdir -p "$dir"
        say "replaced $(rel "$dir")"
      fi
      made=$((made + 1))
      return 0
    fi
    say "skipped $(rel "$dir") (exists; use --yes to replace)"
    skipped=$((skipped + 1))
    return 1
  fi
  if [ "$DRY_RUN" = 1 ]; then
    say "would mkdir $(rel "$dir")"
  else
    mkdir -p "$dir"
  fi
  made=$((made + 1))
  return 0
}

link() { # src dest label
  local src="$1" dest="$2" label="$3" r
  r="$(rel "$dest")"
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
    if [ "$YES" = 1 ]; then
      if holds_user_content "$dest"; then
        echo "refusing to delete $r: it is a real directory with your files in it." >&2
        echo "  move it aside yourself, or delete it deliberately, then re-run." >&2
        skipped=$((skipped + 1))
        return
      fi
      if [ "$DRY_RUN" = 1 ]; then
        say "would replace $r"
      else
        rm -rf "$dest"
        ln -s "$src" "$dest"
        say "replaced $r"
      fi
      made=$((made + 1))
      return
    fi
    say "skipped $r (exists; use --yes to replace)"
    if [ -d "$dest" ]; then
      say "  merge by hand if you want the pack's content there"
    fi
    skipped=$((skipped + 1))
    return
  fi
  if [ "$DRY_RUN" = 1 ]; then
    say "would link $r"
  else
    ln -s "$src" "$dest"
    say "$label linked"
  fi
  made=$((made + 1))
}

write_file() { # dest label content-cmd...
  local dest="$1" label="$2" r
  r="$(rel "$dest")"
  shift 2
  if [ -L "$dest" ]; then
    say "$label is a symlink — leaving it alone"
    skipped=$((skipped + 1))
    return
  fi
  if [ -e "$dest" ]; then
    if [ "$YES" = 1 ]; then
      if [ "$DRY_RUN" = 1 ]; then
        say "would replace $r"
      else
        "$@" > "$dest"
        say "replaced $r"
      fi
      made=$((made + 1))
      return
    fi
    say "skipped $r (exists; use --yes to replace)"
    skipped=$((skipped + 1))
    return
  fi
  if [ "$DRY_RUN" = 1 ]; then
    say "would write $r"
  else
    "$@" > "$dest"
    say "$label written"
  fi
  made=$((made + 1))
}

cursor_content() {
  cat <<'MDC'
---
description: Agent Web Pack — route website work to the right standard
alwaysApply: true
---

The project root AGENTS.md is the map. Read it before starting website work, then load only
the file it points at. Do not load the whole pack.
MDC
}

asset_patterns() {
  case "$PROFILE" in
    design) printf '%s\n' theme section motion font icons manifest ;;
    engineering) printf '%s\n' gate config security ;;
    full) printf '%s\n' '*' ;;
  esac
}

install_assets() {
  if [ "$PROFILE" = core ]; then return 0; fi
  # The assets directory exists for every non-core profile even before the pack ships any
  # matching subtree, so the resolution check below is uniform and later asset additions
  # have somewhere to land.
  ensure_dir "$TARGET/assets" || return 0
  local pat d
  while IFS= read -r pat; do
    for d in "$PACK/assets/"$pat; do
      if [ -d "$d" ]; then
        link "$d" "$TARGET/assets/$(basename "$d")" "assets/$(basename "$d")/"
      fi
    done
  done < <(asset_patterns)
}

dry_label=""
if [ "$DRY_RUN" = 1 ]; then dry_label=" (dry run — nothing will be written)"; fi

echo "Agent Web Pack → $TARGET"
echo "profile: $PROFILE$dry_label"
echo

# Every harness that reads AGENTS.md uses it directly.
link "$PACK/AGENTS.md" "$TARGET/AGENTS.md" "AGENTS.md"

# Claude Code reads CLAUDE.md, and only looks for skills in .claude/skills.
link "$PACK/AGENTS.md" "$TARGET/CLAUDE.md" "CLAUDE.md"
ensure_dir "$TARGET/.claude" || true
link "$PACK/.agents/skills" "$TARGET/.claude/skills" ".claude/skills"

# Shared location used by DeepSeek Harness and others.
ensure_dir "$TARGET/.agents" || true
if [ -e "$TARGET/.agents/skills" ] && [ ! -L "$TARGET/.agents/skills" ]; then
  say ".agents/skills already exists in the project — leaving it alone"
else
  link "$PACK/.agents/skills" "$TARGET/.agents/skills" ".agents/skills"
fi

# The skills and the map reference these by relative path, so they have to resolve from the
# project root too. Linked rather than copied for the same reason as everything else.
for dir in DOMAINS standards tokens rulesets schemas scripts; do
  if [ -d "$PACK/$dir" ]; then
    link "$PACK/$dir" "$TARGET/$dir" "$dir/"
  fi
done

install_assets

# Cursor reads project rules; a pointer saves maintaining a second copy.
ensure_dir "$TARGET/.cursor/rules" || true
write_file "$TARGET/.cursor/rules/agent-web-pack.mdc" ".cursor rule" cursor_content

if [ "$DRY_RUN" = 1 ]; then
  echo
  if [ "$made" = 0 ]; then
    say "nothing to do"
  fi
  echo "Dry run: $made operation(s) would be made, $skipped left alone. Nothing was written."
  exit 0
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

echo
echo "Verifying resolution"

required=("$TARGET/AGENTS.md" "$TARGET/CLAUDE.md" "$TARGET/.claude/skills" "$TARGET/.agents/skills" \
          "$TARGET/DOMAINS" "$TARGET/standards" "$TARGET/tokens" "$TARGET/rulesets" \
          "$TARGET/scripts" "$TARGET/schemas")
if [ "$PROFILE" != core ]; then
  required+=("$TARGET/assets")
fi

missing=0
for f in "${required[@]}"; do
  if [ -e "$f" ]; then say "resolves: ${f#"$TARGET"/}"; else say "missing: ${f#"$TARGET"/}"; missing=$((missing + 1)); fi
done
[ "$missing" -eq 0 ] || { echo "  $missing link(s) missing — the pack references them by relative path."; exit 1; }

echo
echo "Done. $made change(s), $skipped left alone."
if [ "$made" = 0 ]; then
  echo "nothing to do — the install is already up to date."
fi
echo
echo "Aider needs one line in .aider.conf.yml to read AGENTS.md:"
echo "  read: AGENTS.md"
