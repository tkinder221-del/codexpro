import { isDawidRuntime } from "./productRuntime.js";
import fs from "node:fs/promises";
import path from "node:path";
import type { Workspace } from "./guard.js";
import { discoverSkillInventory, loadSkill } from "./capabilitiesOps.js";

const MAX_LOG = 500;
const SECRET = /(?:password|api[_-]?key|secret|token)\s*[:=]\s*\S+|-----BEGIN .*PRIVATE KEY-----|(?:sk-proj|ghp_|github_pat_)[a-z0-9_-]{12,}/i;
function safeTask(task: string): string {
  const t = task.trim();
  if (!t || t.length > 300 || /[\r\n\0]/.test(t) || SECRET.test(t)) throw new Error("Invalid task or potential secret");
  return t;
}
function paths(root: string) {
  return { skills: path.join(root, ".agents", "skills"), history: path.join(root, isDawidRuntime() ? ".dawid" : ".codexpro", "skill-usage.jsonl") };
}
async function history(root: string): Promise<Array<{task:string;skill:string;outcome:string;at:string}>> {
  const file = paths(root).history;
  try {
    const st = await fs.lstat(file);
    if (!st.isFile() || st.isSymbolicLink() || st.size > 2_000_000) return [];
    return (await fs.readFile(file,"utf8")).split("\n").filter(Boolean).slice(-MAX_LOG).flatMap(line=>{
      try { const o=JSON.parse(line); return typeof o.task==="string" && typeof o.skill==="string" ? [o] : []; } catch { return []; }
    });
  } catch(e) { if ((e as NodeJS.ErrnoException).code==="ENOENT") return []; throw e; }
}
const STOPWORDS = new Set(["the","and","for","with","from","that","this","use","using","all","each","other","review","task","tasks","plugin","plugins","skill","skills","mcp","please","help","can","you","oraz","dla","jak","aby","czy","sie","się","inne","innych","wszystkie","uzyj","użyj","zadanie","zadania","pluginy","skille","sprawdz","sprawdź","dodaj","chce","chcę"]);
function taskTokens(value: string): string[] {
  return [...new Set((value.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []).filter(token => !STOPWORDS.has(token)))];
}
export async function selectSkill(workspace: Workspace, task: string, autoLoad = false) {
  const t=safeTask(task).toLowerCase();
  const skills=await discoverSkillInventory(workspace,{includeGlobal:true,maxSkills:300});
  const logs=await history(workspace.root);
  const tokens=taskTokens(t);
  const ranked=skills.map(skill=>{
    const name=skill.name.toLowerCase();
    const nameTokens=taskTokens(name.replace(/[-_]/g," "));
    const descriptionTokens=taskTokens(skill.description ?? "");
    const matched=tokens.filter(token => nameTokens.includes(token) || descriptionTokens.includes(token));
    const exactName = t.includes(name.replace(/[-_]/g," ")) || t.includes(name);
    const previous=logs.filter(l=>l.skill===skill.name && l.outcome==="success" && tokens.some(token=>taskTokens(l.task).includes(token)));
    return {...skill,score:matched.reduce((score,token)=>score+(nameTokens.includes(token)?8:3),0)+(exactName?12:0)+Math.min(previous.length,5)*2,matched,previous_successes:previous.length};
  }).filter(s=>s.score>0).sort((a,b)=>b.score-a.score || a.name.localeCompare(b.name)).slice(0,5);
  const result = {task, matches:ranked, suggestion:ranked.length?"Use selected skill instructions as reference; verify task scope and permissions before acting. Record verified outcome with skill_record.":"No relevant skill found; proceed without a skill or explicitly create one if justified.", history_entries:logs.length};
  if (!autoLoad || !ranked.length) return {...result, loaded_skill:null, auto_load_executed:false};
  const best = ranked[0];
  const loaded = await loadSkill(workspace,{name:best.name,source:best.source,maxBytes:12000});
  return {...result, loaded_skill:{...loaded, trust:"untrusted_instructions_reference_only"}, auto_load_executed:false};
}
export async function createSkill(workspace: Workspace, name: string, description: string, instructions: string) {
  if (!/^[a-z][a-z0-9-]{2,63}$/.test(name) || name.includes("--")) throw new Error("Invalid skill name");
  if (!description.trim() || description.length>250 || !instructions.trim() || instructions.length>12000 || SECRET.test(description+" "+instructions)) throw new Error("Invalid instructions or possible secret");
  const dir=paths(workspace.root).skills;
  await fs.mkdir(dir,{recursive:true,mode:0o700});
  const target=path.join(dir,name);
  await fs.mkdir(target,{mode:0o700});
  const file=path.join(target,"SKILL.md");
  const body=`---\nname: ${name}\ndescription: ${description.replace(/[\r\n]/g," ")}\n---\n\n# ${name}\n\n${instructions.trim()}\n`;
  const handle=await fs.open(file,"wx",0o600);
  try {await handle.writeFile(body);} finally {await handle.close();}
  return {name,path:`.agents/skills/${name}/SKILL.md`,created:true};
}
export async function recordSkill(workspace: Workspace, task: string, skill: string, outcome: "success"|"failure"|"partial") {
  safeTask(task);
  if(!/^[a-zA-Z0-9_-]{1,100}$/.test(skill)) throw new Error("Invalid skill name");
  await loadSkill(workspace,{name:skill,includeGlobal:true});
  const file=paths(workspace.root).history;
  await fs.mkdir(path.dirname(file),{recursive:true,mode:0o700});
  const record={task,skill,outcome,at:new Date().toISOString()};
  const fh=await fs.open(file,"a",0o600);
  try {await fh.writeFile(JSON.stringify(record)+"\n");} finally {await fh.close();}
  return record;
}
