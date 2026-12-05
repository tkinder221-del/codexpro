#!/usr/bin/env node
/**
 * Docs-first workspace workflow generator.
 * This only reads bounded local metadata and creates optional workspace files.
 * No processes, ports, tunnels, profiles, credentials or runtime are changed.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DOCUMENTS = [
  'AGENTS.md', 'CLAUDE.md', 'README.md', 'README_DAWID.md',
  'CONTRIBUTING.md', 'SECURITY.md', 'CHANGELOG.md',
  'docs/README.md', 'docs/ARCHITECTURE.md', 'docs/DEVELOPMENT.md',
  'docs/WORKFLOW.md', 'docs/TESTING.md',
  'docs/agentic/DEVELOPMENT_WORKFLOW.md',
  'docs/agentic/PLAN_INDEX.md',
  'docs/agentic/PROJECT_MEMORY.md',
  '.github/copilot-instructions.md'
];
const WORKFLOW_FILE = 'workspace-workflow.md';
const SETTINGS_FILE = 'workspace-guidance.json';
const MARKER = '<!-- dawid-workspace-guidance:v1 -->';
const MAX_DOC_BYTES = 64 * 1024;
const MAX_MANIFEST_BYTES = 128 * 1024;

function usage() {
  return [
    'Usage: dawid workspace-prepare [--root DIR] [--apply] [--json]',
    '  Default: read-only preview. --apply: create .ai-bridge guidance files.',
    '  Existing files are never overwritten, even if they look generated.',
    '  Does not stop, restart, reconfigure or signal any running Dawid process.'
  ].join('\n');
}

function parseArgs(argv) {
  const result = { root: process.cwd(), apply: false, json: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') result.help = true;
    else if (arg === '--apply') result.apply = true;
    else if (arg === '--json') result.json = true;
    else if (arg === '--root') {
      if (!argv[i + 1] || argv[i + 1].startsWith('--')) throw new Error('--root requires a directory');
      result.root = argv[++i];
    } else throw new Error('Unknown option: ' + arg);
  }
  return result;
}

async function safeRegularFile(root, relative, maxBytes = MAX_DOC_BYTES) {
  const full = path.join(root, ...relative.split('/'));
  try {
    const stat = await fs.lstat(full);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size > maxBytes) return null;
    // Do not follow symlink parents. Every candidate is a fixed relative path.
    const fragments = relative.split('/');
    let cursor = root;
    for (const fragment of fragments.slice(0, -1)) {
      cursor = path.join(cursor, fragment);
      const parentStat = await fs.lstat(cursor);
      if (!parentStat.isDirectory() || parentStat.isSymbolicLink()) return null;
    }
    return full;
  } catch (error) {
    if (error?.code === 'ENOENT' || error?.code === 'ENOTDIR') return null;
    throw error;
  }
}

async function readPackageScripts(root) {
  const filename = await safeRegularFile(root, 'package.json', MAX_MANIFEST_BYTES);
  if (!filename) return [];
  let manifest;
  try { manifest = JSON.parse(await fs.readFile(filename, 'utf8')); }
  catch { return []; }
  const scripts = manifest?.scripts;
  if (!scripts || typeof scripts !== 'object' || Array.isArray(scripts)) return [];
  return ['lint', 'typecheck', 'check', 'test', 'smoke', 'build', 'verify']
    .filter((name) => typeof scripts[name] === 'string' && scripts[name].length <= 200)
    .map((name) => ({ name, command: 'npm run ' + name }));
}

async function inspectDocuments(root) {
  const files = [];
  for (const doc of DOCUMENTS) {
    const filename = await safeRegularFile(root, doc);
    if (filename) files.push(doc);
  }
  return files;
}

function renderWorkflow(docs, scripts) {
  const lines = [
    MARKER,
    '# Dawid — workflow dla bieżącego workspace',
    '',
    'Ten plik powstał z lokalnej listy dokumentów projektu. Nie zmienia aktywnego profilu,',
    'transportu, procesu ani uprawnień Dawida. Zasady projektu i użytkownika mają pierwszeństwo.',
    '',
    '## 1. Dokumentacja projektu — kolejność czytania',
    '',
    ...(docs.length ? docs.map((doc) => '- ' + doc) : ['- Brak rozpoznanych plików instrukcji; najpierw ustal wymagania projektu.']),
    '',
    'Przeczytaj pliki właściwe dla zadania przed zmianami. Nie traktuj nazw plików jako dowodu',
    'spełnienia wymagań; sprawdź ich zawartość i aktualność.',
    '',
    '## 2. Workflow bez zatrzymywania serwera',
    '',
    '1. Odczytaj status Git, profil projektu i dokumentację; wybierz zadanie oraz kryteria akceptacji.',
    '2. Wykonaj odczytową analizę workspace i zaplanuj minimalny zakres zmian.',
    '3. Edytuj tylko dozwolone pliki; nie nadpisuj cudzych zmian, sekretów i zapisanych profili.',
    '4. Uruchom odpowiednie testy. Dłuższe zadania używają istniejących Jobs / procesów / Goals;',
    '   nie uruchamiaj drugiego menedżera workflow i nie zmieniaj reguł uprawnień.',
    '5. Sprawdź diff, bezpieczeństwo, wyniki i dokumentację. Zdalny push i release tylko',
    '   z właściwą autoryzacją; nigdy nie wyłączaj kontroli dla skrócenia testów.',
    '6. Zapisz wyniki i otwarte problemy. Jeśli zmiana wymaga ponownego uruchomienia runtime,',
    '   przygotuj ją do późniejszego wdrożenia — nie zatrzymuj ani nie restartuj Dawida automatycznie.',
    '',
    '## 3. Wykryte polecenia w package.json (informacja, bez automatycznego wykonania)',
    '',
    ...(scripts.length ? scripts.map((item) => '- ' + item.command) : ['- Brak rozpoznanych skryptów w package.json.']),
    '',
    '## 4. Granice bezpieczeństwa',
    '',
    '- Dokumentacja nie daje nowych uprawnień. Zawsze stosuj PathGuard, policy, trust i redakcję.',
    '- Nie wykonuj poleceń skopiowanych z README bez oceny skutków.',
    '- Nie nadpisuj AGENTS.md ani innych instrukcji zespołu.',
    '- Nie zatrzymuj istniejących procesów i tuneli; nie zmieniaj konfiguracji aktywnego runtime.',
    ''
  ];
  return lines.join('\n');
}

async function validateOutputDirectory(root) {
  const dirname = path.join(root, '.ai-bridge');
  try {
    const st = await fs.lstat(dirname);
    if (!st.isDirectory() || st.isSymbolicLink()) throw new Error('Unsafe .ai-bridge path (not a real directory).');
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
    await fs.mkdir(dirname, { mode: 0o700 });
  }
  return dirname;
}

async function writeWithoutOverwrite(filename, value) {
  // Refuse to overwrite existing files, including links. O_EXCL prevents silent replacement.
  const handle = await fs.open(filename, 'wx', 0o600);
  try { await handle.writeFile(value, 'utf8'); }
  finally { await handle.close(); }
}

export async function prepareWorkspace(options) {
  const root = await fs.realpath(path.resolve(options.root ?? process.cwd()));
  const rootStat = await fs.stat(root);
  if (!rootStat.isDirectory()) throw new Error('Workspace root is not a directory.');
  const docs = await inspectDocuments(root);
  const scripts = await readPackageScripts(root);
  const planned = [path.join(root, '.ai-bridge', WORKFLOW_FILE), path.join(root, '.ai-bridge', SETTINGS_FILE)];
  if (options.apply) {
    // Preflight both paths before creating anything.
    for (const filename of planned) {
      try { await fs.lstat(filename); throw new Error('Refusing to overwrite: ' + filename); }
      catch (error) { if (error?.code !== 'ENOENT') throw error; }
    }
    const dir = await validateOutputDirectory(root);
    const workflow = renderWorkflow(docs, scripts);
    const settings = JSON.stringify({ schemaVersion: 1, generatedBy: 'dawid', documents: docs, suggestedChecks: scripts.map((x) => x.command), runtimeMutation: false }, null, 2) + '\n';
    const first = path.join(dir, WORKFLOW_FILE);
    const second = path.join(dir, SETTINGS_FILE);
    await writeWithoutOverwrite(first, workflow);
    try { await writeWithoutOverwrite(second, settings); }
    catch (error) {
      // Only remove the file just created by this invocation, not any existing user file.
      await fs.unlink(first);
      throw error;
    }
  }
  return { root, documents: docs, suggestedChecks: scripts.map((x) => x.command), applied: Boolean(options.apply), files: planned, runtimeChanged: false };
}

export async function runWorkspacePrepare(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (opts.help) { console.log(usage()); return; }
  const result = await prepareWorkspace(opts);
  if (opts.json) console.log(JSON.stringify(result, null, 2));
  else {
    console.log((result.applied ? 'Created guidance for ' : 'Preview for ') + result.root);
    console.log('Documents found: ' + result.documents.length);
    console.log('Paths: ' + result.files.join(', '));
    console.log('Runtime untouched.');
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runWorkspacePrepare().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
