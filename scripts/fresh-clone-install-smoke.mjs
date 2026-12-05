import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { helpWidgetHtml } from '../dist/helpWidget.js';

const result = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
  encoding: 'utf8', windowsHide: true, shell: process.platform === 'win32',
  maxBuffer: 8 * 1024 * 1024
});
assert.equal(result.status, 0, result.stderr || result.stdout);
const files = new Set(JSON.parse(result.stdout)[0].files.map(file => file.path));
for (const name of ['dist/http.js', 'dist/server.js', 'dist/helpWidget.js',
  'assets/dawid-help.js', 'scripts/dawid.mjs', 'scripts/dawid-mcp-http.mjs']) {
  assert.ok(files.has(name), 'missing install artifact: ' + name);
}
const bundle = readFileSync(new URL('../assets/dawid-help.js', import.meta.url));
const sri = 'sha256-' + createHash('sha256').update(bundle).digest('base64');
assert.ok(helpWidgetHtml.includes('integrity="' + sri + '"'), 'help bundle SRI mismatch');
assert.ok(helpWidgetHtml.includes('cdn.jsdelivr.net/gh/tkinder221-del/codexpro@'), 'missing pinned CDN asset');
console.log('Install package includes CLI, compiled MCP server, help widget and verified bundle');
