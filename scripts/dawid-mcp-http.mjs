#!/usr/bin/env node
process.env.DAWID_PRODUCT = '1';
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log('Dawid MCP HTTP server\n\nUsage: dawid-mcp-http --root <path> --port 8799\n       dawid-mcp-http --version');
} else {
  await import('../dist/http.js');
}
