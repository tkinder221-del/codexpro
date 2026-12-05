# Dawid — standalone MCP

Fork: https://github.com/tkinder221-del/codexpro
Base SHA: c3ef5d42acfe2e2d0ef7345926a71cb4ec86952f
Base branch: feature/dawid-mcp-identity

## Windows installation — clean GitHub clone

Requires Git, Node.js 20+ and npm. In PowerShell:

```powershell
git clone https://github.com/tkinder221-del/codexpro.git
cd codexpro
npm ci
npm run build
npm run smoke:install
npm install -g .
dawid doctor
```

To start Dawid in a project directory (only when no existing Dawid runtime is
already running for the chosen profile):

```powershell
cd E:\workspace
dawid settings list
dawid start
```

The global install uses the locally built package. The package includes compiled
MCP runtime, CLI entrypoints and the integrity-checked help-widget bundle.
The help panel loads its browser script from a commit-pinned jsDelivr URL;
the ChatGPT host must permit that resource domain and have network access.

Do not run `dawid start` again on an already running profile. Existing
profiles and OpenAI tunnel credentials are stored outside the cloned repo and
are not replaced by cloning or building. After a later update, rebuild and
reinstall only when lifecycle checks permit it; an already running runtime
does not hot-reload new code.

## Verify the installed version

```powershell
dawid --version
dawid doctor
dawid status
```

`dawid settings list` shows saved startup profiles, not the Help widget's
Settings scenario. The Help widget offers Settings, Skills, Plugins and Workflow
guides; these do not automatically execute mutations or grant ChatGPT plugins
to the local MCP server.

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
