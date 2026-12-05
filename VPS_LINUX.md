# VPS — Debian 13 MCP bridge

Independent Linux variant of Dawid, based on the same MCP tool implementation.

## Install on Debian VPS

Node.js >=20 and git required. Build and install from this branch:

```bash
sudo -u brainsoft3-agent -H git clone --branch feature/vps-linux https://github.com/tkinder221-del/codexpro.git /var/lib/brainsoft3-agent/vps-source
cd /var/lib/brainsoft3-agent/vps-source
npm ci
npm run build
npm pack
```

Install the resulting `vps-0.34.3.tgz` as root using `npm install -g ./vps-0.34.3.tgz`, then check `vps --version`.

Configure the allowed workspace as `brainsoft3-agent`:

```bash
sudo -u brainsoft3-agent env HOME=/var/lib/brainsoft3-agent VPS_HOME=/var/lib/brainsoft3-agent/.local/share/CodexPro-VPS vps setup
```

Use a separate OpenAI Secure MCP Tunnel ID or an authenticated HTTPS MCP endpoint. Name the ChatGPT custom connector **vps**. Do not share tunnel IDs between Dawid and VPS. The pre-existing Python `vps-agent` is a separate service; avoid port conflicts.

## Intended invocation

```text
Use vps. Call server_config, then open_current_workspace with include_tree=false.
```

## Important

This branch is an initial Linux adaptation. Build, runtime identity, tool compatibility, and live tunnel connection must be verified on Debian before production use. Keep the original Dawid installation unchanged.
