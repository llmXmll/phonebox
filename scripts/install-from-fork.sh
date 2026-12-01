#!/usr/bin/env bash
# Builds and installs the PhoneBox agent from this fork's source (macOS and Linux), so the fork's own changes run:
# the update security review and its popup included. The release builds that setup.sh downloads come from upstream
# (ersinkoc/phonebox) and do not have them.
#
#   curl -fsSL https://raw.githubusercontent.com/llmXmll/phonebox/main/scripts/install-from-fork.sh | bash
#   curl -fsSL https://raw.githubusercontent.com/llmXmll/phonebox/main/scripts/install-from-fork.sh | bash -s -- --branch <name>
#
# Run setup.sh once first: it installs adb, the phone app and the helpers. Run this again to update after you
# click "Sync fork" on GitHub. Settings are kept (they live outside the install folder).
#
# Options:
#   --branch <name>   build this branch instead of main
#   --dir <path>      where the source is kept (default: ~/phonebox-src)
#   --repo <url>      clone from another repository (default: https://github.com/llmXmll/phonebox.git)
set -euo pipefail

repo_url="https://github.com/llmXmll/phonebox.git"
branch="main"
dir="$HOME/phonebox-src"
while [ $# -gt 0 ]; do
  case "$1" in
    --branch|--dir|--repo)
      if [[ $# -lt 2 || -z $2 || $2 == -* ]]; then echo "$1 needs a value" >&2; exit 2; fi
      case "$1" in --branch) branch="$2" ;; --dir) dir="$2" ;; --repo) repo_url="$2" ;; esac
      shift ;;
    -h|--help) sed -n '2,16p' "$0"; exit 0 ;;
    *) echo "unknown option: $1" >&2; exit 2 ;;
  esac
  shift
done

have() { command -v "$1" >/dev/null 2>&1; }
step() { printf '\n==> %s\n' "$1"; }

have git || { echo "git is needed: on macOS run xcode-select --install" >&2; exit 1; }

step "Checking for the .NET 10 SDK"
# the agent targets net10.0 and the installed build needs the .NET 10 runtime: a newer SDK alone is not enough
if [ -x "$HOME/.dotnet/dotnet" ]; then export PATH="$HOME/.dotnet:$PATH"; fi
if ! have dotnet || ! dotnet --list-sdks 2>/dev/null | grep -q '^10\.'; then
  echo "    installing it into ~/.dotnet with Microsoft's dotnet-install.sh (no admin password needed)"
  curl -fsSL https://dot.net/v1/dotnet-install.sh -o "${TMPDIR:-/tmp}/dotnet-install.sh"
  bash "${TMPDIR:-/tmp}/dotnet-install.sh" --channel 10.0 --install-dir "$HOME/.dotnet"
  export PATH="$HOME/.dotnet:$PATH"
fi
dotnet --list-sdks | grep -q '^10\.' || { echo "The .NET 10 SDK is still missing: https://dotnet.microsoft.com/download/dotnet/10.0" >&2; exit 1; }

step "Getting the source ($branch) into $dir"
if [ -d "$dir/.git" ]; then
  git -C "$dir" fetch --quiet origin "$branch"
  git -C "$dir" checkout --quiet -B "$branch" "origin/$branch"
else
  git clone --quiet --branch "$branch" "$repo_url" "$dir"
fi
echo "    at $(git -C "$dir" log -1 --format='%h %s')"

step "Building and installing (scripts/install.sh --autostart)"
"$dir/scripts/install.sh" --autostart

step "Done"
echo "    The agent now runs your fork's build. Settings: http://127.0.0.1:8765"
echo "    New releases are checked by Claude first; the popup on the settings page shows the results."
echo "    To update later: Sync fork on GitHub, then run this script again."
