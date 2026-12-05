import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net from 'node:net';
import {spawn,spawnSync} from 'node:child_process';

const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'dawid-standalone-'));
const home=path.join(tmp,'dawid-state');
const originalHome=path.join(tmp,'codexpro-state');
const roots=[path.join(tmp,'project-a'),path.join(tmp,'project-b')];
for(const folder of [home,originalHome,...roots]) fs.mkdirSync(folder,{recursive:true});
const sentinel=path.join(originalHome,'owned-by-codexpro.txt');
fs.writeFileSync(sentinel,'preserve-original\n');
const cli=path.resolve('scripts/dawid.mjs');
const baseCli=path.resolve('scripts/codexpro.mjs');
// Keep inherited integration-host DAWID_* settings out of isolated fixture runtimes.
const cleanEnv=Object.fromEntries(Object.entries(process.env).filter(([key])=>!key.startsWith('DAWID_')&&!key.startsWith('CODEXPRO_')));
const dawidEnv={...cleanEnv,DAWID_HOME:home,DAWID_ALLOW_NO_HTTP_TOKEN:'1',CODEXPRO_ROOT:path.join(tmp,'unrelated-workspace')};
const oldEnv={...cleanEnv,CODEXPRO_HOME:originalHome,CODEXPRO_ALLOW_NO_HTTP_TOKEN:'1'};
function run(argv,cwd,env=dawidEnv,command=cli){
  const result=spawnSync(process.execPath,[command,...argv],{cwd,env,encoding:'utf8',timeout:20000});
  assert.equal(result.status,0,'CLI failed: '+(result.stderr||result.stdout));
  return result.stdout;
}
function alive(pid){try{process.kill(pid,0);return true;}catch{return false;}}
async function port(){
  return new Promise((resolve,reject)=>{
    const server=net.createServer();
    server.on('error',reject);
    server.listen(0,'127.0.0.1',()=>{const p=server.address().port;server.close(()=>resolve(p));});
  });
}
async function awaitReady(p,child,label){
  const deadline=Date.now()+16000;
  while(Date.now()<deadline){
    if(child.exitCode!==null) throw new Error(label+' quit before port ready');
    try {const response=await fetch('http://127.0.0.1:'+p+'/healthz',{signal:AbortSignal.timeout(600)}); if(response.ok) return;} catch{}
    await new Promise(r=>setTimeout(r,180));
  }
  throw new Error(label+' never became ready');
}
const children=[];
function start(command,root,cwd,env,p){
  const args=[command,'start','--tunnel','none','--no-auth','--no-profile','--headless','--port',String(p),'--bash','off','--write','off'];
  if(root) args.push('--root',root);
  const c=spawn(process.execPath,args,{cwd,env,stdio:['pipe','ignore','pipe'],windowsHide:true});
  children.push(c);
  return c;
}
try {
  const normalizeWorkspace = (value) => path.normalize(fs.realpathSync.native(value)).toLowerCase();
  for (const [argv,cwd,expected] of [[['status'],roots[0],roots[0]],[['status'],roots[1],roots[1]],[['status','--root',roots[1]],roots[0],roots[1]]]) {
    const output=run(argv,cwd);
    assert.ok(output.toLowerCase().includes(normalizeWorkspace(expected)),`wrong workspace for ${argv.join(' ')}: ${output}`);
  }
  const p1=await port(),p2=await port(),p3=await port();
  assert.equal(new Set([p1,p2,p3]).size,3);
  const base=start(baseCli,roots[1],roots[1],oldEnv,p2);
  const dawid=start(cli,null,roots[0],dawidEnv,p1);
  const dawidSecond=start(cli,null,roots[1],dawidEnv,p3);
  await Promise.all([awaitReady(p1,dawid,'Dawid'),awaitReady(p2,base,'test CodexPro'),awaitReady(p3,dawidSecond,'second Dawid')]);
  let readyStatus;
  const statusDeadline=Date.now()+8000;
  while(Date.now()<statusDeadline){
    readyStatus=JSON.parse(run(['status','--root',roots[0],'--json'],roots[1]));
    if(readyStatus.state==='running') break;
    await new Promise(r=>setTimeout(r,130));
  }
  assert.equal(readyStatus?.state,'running','Dawid runtime ownership was not registered');
  const stopped=run(['stop','--root',roots[0],'--json'],roots[1]);
  assert.ok(stopped,'stop produced a response');
  await new Promise(r=>setTimeout(r,450));
  assert.equal(alive(base.pid),true,'Dawid stop terminated test CodexPro launcher');
  assert.equal(alive(dawidSecond.pid),true,'Dawid stop terminated a different Dawid workspace');
  assert.equal(fs.readFileSync(sentinel,'utf8'),'preserve-original\n');
  console.log('Dawid two-workspace + parallel-runtime + exclusive stop smoke passed');
} finally {
  for(const child of children) {
    if(!alive(child.pid)) continue;
    // Test-owned child may close stdin before teardown; ignore only expected pipe errors.
    child.stdin.on('error', (error) => {
      if (error.code !== 'EPIPE' && error.code !== 'ERR_STREAM_DESTROYED') console.error('fixture stdin cleanup:', error.message);
    });
    if (!child.stdin.destroyed && child.stdin.writable) child.stdin.end('q'+String.fromCharCode(10));
  }
  await new Promise(r=>setTimeout(r,900));
  for(const child of children) if(alive(child.pid)) child.kill('SIGTERM');
  await Promise.all(children.map(child=>new Promise(resolve=>{if(child.exitCode!==null)return resolve();child.once('exit',resolve);setTimeout(resolve,3000).unref();})));
  fs.rmSync(tmp,{recursive:true,force:true,maxRetries:12,retryDelay:200});
}
