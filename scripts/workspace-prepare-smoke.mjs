import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { prepareWorkspace } from './workspace-prepare.mjs';

const script = fileURLToPath(new URL('./dawid.mjs', import.meta.url));
const root = await fs.mkdtemp(path.join(os.tmpdir(), 'dawid-workspace-guidance-'));
async function exists(filename) {
  try { await fs.lstat(filename); return true; }
  catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}
try {
  await fs.writeFile(path.join(root, 'AGENTS.md'), '# Important project rules\n', 'utf8');
  await fs.writeFile(path.join(root, 'README.md'), '# Local project\n', 'utf8');
  await fs.writeFile(path.join(root, 'package.json'), JSON.stringify({ private: true, scripts: { test: 'node tests.mjs', build: 'tsc', unsafe: 'rm -rf /' } }), 'utf8');

  const preview = await prepareWorkspace({ root, apply: false });
  assert.equal(preview.applied, false);
  assert.equal(preview.runtimeChanged, false);
  assert.deepEqual(preview.documents, ['AGENTS.md', 'README.md']);
  assert.deepEqual(preview.suggestedChecks, ['npm run test', 'npm run build']);
  assert.equal(await exists(path.join(root, '.ai-bridge')), false);

  const run = spawnSync(process.execPath, [script, 'workspace-prepare', '--root', root, '--apply', '--json'], { encoding: 'utf8', timeout: 10000 });
  assert.equal(run.status, 0, run.stderr || run.stdout);
  const output = JSON.parse(run.stdout);
  assert.equal(output.applied, true);
  assert.equal(output.runtimeChanged, false);
  const folder = path.join(root, '.ai-bridge');
  const workflow = await fs.readFile(path.join(folder, 'workspace-workflow.md'), 'utf8');
  assert.match(workflow, /AGENTS\.md/);
  assert.match(workflow, /README\.md/);
  assert.match(workflow, /nie zatrzymuj ani nie restartuj Dawida automatycznie/);
  assert.doesNotMatch(workflow, /rm -rf/);
  const settings = JSON.parse(await fs.readFile(path.join(folder, 'workspace-guidance.json'), 'utf8'));
  assert.equal(settings.runtimeMutation, false);
  assert.deepEqual(settings.documents, ['AGENTS.md', 'README.md']);

  const duplicate = spawnSync(process.execPath, [script, 'workspace-prepare', '--root', root, '--apply'], { encoding: 'utf8', timeout: 10000 });
  assert.notEqual(duplicate.status, 0, 'must not overwrite generated or user-edited file');
  const existing = await fs.readFile(path.join(folder, 'workspace-workflow.md'), 'utf8');
  assert.equal(existing, workflow);

  // The initializer must not follow symlinked documentation paths.
  const linkRoot = path.join(root, 'linked-docs');
  await fs.mkdir(linkRoot);
  try {
    await fs.symlink(path.join(root, 'AGENTS.md'), path.join(linkRoot, 'AGENTS.md'));
    const linked = await prepareWorkspace({ root: linkRoot, apply: false });
    assert.ok(!linked.documents.includes('AGENTS.md'));
  } catch (error) {
    if (!['EPERM', 'EACCES', 'ENOTSUP'].includes(error?.code)) throw error;
  }

  console.log('workspace preparation smoke passed (preview, apply, docs, non-overwrite, no runtime mutation)');
} finally {
  await fs.rm(root, { recursive: true, force: true, maxRetries: 12, retryDelay: 200 });
}
