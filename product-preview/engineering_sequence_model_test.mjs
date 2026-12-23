// Synthetic data only. Exercise the actual engineering field definitions,
// validators and hash with the source wizard module, without DOM or workers.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../v69j-vertical-review/',import.meta.url);
const html=readFileSync(new URL('index.html',root),'utf8');
const src=readFileSync(new URL('engineering_sequence.js',root),'utf8');
function extract(start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a+start.length);
 assert(a>=0&&b>a,`${start} source bounds`);return html.slice(a,b);
}
const defs=extract('function engDefaults(){','function engineeringWizard(').split('/* MINICAD_ENGINEERING_SEQUENCE_BEGIN */')[0];
const actualValidators=extract('function acValidate(e){','\nfunction acContext(')+extract('function ground50Validate(e){','\nfunction ground50Allocate(');
const actualHash=extract('function hash65a(s){','\nconst center65a=');
const test=`
 const clone=x=>JSON.parse(JSON.stringify(x));
 const M={title:'Sentetik test',datum:0,x:[0,400,800],y:[0,400,800],floors:[{name:'Bodrum',h:300,e:[]},{name:'Zemin',h:300,ground:true,e:[]}]};
 const e=engData(M),order=['identity','soil','hazard','building','material','floors','system','boundary'];
 const state=()=>engSequenceState(M),review=i=>engSequenceConfirm(M,i);
 assert.deepEqual(state().stages.map(s=>s.path),order);
 assert.equal(state().firstPending,0);assert.equal(state().completed,0);
 assert(state().stages.slice(1).every(s=>s.locked));
 assert.throws(()=>review(1),/Önce/);assert.throws(()=>review(0),/Eksik/);
 assert.equal(e.hazard.levels['DD-2'],undefined); // no fabricated spectrum
 function value(s){return s.type==='number'?(s.min===0?0:1):s.type==='select'?s.options[0]:s.type==='date'?'2025-01-01':'Sentetik kaynak — gerçek proje değil';}
 for(const spec of engSpecs(M)){
   const targets=spec.path==='floors'?M.floors.map(f=>f.design={}):[e[spec.path]];
   for(const obj of targets)for(const s of spec.fields)if(s.required!==false)obj[s.key]=value(s);
 }
 e.hazard.designLevel='DD-2';e.hazard.levels['DD-2']={ss:0,s1:0,source:'Sentetik kaynak'};e.soil.waterDepth=0;
 for(const f of M.floors){f.design.diaphragm='Rijit';f.design.diaphragmSource='Sentetik kaynak';}
 assert(engMissing(M).every(x=>x.length===0));
 const before=clone(M);
 assert.equal(state().completed,0,'Legacy existing filled data requires explicit review');
 for(let i=0;i<order.length;i++){
   const s=state();assert.equal(s.firstPending,i);assert(s.stages.slice(i+1).every(x=>x.locked));
   if(i<order.length-1)assert.throws(()=>review(i+1),/Önce/);
   assert.equal(s.stages[i].status,'review');assert.equal(review(i).completed,i+1);
 }
 assert(state().complete);assert.equal(state().firstPending,8);
 assert(Object.values(e.inputSequence.reviewed).every(x=>/^[0-9a-f]{64}$/.test(x)));
 assert.equal(engAnalysisGate(M).allowed,false,'Reviewed data must not unlock definitive analysis');
 const after=clone(M);delete after.engineering.inputSequence;assert.deepEqual(after,before,'Review must preserve actual entered fields');
 // Independent receipt data survives export/import and object-key ordering.
 assert(engSequenceState(JSON.parse(JSON.stringify(M))).complete);
 const hazard=clone(e.hazard),system=clone(e.system),soilSource=e.soil.source;
 e.soil.ks=2;assert.equal(state().completed,1);assert.equal(state().stages[1].status,'stale');
 assert(state().stages[2].locked);assert.throws(()=>review(2),/Önce/);
 review(1);assert.equal(state().stages[2].status,'stale');assert.equal(state().completed,2);
 assert.deepEqual(e.hazard,hazard);assert.deepEqual(e.system,system);assert.equal(e.soil.source,soilSource);
 for(let i=2;i<8;i++)review(i);assert(state().complete);
 M.floors[0].h=320;assert.equal(state().firstPending,5);assert(state().stages[6].locked);assert.equal(state().stages[5].status,'stale');
 for(let i=5;i<8;i++)review(i);assert(state().complete);
 M.floors[1].e.push({id:'synthetic-beam',type:'Kiriş',a:[0,0],b:[1,0],w:30,h:60});
 assert.equal(state().firstPending,6);assert(state().stages[7].locked);review(6);review(7);assert(state().complete);
 const token=engSequenceEditorToken(M);e.revision='fake-revision';assert.equal(engSequenceEditorToken(M),token);
 M.title='Başka başlık';assert.equal(state().firstPending,0);assert.notEqual(engSequenceEditorToken(M),token);
 for(let i=0;i<8;i++)review(i);assert(state().complete);
 // Measured water requires its conditional depth; zero is an accepted entry.
 delete e.soil.waterDepth;assert.equal(state().firstPending,1);assert.equal(state().stages[1].status,'missing');
 assert.throws(()=>review(1),/Su seviyesi derinliği/);e.soil.waterDepth=0;
 assert(state().complete,'Restoring the exact old value restores review, not a new design conclusion');
 // A draft for a later step cannot unlock the predecessor, and unknown schema
 // must never overwrite the saved metadata or source fields.
 e.hazard.levels['DD-2'].source='';assert.equal(state().firstPending,2);assert.equal(state().stages[2].status,'missing');
 assert.throws(()=>review(2),/Eksik/);assert.throws(()=>review(7),/Önce/);
 e.inputSequence={version:999,reviewed:{identity:'old'}};const saved=clone(e.inputSequence);
 assert.equal(state().readable,false);assert.throws(()=>review(0),/şeması tanınmıyor/);assert.deepEqual(e.inputSequence,saved);
`;
new Function('assert',defs+'\n'+actualValidators+'\n'+actualHash+'\n'+src+'\n'+test)(assert);
console.log('Engineering sequence: actual field validation, ordered locks/conditional prerequisites, stale review after edits, preserved fields, revision-safe token, schema safety, definitive gate locked: PASS');
