#!/usr/bin/env sh
# Links @ixaya/manager-design-tokens into node_modules from a local checkout.
#
# The tokens live in their own repository (Ixaya/design-tokens) and their own
# package. This script is for working on the components before that package is
# published: it packs the sibling checkout and unpacks it where Node will find it,
# so this repository never carries a second copy of a colour.
#
#   ./scripts/link-tokens.sh ../design-tokens
#
# Not part of the published artefact and not needed by a consumer.
set -eu

SRC="${1:-../design-tokens}"
TARGET="node_modules/@ixaya/manager-design-tokens"

if [ ! -f "$SRC/package.json" ]; then
  echo "link-tokens: no package.json in $SRC" >&2
  exit 1
fi

PACK_OUT=$(mktemp)
npm pack --silent --pack-destination "$(dirname "$PACK_OUT")" "$SRC" >"$PACK_OUT"
TGZ="$(dirname "$PACK_OUT")/$(tail -n 1 "$PACK_OUT")"

mkdir -p "$TARGET"
tar -xzf "$TGZ" -C "$TARGET" --strip-components=1
rm -f "$TGZ" "$PACK_OUT"

echo "link-tokens: @ixaya/manager-design-tokens linked from $SRC"
