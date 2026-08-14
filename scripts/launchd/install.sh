#!/usr/bin/env bash
#
# Installs the weekly scan as a launchd agent.
#
# Run by Bruno, not by the agent — it changes machine state, so it is an
# owner-gated step (masterplan Sprint 10).
#
#   ./scripts/launchd/install.sh            install or reinstall
#   ./scripts/launchd/install.sh --dry-run  show what would happen
#   ./scripts/launchd/install.sh --uninstall
#
# Idempotent: reinstalling replaces the existing job rather than stacking a
# second one.

set -euo pipefail

LABEL="dev.jaamaa.ossq"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TEMPLATE="$REPO/scripts/launchd/$LABEL.plist"
TARGET="$HOME/Library/LaunchAgents/$LABEL.plist"

DRY_RUN=0
UNINSTALL=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    --uninstall) UNINSTALL=1 ;;
    *) echo "unknown option: $arg" >&2; exit 2 ;;
  esac
done

say() { printf '> %s\n' "$1"; }

if [ "$UNINSTALL" = "1" ]; then
  if [ "$DRY_RUN" = "1" ]; then
    say "would unload and remove $TARGET"
    exit 0
  fi
  launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
  rm -f "$TARGET"
  say "removed $LABEL"
  exit 0
fi

NODE_BIN="$(command -v node || true)"
if [ -z "$NODE_BIN" ]; then
  echo "node not found on PATH" >&2
  exit 1
fi

# Node must be new enough to strip types without a flag, since the job runs
# src/cli.ts directly and launchd passes no flags.
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
if [ "$NODE_MAJOR" -lt 22 ]; then
  echo "node $NODE_MAJOR is too old: the job runs TypeScript directly and needs >= 22.18" >&2
  exit 1
fi

if ! command -v gh >/dev/null 2>&1; then
  echo "gh not found on PATH — the scan would fall back to the tokenless atom path" >&2
fi

RENDERED="$(mktemp)"
trap 'rm -f "$RENDERED"' EXIT
sed -e "s|__NODE__|$NODE_BIN|g" -e "s|__REPO__|$REPO|g" "$TEMPLATE" > "$RENDERED"

if ! plutil -lint "$RENDERED" >/dev/null; then
  echo "rendered plist is malformed" >&2
  exit 1
fi

if [ "$DRY_RUN" = "1" ]; then
  say "would install $TARGET"
  say "  node: $NODE_BIN"
  say "  repo: $REPO"
  say "  schedule: Monday 09:00 local (Australia/Melbourne)"
  say "plist lints clean"
  exit 0
fi

mkdir -p "$HOME/Library/LaunchAgents" "$REPO/runs"
cp "$RENDERED" "$TARGET"

# bootout first so a reinstall replaces rather than stacks.
launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$TARGET"

say "installed $LABEL — Monday 09:00 local"
say "check with: launchctl print gui/$(id -u)/$LABEL"
say "run it now: launchctl kickstart -p gui/$(id -u)/$LABEL"
