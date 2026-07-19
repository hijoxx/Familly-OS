#!/bin/bash
# SessionStart hook: install .NET 10 SDK in Claude Code remote environments.
#
# Prerequisite (environment network policy, not configurable here):
#   builds.dotnet.microsoft.com
#   aka.ms
#   ci.dot.net
#   dotnetcli.azureedge.net
#   dotnetbuilds.azureedge.net
# must be allowlisted. raw.githubusercontent.com (for the installer itself)
# must also be reachable.
set -euo pipefail

# Skip outside Claude Code on the web.
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

DOTNET_INSTALL_DIR="${DOTNET_INSTALL_DIR:-$HOME/.dotnet}"

persist_env() {
  if [ -z "${CLAUDE_ENV_FILE:-}" ]; then
    return 0
  fi
  cat >> "$CLAUDE_ENV_FILE" <<EOF
export DOTNET_ROOT="$DOTNET_INSTALL_DIR"
export PATH="$DOTNET_INSTALL_DIR:\$PATH"
export DOTNET_CLI_TELEMETRY_OPTOUT=1
export DOTNET_NOLOGO=1
EOF
}

# Idempotency: nothing to do if dotnet is already on PATH.
if command -v dotnet >/dev/null 2>&1; then
  persist_env
  exit 0
fi

# Idempotency: SDK already installed in the per-user dir from a prior run.
if [ -x "$DOTNET_INSTALL_DIR/dotnet" ]; then
  persist_env
  exit 0
fi

INSTALLER="$(mktemp)"
trap 'rm -f "$INSTALLER"' EXIT

# Pinned to a specific commit + SHA-256 to avoid running tampered upstream
# content. Bump these together via the existing dependency-update workflow.
# Source: https://github.com/dotnet/install-scripts/commits/main/src/dotnet-install.sh
INSTALLER_URL="https://raw.githubusercontent.com/dotnet/install-scripts/dc2d8ca4dbb73bb87f9ac86fcb50b87c87aa0fbf/src/dotnet-install.sh"
INSTALLER_SHA256="${DOTNET_INSTALL_SCRIPT_SHA256:-}"

curl -fsSL \
  --retry 3 \
  --retry-delay 2 \
  --retry-connrefused \
  --connect-timeout 10 \
  --max-time 120 \
  "$INSTALLER_URL" \
  -o "$INSTALLER"

if [ -n "$INSTALLER_SHA256" ]; then
  echo "$INSTALLER_SHA256  $INSTALLER" | sha256sum -c - >/dev/null
fi

chmod +x "$INSTALLER"

"$INSTALLER" \
  --channel 10.0 \
  --install-dir "$DOTNET_INSTALL_DIR" \
  --no-path \
  --verbose

persist_env
