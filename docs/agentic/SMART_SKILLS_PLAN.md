# Dawid Smart Skills — approved scope (2026-12-05)

Goal: make skill selection useful and actionable without claiming that the MCP server can execute other ChatGPT plugins.

Acceptance:
1. Skill ranking ignores generic filler words, rewards exact names and relevant task terms, and does not rank unrelated skills from shared stopwords.
2. Existing `skill_select` supports optional `auto_load`; when enabled it returns bounded instructions for the best eligible skill, clearly labeled as untrusted reference material, without executing instructions.
3. Skill inventory, history and source precedence remain unchanged. No writes or external calls occur during selection.
4. Integration planning remains advisory: host must independently authorize and call other plugins; expose explicit next steps.
5. Focused regression tests, build and shared MCP smoke pass.

Constraints: preserve workspace isolation, tool permissions, no autonomous model/plugin execution, no Codex CLI, no runtime restart.