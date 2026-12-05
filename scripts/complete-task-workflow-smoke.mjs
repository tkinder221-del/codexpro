import assert from "node:assert/strict";
import { completeTaskWorkflow } from "../dist/integrationRouterOps.js";
const workflow=completeTaskWorkflow();
assert.equal(workflow.mode,"complete_authorized_task");
assert.deepEqual(workflow.stages.map(s=>s.id),["orient","route","execute","verify","deliver"]);
assert.match(workflow.continuation,/without requesting permission already granted/);
assert.ok(workflow.ask_only_when.some(s=>s.includes("explicit user approval")));
assert.ok(workflow.boundaries.some(s=>s.includes("host permissions")));
console.log("✓ complete-task workflow contract passed");
