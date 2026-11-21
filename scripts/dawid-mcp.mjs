#!/usr/bin/env node
import './dawid-env.mjs';
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Dawid MCP stdio server\n\nUsage: dawid-mcp --root <path> [--allow-root <path>]\n       dawid-mcp --version');
} else {
  await import('../dist/stdio.js');
}
