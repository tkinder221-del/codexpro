#!/usr/bin/env node
process.env.VPS_PRODUCT = '1';
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('VPS MCP stdio server\n\nUsage: vps-mcp --root <path> [--allow-root <path>]\n       vps-mcp --version');
} else {
  await import('../dist/stdio.js');
}
