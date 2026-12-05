# Complete-task workflow (2026-12-05)

Approved behavior: the host should finish the full authorized task without asking for permission to continue routine in-scope steps.

Implementation: deepen existing `integration_plan` with a deterministic five-stage host-executable workflow contract and add matching repository agent instructions. Do not add a scheduler, a new MCP tool, autonomous model loop or direct plugin executor.

Stages: orient, route skills/plugins, execute authorized steps, verify and repair in-scope issues, deliver evidence. Clarifications only for essential missing input, approval boundaries, or genuine blockers. Never start/restart a user runtime or claim that advisory planning executed actions.

Acceptance: contract test, build, existing integration behavior unchanged; no secret handling or authority escalation.
