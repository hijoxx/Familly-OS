# Claude Code session hooks

## `session-start.sh`

Installs the .NET 10 SDK to `~/.dotnet` and exports `DOTNET_ROOT` + `PATH`
on every fresh Claude Code remote session container, so `dotnet build` and
`dotnet test` work for TDD without manual setup.

### Environment network allowlist (one-time, set on the Claude Code environment)

The script downloads itself from `raw.githubusercontent.com`, then the
`dotnet-install.sh` script downloads the SDK tarball from Microsoft's CDN.
The following hosts must be allowlisted on the session environment:

- `raw.githubusercontent.com`
- `builds.dotnet.microsoft.com`
- `aka.ms`
- `ci.dot.net`
- `dotnetcli.azureedge.net`
- `dotnetbuilds.azureedge.net`

Without those, the hook exits with `403 Unable to download …latest.version`
and `dotnet` is unavailable for the session.

### Running locally

Hooks only fire when `CLAUDE_CODE_REMOTE=true`. To smoke-test on a dev box:

```bash
CLAUDE_CODE_REMOTE=true CLAUDE_ENV_FILE=$(mktemp) ./.claude/hooks/session-start.sh
```
