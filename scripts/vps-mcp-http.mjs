#!/usr/bin/env node
process.env.VPS_PRODUCT = '1';
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('VPS MCP HTTP server\n\nUsage: vps-mcp-http --root <path> --port 8799\n       vps-mcp-http --version');
} else {
  await import('../dist/http.js');
}
