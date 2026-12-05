import assert from 'node:assert/strict';
import { helpWidgetHtml } from '../dist/helpWidget.js';

import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../src/helpWidgetClient.ts', import.meta.url), 'utf8').split(String.fromCharCode(10)).slice(1).join(String.fromCharCode(10));
assert.ok(source.includes('app.connect()'), 'SDK initialization missing');
assert.doesNotMatch(helpWidgetHtml, /<script>/, 'widget must not execute inline scripts');
assert.match(helpWidgetHtml, /integrity="sha256-/);
assert.match(helpWidgetHtml, /cdn\.jsdelivr\.net/);
const bundle=readFileSync(new URL('../assets/dawid-help.js',import.meta.url),'utf8');
assert.ok(bundle.length>10000,'bundled SDK client missing');
const ids = ['count','search','task','groups','filters','recommend','prompt','visible-count','selected-count','copy-names','copy-prompt','feedback','select-visible','clear-selection','presets'];
class FakeElement {
  constructor(){this.value='';this.textContent='';this.innerHTML='';this.disabled=false;this.listeners=new Map();}
  addEventListener(type,listener){this.listeners.set(type,listener);}
  focus(){this.focused=true;}
  select(){this.selected=true;}
}
const elements=new Map(ids.map(id=>[id,new FakeElement()]));
const document={documentElement:{dataset:{}},getElementById(id){assert.ok(elements.has(id),'unknown widget element: '+id);return elements.get(id)},listeners:new Map(),addEventListener(type,fn){this.listeners.set(type,fn)}};
const payload={structuredContent:{help_catalog:true,topic:'Znajdź błąd',recommended:['inspect_workspace'],entries:[
  {name:'inspect_workspace',label:'Analizuj kod',description:'Analiza projektu',category:'Projekt',example:'{}'},
  {name:'server_config',label:'Konfiguracja',description:'Odczyt',category:'System',example:'{}'},
  {name:'effective_policy',label:'Polityka',description:'Odczyt',category:'System',example:'{}'},
  {name:'skill_select',label:'Skills',description:'Wybór',category:'Wiedza',example:'{}'},
  {name:'integration_plan',label:'Integracje',description:'Plan',category:'Wiedza',example:'{}'},
  {name:'list_jobs',label:'Zadania',description:'Lista',category:'Procesy',example:'{}'},
  {name:'git_status',label:'Stan Git',description:'Odczytaj status',category:'Git',example:'{}'},
  {name:'edit',label:'Edytuj',description:'Zmiana pliku',category:'Git',example:'{path:"a"}'},
  {name:'bad',label:'<img src=x onerror=alert(1)>',description:'unsafe',category:'Git',example:'<script>'}
]}};
let copied='';let executed=0;const window={openai:{theme:'dark',toolOutput:payload,sendFollowUpMessage(){executed++}},listeners:new Map(),addEventListener(name,fn){const old=this.listeners.get(name);this.listeners.set(name,old?(event=>{old(event);fn(event)}):fn)}};
const navigator={clipboard:{async writeText(value){copied=value}}};
const messages=[];window.parent={postMessage:(payload)=>messages.push(payload)};
let app;
class App { constructor(info){assert.equal(info.name,'dawid-help');app=this;} connect(){this.connected=true;return Promise.resolve();} getHostContext(){return {theme:'dark'};} }
new Function('window','document','navigator','App',source)(window,document,navigator,App);
assert.equal(app.connected,true);
app.ontoolresult(payload);
const get=id=>elements.get(id);
assert.equal(document.documentElement.dataset.theme,'dark');
assert.match(get('groups').innerHTML,/type="checkbox" data-tool="inspect_workspace"/);
assert.ok(!get('groups').innerHTML.includes('<img src=x'));
assert.match(get('groups').innerHTML,/&lt;img/);
assert.equal(get('task').value,'Znajdź błąd');
assert.match(get('filters').innerHTML,/Projekt/);
get('groups').listeners.get('change')({target:{dataset:{tool:'inspect_workspace'},checked:true}});
get('groups').listeners.get('change')({target:{dataset:{tool:'git_status'},checked:true}});
assert.match(get('selected-count').textContent,/2 narzędzi/);
assert.match(get('prompt').value,/inspect_workspace/);
assert.match(get('prompt').value,/git_status/);
get('search').value='git';get('search').listeners.get('input')();
assert.match(get('selected-count').textContent,/2 narzędzi/);
assert.doesNotMatch(get('groups').innerHTML,/data-tool="inspect_workspace"/);
get('select-visible').listeners.get('click')();
assert.match(get('selected-count').textContent,/4 narzędzi/);
get('copy-names').listeners.get('click')();await new Promise(resolve=>setImmediate(resolve));
assert.match(copied,/@Dawid inspect_workspace/);
assert.match(copied,/@Dawid git_status/);
get('filters').listeners.get('change')({target:{dataset:{category:'Git'},checked:false}});
assert.doesNotMatch(get('groups').innerHTML,/data-tool="git_status"/);
assert.match(get('selected-count').textContent,/4 narzędzi/);
get('clear-selection').listeners.get('click')();
assert.match(get('selected-count').textContent,/0 narzędzi/);
assert.equal(get('copy-names').disabled,true);
get('search').value='';get('search').listeners.get('input')();
document.listeners.get('click')({target:{closest(){return {dataset:{preset:'analysis'},textContent:'Analiza projektu'}}}});
assert.match(get('selected-count').textContent,/1 narzędzi/);
assert.match(get('task').value,/Analiza projektu/);
document.listeners.get('click')({target:{closest(){return {dataset:{preset:'plugins'},textContent:'Pluginy'}}}});
assert.match(get('prompt').value,/Pluginy ChatGPT są obsługiwane przez hosta/);
assert.match(get('prompt').value,/integration_plan/);
document.listeners.get('click')({target:{closest(){return {dataset:{preset:'settings'},textContent:'Ustawienia'}}}});
assert.match(get('prompt').value,/server_config/);
assert.match(get('prompt').value,/Nie zmieniaj profili/);
assert.equal(executed,0,'help widget must never invoke tools or send user messages automatically');
console.log('Dawid help widget multi-select, filtering, presets, copy, escaping and non-execution passed');
