#!/usr/bin/env bash
# Fetch the pinned copy of the fixture template. Nothing from it is committed here.
set -euo pipefail

REPO="https://github.com/spacemadev/Free-blue-star-tailwind-landing-page-template.git"
COMMIT="d87c4b96e3bc6b9af67d5e0f10ac99b3c12ae38b"
DEST="$(dirname "$0")/.work/blue-star"

if [ -d "$DEST/.git" ]; then
  HEAD="$(git -C "$DEST" rev-parse HEAD)"
  if [ "$HEAD" != "$COMMIT" ]; then
    echo "error: $DEST is at $HEAD, not the pinned $COMMIT" >&2
    echo "fix: rm -rf $DEST && $0" >&2
    exit 1
  fi
  echo "already present at the pinned commit $COMMIT: $DEST"
  exit 0
fi

mkdir -p "$(dirname "$DEST")"
git clone --quiet "$REPO" "$DEST"
git -C "$DEST" checkout --quiet "$COMMIT"
HEAD="$(git -C "$DEST" rev-parse HEAD)"
if [ "$HEAD" != "$COMMIT" ]; then
  echo "error: fresh clone of $REPO is at $HEAD, not the pinned $COMMIT" >&2
  exit 1
fi
echo "cloned $COMMIT into $DEST"
echo
echo "next (the gate measures this raw checkout, no build):"
echo "  python3 -m http.server 8899 --bind 127.0.0.1 --directory $DEST"
