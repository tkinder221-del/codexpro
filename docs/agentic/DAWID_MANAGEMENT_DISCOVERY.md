# Dawid: Settings, Skills, Plugin Connections, Workflows — discovery plan

Status: Proposed (not an implementation or approval to alter runtime)
Date: 2026-12-05

## Goal
Provide one clear, safe management experience for Dawid's settings, reusable Skills, authorized external-plugin cooperation and existing workflow primitives.

## Current verified baseline
- Existing MCP tools expose runtime configuration, effective policy, skill selection/loading/creation/recording, handoff, jobs and Goals.
- Host-connected ChatGPT plugins are separate from Dawid server capabilities. A server-side list of installed ChatGPT plugins or automatic access to their credentials is **not** assumed.
- Help widget PRs #11 and #12 repaired the help UI transport, not settings/workflow management.
- The active operator tunnel/runtime must remain untouched. Local changes to scripts/dawid.mjs must not be overwritten.

## Discovery work (read-only)
1. Inventory exact tool registration, gates and payload contracts in src/server.ts, skills modules, profile/CLI settings, policy, jobs, Goals and MCP App resources.
2. Identify which controls can safely be shown in a read-only panel; define unavailable/disabled/no-permission states and no-secret display contracts.
3. Identify existing host-authorized plugin handoff patterns. Do not invent direct access from Dawid to ChatGPT's plugin connections.
4. Map workflow capabilities onto existing handoff, jobs and Goals; no duplicate scheduler, model router or autonomous execution loop.
5. Produce acceptance tests and an architecture decision before implementing mutation features.

## Proposed user experience
- **Settings:** read-only runtime/profile overview, capability gates and policy explanation. Mutations require a separate approved scope.
- **Skills:** list, search and inspect existing Skills. Creation/updates must use guarded existing tools and explicit approval.
- **Plugins:** explain available host integrations vs configured Dawid integrations, with accurate connectivity/permission status. Never copy or store external plugin credentials.
- **Workflows:** inspect stage progress, task/job outcomes and handoff artifacts using existing primitives; explicit consent for external effects.

## Security / compatibility requirements
Preserve PathGuard, auth, redaction, trust and capability gates. No profile, tunnel, key, process or server lifecycle mutation. No Codex CLI. Keep MCP Apps CSP-compatible external assets and their integrity checks. Respect AGENTS.md and DEVELOPMENT_WORKFLOW.md.

## Implementation milestones (each requires its own approved spec and reviewable PR)
1. Inventory and contract tests for current tools; precise capability matrix.
2. Read-only management UI with missing-capability states and focused smoke tests.
3. Authorized Skills/settings mutations through existing guarded APIs.
4. Workflow presentation and opt-in host-plugin coordination, only where client capability evidence supports it.

## Acceptance criteria for this planning PR
- This document alone does not change runtime behavior.
- No unsupported claim of plugin interoperability or automation.
- Explicit separation of host-plugin authority from Dawid server tools.
- Implementation remains gated on a reviewed spec, tests and user-approved scope.
