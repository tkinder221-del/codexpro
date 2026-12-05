import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { helpWidgetHtml } from '../dist/helpWidget.js';

const asset = readFileSync(new URL('../assets/dawid-help.js', import.meta.url));
const sri = 'sha256-' + createHash('sha256').update(asset).digest('base64');
assert.ok(helpWidgetHtml.includes(`integrity="${sri}"`), 'help widget asset SRI mismatch: publish a pinned asset revision and update HTML');
assert.match(helpWidgetHtml, /src="https:\/\/cdn\.jsdelivr\.net\/gh\/tkinder221-del\/codexpro@[a-f0-9]{40}\/assets\/dawid-help\.js"/);
assert.doesNotMatch(helpWidgetHtml, /<script>/, 'inline JavaScript blocked by ChatGPT CSP');
console.log('Help widget immutable asset URL and SRI verified');
