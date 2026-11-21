// Dawid's process-local compatibility adapter. Runs before legacy runtime imports.
import os from 'node:os';
import path from 'node:path';

const env = process.env;
env.DAWID_PRODUCT = '1';
const home = env.DAWID_HOME || env.CODEXPRO_HOME ||
  path.join(env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), 'CodexPro-Dawid');

// Never inherit another product's active workspace or network endpoint by accident.
const isolated = ['ROOT', 'ALLOWED_ROOTS', 'PORT', 'HOST', 'HTTP_TOKEN',
  'OPERATION_DIR', 'CHECKPOINT_DIR', 'ACTIVITY_DIR', 'TRUST_DIR',
  'GOAL_DIR', 'JOB_DIR', 'BATCH_DIR'];
for (const name of isolated) {
  if (env['DAWID_' + name] === undefined) delete env['CODEXPRO_' + name];
}
for (const [name, value] of Object.entries({...env})) {
  if (name.startsWith('DAWID_') && name !== 'DAWID_HOME') {
    env['CODEXPRO_' + name.slice('DAWID_'.length)] = value;
  }
}
env.CODEXPRO_HOME = path.resolve(home);
env.CODEXPRO_OPERATION_DIR ??= path.join(home, 'operations');
env.CODEXPRO_CHECKPOINT_DIR ??= path.join(home, 'checkpoints');
env.CODEXPRO_ACTIVITY_DIR ??= path.join(home, 'activity');
env.CODEXPRO_TRUST_DIR ??= path.join(home, 'trust');
env.CODEXPRO_GOAL_DIR ??= path.join(home, 'goals');
env.CODEXPRO_JOB_DIR ??= path.join(home, 'jobs');
env.CODEXPRO_BATCH_DIR ??= path.join(home, 'batches');
env.CODEXPRO_PORT ??= '8799';
// The CLI itself still accepts --root/--project/--allow-root.
