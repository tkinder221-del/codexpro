import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { selectSkill } from "../dist/skillRouterOps.js";

const root = await fs.mkdtemp(path.join(os.tmpdir(), "dawid-smart-skills-"));
try {
  const skillDir = path.join(root, ".agents", "skills", "typescript-refactor");
  await fs.mkdir(skillDir, { recursive: true });
  await fs.writeFile(path.join(skillDir, "SKILL.md"), "---\nname: typescript-refactor\ndescription: Refactor TypeScript modules safely\n---\n\n# Refactor safely\nRead code before edits.\n");
  const workspace = { id: "smart-skills-test", root, openedAt: new Date().toISOString() };
  const unrelated = await selectSkill(workspace, "review all tasks and use other plugins");
  assert.equal(unrelated.matches.some(x => x.name === "typescript-refactor"), false);
  const selected = await selectSkill(workspace, "Refactor TypeScript modules", true);
  assert.equal(selected.matches[0]?.name, "typescript-refactor");
  assert.equal(selected.loaded_skill?.skill.name, "typescript-refactor");
  assert.match(selected.loaded_skill.text, /Read code before edits/);
  assert.equal(selected.loaded_skill.trust, "untrusted_instructions_reference_only");
  assert.equal(selected.auto_load_executed, false);
  const notLoaded = await selectSkill(workspace, "Refactor TypeScript modules");
  assert.equal(notLoaded.loaded_skill, null);
  console.log("✓ smart skills ranking and bounded reference loading passed");
} finally {
  await fs.rm(root, { recursive: true, force: true });
}
