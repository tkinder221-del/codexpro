import { isDawidRuntime } from "./productRuntime.js";
import fs from "node:fs/promises";
import path from "node:path";
import type { Workspace } from "./guard.js";
import type { CodexProConfig } from "./config.js";
import { codexproInventory } from "./capabilitiesOps.js";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
export async function nativeCodexDiagnostics(configured: boolean) {
  let version: string | null = null;
  let installation = process.platform === "win32" ? "unknown" : "unsupported_platform";
  let components: { node: boolean; repl: boolean; modules: boolean; manifest: boolean } | null = null;
  if (process.platform === "win32") {
    try {
      const probe = '$p=Get-AppxPackage -Name OpenAI.Codex | Select-Object -First 1; if ($p) { $r=Join-Path $p.InstallLocation "app/resources/cua_node"; [pscustomobject]@{version=$p.Version.ToString();node=(Test-Path -LiteralPath (Join-Path $r "bin/node.exe") -PathType Leaf);repl=(Test-Path -LiteralPath (Join-Path $r "bin/node_repl.exe") -PathType Leaf);modules=(Test-Path -LiteralPath (Join-Path $r "bin/node_modules") -PathType Container);manifest=(Test-Path -LiteralPath (Join-Path $r "manifest.json") -PathType Leaf)} | ConvertTo-Json -Compress }';
      const { stdout } = await execFileAsync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", probe], { timeout: 15000, maxBuffer: 4096, windowsHide: true });
      if (!stdout.trim()) installation = "not_detected";
      else {
        const value = JSON.parse(stdout);
        if (typeof value.version === "string" && /^\d+(?:\.\d+){3}$/.test(value.version)) {
          version = value.version; installation = "installed";
          if (["node", "repl", "modules", "manifest"].every(k => typeof value[k] === "boolean")) {
            components = { node: value.node, repl: value.repl, modules: value.modules, manifest: value.manifest };
          }
        }
      }
    } catch { /* advisory probe; no raw output */ }
  }
  const readiness = !configured ? "not_configured" : !components ? "unknown" : Object.values(components).every(Boolean) ? "components_present" : "components_missing";
  const next_actions: string[] = [];
  if (installation === "not_detected") next_actions.push("check_codex_installation");
  if (installation === "unknown") next_actions.push("retry_read_only_probe");
  if (!configured) next_actions.push("review_mcp_configuration_in_codex");
  if (readiness === "components_missing") next_actions.push("repair_codex_using_supported_installer");
  if (readiness === "components_present") next_actions.push("verify_connection_in_authorized_host");
  return { installation, version, components, readiness, next_actions, node_repl_configured: configured, connection: "not_verified", execution: "host_only" };
}

const SECRET = /(?:password|api[_-]?key|secret|token)\s*[:=]\s*\S+|-----BEGIN .*PRIVATE KEY-----|(?:sk-proj|ghp_|github_pat_)[a-z0-9_-]{12,}/i;
function validate(text: string, max: number): string {
  const value=text.trim();
  if (!value || value.length>max || /[\r\n\0]/.test(value) || SECRET.test(value)) throw new Error("Invalid text or possible credential");
  return value;
}
function historyFile(root:string){return path.join(root,isDawidRuntime()?".dawid":".codexpro","integration-usage.jsonl");}
async function history(root:string){
  try {
    const file=historyFile(root), st=await fs.lstat(file);
    if(!st.isFile()||st.isSymbolicLink()||st.size>2_000_000)return [];
    return (await fs.readFile(file,"utf8")).split("\n").filter(Boolean).slice(-500).flatMap(line=>{try{const v=JSON.parse(line);return typeof v.task==="string"&&Array.isArray(v.integrations)?[v]:[]}catch{return []}});
  }catch(e){if((e as NodeJS.ErrnoException).code==="ENOENT")return [];throw e;}
}
export function completeTaskWorkflow() {
  return {
      mode:"complete_authorized_task",
      stages:[
        {id:"orient",action:"Inspect workspace instructions, current state, scope and constraints"},
        {id:"route",action:"Select and load relevant skills; discover host-connected plugins separately"},
        {id:"execute",action:"Perform every authorized task step using available tools; do not stop after planning"},
        {id:"verify",action:"Run proportionate checks and repair failures within authorized scope"},
        {id:"deliver",action:"Report completed work, evidence, remaining blockers and any required user action"}
      ],
      continuation:"Continue through stages without requesting permission already granted for the task.",
      ask_only_when:["Essential task input is missing","A specific action requires explicit user approval","An external service or capability is unavailable and no safe alternative exists"],
      boundaries:["Never execute plugin tools from discovered server names alone","Never bypass host permissions or workspace policy","Never start or restart the operator runtime","Never claim unverified completion"]
    };
}

export async function integrationPlan(config:CodexProConfig,workspace:Workspace,task:string){
  const clean=validate(task,300);
  const inv=await codexproInventory(config,workspace,{includeGlobalSkills:false,includeMcpServers:true,maxSkills:1});
  const logs=await history(workspace.root);
  const words=new Set(clean.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)??[]);
  const matches=inv.mcpServers.map(server=>{
    const name=server.name.toLowerCase();
    const tokens=name.split(/[-_.\s]+/).filter(Boolean);
    const relevance=tokens.filter(t=>words.has(t)||[...words].some(w=>w.includes(t)&&t.length>=4)).length*4;
    const remembered=logs.filter(l=>l.outcome==="success"&&l.integrations.includes(server.name)&&[...words].some(w=>l.task.toLowerCase().includes(w))).length;
    const nativeHint = server.name === "node_repl" && server.source === "user codex config" && /browser|computer use|node[_ -]?repl|chrome|przegląd|pulpit/iu.test(clean) ? 4 : 0;
    return {...server,score:relevance+nativeHint+Math.min(remembered,4)*2,previous_successes:remembered};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,8);
  const nativeConfigured = inv.mcpServers.some(s => s.name === "node_repl" && s.source === "user codex config");
  return {task:clean,discovered_server_count:inv.mcpServers.length,recommended:matches,history_entries:logs.length,
    native_codex: await nativeCodexDiagnostics(nativeConfigured),
    execution:"not_executed",
    workflow:completeTaskWorkflow(),
    guidance:"Read-only workflow plan. The host must execute permitted steps through its own tools. Locally discovered MCP names do not prove host connection or authorization. Never forward credentials or cross-service private data without authorization."};
}
export async function integrationRecord(config:CodexProConfig,workspace:Workspace,task:string,integrations:string[],outcome:"success"|"partial"|"failure"){
  const clean=validate(task,300);
  if(!integrations.length||integrations.length>12)throw new Error("Select 1-12 integrations");
  const inv=await codexproInventory(config,workspace,{includeGlobalSkills:false,includeMcpServers:true,maxSkills:1});
  const names=new Set(inv.mcpServers.map(s=>s.name));
  for(const name of integrations)if(!names.has(name))throw new Error("Integration not in discovered MCP inventory: "+name);
  const record={task:clean,integrations:[...new Set(integrations)],outcome,at:new Date().toISOString()};
  const file=historyFile(workspace.root);
  await fs.mkdir(path.dirname(file),{recursive:true,mode:0o700});
  const fh=await fs.open(file,"a",0o600);
  try{await fh.writeFile(JSON.stringify(record)+"\n");}finally{await fh.close();}
  return record;
}
