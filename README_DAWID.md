# Dawid — standalone MCP

Fork: https://github.com/tkinder221-del/codexpro
Base SHA: c3ef5d42acfe2e2d0ef7345926a71cb4ec86952f
Base branch: feature/dawid-mcp-identity

## Windows installation

    npm install -g E:\workspace\dawid\dawid-0.34.2.tgz
    npx --yes --package=https://github.com/tkinder221-del/codexpro/releases/download/v0.34.3/dawid-0.34.3.tgz dawid --version
    dawid --version
    cd E:\workspace\MyProject
    dawid start

Exposed commands: dawid, dawid-mcp, dawid-mcp-http. The package contains
compiled dist and needs neither CodexPro nor a source checkout.

## Isolation

Data home: %LOCALAPPDATA%\CodexPro-Dawid (reuses previously saved key).
Default port: 8799. DAWID_HOME and DAWID_* customize runtime settings.
CODEXPRO_HOME stays available as a legacy home override.
Profiles, runtime/PIDs, trust, logs, jobs, Goals and checkpoints are stored
under Dawid home. Use distinct tunnel IDs and ports for concurrent runtimes.
dawid start defaults to current directory, not the source folder;
--root, --project and --allow-root remain accepted.

## Compatibility and authorship

MCP server identifies as Dawid. Tool names and JSON schemas are preserved.
MIT license, PracticalSwan and contributors remain credited.
