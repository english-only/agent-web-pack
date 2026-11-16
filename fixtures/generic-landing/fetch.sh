#!/usr/bin/env bash
# Fetch the pinned copy of the fixture template. Nothing from it is committed here.
set -euo pipefail

REPO="https://github.com/spacemadev/Free-blue-star-tailwind-landing-page-template.git"
COMMIT="d87c4b96e3bc6b9af67d5e0f10ac99b3c12ae38b"
DEST="$(dirname "$0")/.work/blue-star"

if [ -d "$DEST/.git" ]; then
  echo "already present: $DEST"
  exit 0
fi

mkdir -p "$(dirname "$DEST")"
git clone --quiet "$REPO" "$DEST"
git -C "$DEST" checkout --quiet "$COMMIT"
echo "cloned $COMMIT into $DEST"
echo
echo "next:"
echo "  cd $DEST && npm install && npm run build"
echo "  python3 -m http.server 8899 --bind 127.0.0.1"
