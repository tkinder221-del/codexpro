import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const fixture=fs.mkdtempSync(path.join(os.tmpdir(),'dawid-parity-'));
const root=path.join(fixture,'root');
fs.mkdirSync(root);
async function inspect(entry,env) {
  const transport=new StdioClientTransport({
    command:process.execPath,
    args:[entry,'--root',root,'--tool-mode','full','--bash','safe'],
    env:{...process.env,...env}
  });
  const client=new Client({name:'dawid-contract-test',version:'1.0.0'});
  try {
    await client.connect(transport);
    const tools=await client.listTools();
    return {
      name:client.getServerVersion()?.name,
      tools:tools.tools.map(t=>({name:t.name,inputSchema:t.inputSchema,outputSchema:t.outputSchema})).sort((a,b)=>a.name.localeCompare(b.name))
    };
  } finally { await client.close(); }
}
try {
  const original=await inspect('dist/stdio.js',{
    CODEXPRO_ROOT:root,CODEXPRO_ALLOWED_ROOTS:root,
    CODEXPRO_HOME:path.join(fixture,'codexpro'),
    CODEXPRO_ALLOW_NO_HTTP_TOKEN:'1'
  });
  const dawid=await inspect('scripts/dawid-mcp.mjs',{
    DAWID_ROOT:root,DAWID_ALLOWED_ROOTS:root,
    DAWID_HOME:path.join(fixture,'dawid'),
    DAWID_ALLOW_NO_HTTP_TOKEN:'1',
    CODEXPRO_ROOT:path.join(fixture,'not-the-workspace')
  });
  assert.equal(dawid.name,'Dawid');
  assert.deepEqual(dawid.tools,original.tools);
  assert.ok(dawid.tools.length>0);
  const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
  assert.deepEqual(Object.keys(pkg.bin).sort(),['dawid','dawid-mcp','dawid-mcp-http']);
  console.log('Dawid MCP parity verified:',dawid.tools.length,'tool schemas; server:',dawid.name);
} finally {
  fs.rmSync(fixture,{recursive:true,force:true,maxRetries:8,retryDelay:120});
}
