import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../v69j-vertical-review/index.html',import.meta.url),'utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.indexOf('const verticalWorkerSource69j='));
const block=(a,b)=>{let i=source.indexOf(a),j=source.indexOf(b,i);assert.ok(i>=0&&j>i);return source.slice(i,j)};
const key='statik-mini-project-library-v1',tabKey='statik-mini-active-project-tab-v1';
const storage=(init={})=>{const map=new Map(Object.entries(init));return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
const model=(title)=>({title,x:[0,500],y:[0,400],floors:[{name:'alt',h:300,e:[]},{name:'üst',h:300,e:[]}]});
const seed={version:1,active:'B',projects:['A','B'].map(id=>({id,name:id,updated:1,floor:0,model:model(id)}))};
const disk=storage({[key]:JSON.stringify(seed)}),pin=(id,fi,view)=>storage({[tabKey]:JSON.stringify({id,fi,view,all3:false})});
const create=new Function('localStorage','sessionStorage',`
 let M={title:'Yeni',floors:[{e:[]}]},fi=0,view='form',all3=true,history=[],pending=null,selected=null,outlineDraft=null,obDraft=null,axisSel=null,slabDraft=[],holeState=null,extensionFirst2=null;
 const clone=v=>JSON.parse(JSON.stringify(v)),mgr={},pointers=new Map(),document={querySelectorAll:()=>[]},$=()=>({classList:{toggle(){}}}),window={Kutuk:{record(){},error(){}}};
 function validateProject(m){return m}function engSyncRevision(){}function msg(){}function clearReviewFocus(){}function clearGesture(){}function ensureFloorAxes(){}function setup(){}function fit(){}
 ${block('const LIBKEY=','function blankProject(')}
 ${block('function blankProject(','function allowSwitch(')}
 ${block('function recovery(e){', "$('projectMenu').onclick")}
 return {state:()=>({id:activeId,title:M.title,fi,view,all3,recoveryLocked}),edit:t=>M.title=t,save:saveProject,token:projectScopeToken,still:scopeStillCurrent,activate:activateProject,setView:(f,v)=>{fi=f;view=v;rememberProjectView();},refresh:()=>{const q=latestLibrary();library=q.next;lastDiskRaw=q.raw}};
`);
const tabA=pin('A',1,'plan'),tabB=pin('B',0,'3d');
let a=create(disk,tabA),b=create(disk,tabB);
assert.deepEqual(a.state(),{id:'A',title:'A',fi:1,view:'plan',all3:false,recoveryLocked:false});
assert.equal(b.state().id,'B');
a.edit('A düzenlendi');assert.equal(a.save('auto'),true);
b.edit('B düzenlendi');assert.equal(b.save('auto'),true);
let latest=()=>JSON.parse(disk.getItem(key));
assert.equal(latest().active,'B');
assert.deepEqual(latest().projects.map(e=>e.name).sort(),['A düzenlendi','B düzenlendi']);
a.setView(0,'form');const ar=create(disk,tabA);assert.equal(ar.state().id,'A');assert.equal(ar.state().view,'form');assert.equal(ar.state().fi,0);
ar.edit('A yeni');assert.equal(ar.save('manual'),true);
a.edit('A eski');assert.equal(a.save('auto'),false);assert.equal(latest().projects.find(e=>e.id==='A').name,'A yeni');
const t=ar.token();ar.refresh();ar.activate(latest().projects.find(e=>e.id==='B').model,'B',0);
assert.equal(ar.still(t),false);assert.equal(ar.state().id,'B');
const d=latest();d.projects=d.projects.filter(e=>e.id!=='A');disk.setItem(key,JSON.stringify(d));
const lost=create(disk,pin('A',1,'plan'));assert.equal(lost.state().recoveryLocked,true);assert.equal(lost.save('manual'),false);
assert.equal(latest().active,'B');assert.equal(latest().projects.length,1);
assert.equal(create(storage(),pin('A',0,'form')).state().recoveryLocked,true);
console.log('Project scope: pinned reload, per-tab view/floor, independent merge, stale save, stale async token, missing project/library recovery passed.');
