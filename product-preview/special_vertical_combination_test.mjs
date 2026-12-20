import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),spectrum=html.split('\n').filter(line=>line.startsWith('function spectrum63gRho(')||line.startsWith('function spectrum63gCombine(')).join('\n');
const js=read('./special_vertical_modes.js');
const run=new Function(spectrum+'\n'+js+'\nreturn specialVerticalCombinationCandidates;')();
const req={modelHash:'model-123',inputHash:'input-456',optionHash:'option-789'};
const locks={realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,fullShiftAuthorized:false,adequacyConfirmed:false,designAllowed:false,normVerified:false};
const targetLocks={...locks,verticalSpecialModalVerified:false,localAdequacyConfirmed:false,combinedContactVerified:false,simultaneousVector:false,completeModeSetVerified:false,omittedStationForceBoundVerified:false};
const contactHash='same-contact',geometryHash='same-geometry',order=['N','Vy','Vz','T','My','Mz'],units=['kN','kN','kN','kNm','kNm','kNm'];
const finite=Number.isFinite,matches=(a,b)=>!!a&&!!b&&Object.keys(req).every(k=>a[k]===b[k]);
const contactPattern=(v,N)=>{
 assert.equal(v.displacements.length,N);assert.equal(v.contacts.length,1);
 const c=v.contacts[0];assert.equal(c.k,20);assert.ok(finite(c.downM)&&Math.abs(c.downM)>1e-8);
 assert.equal(c.state,c.downM>0?'COMPRESSION':'OPEN');
 const active=c.state==='COMPRESSION'?[c.dof]:[];
 assert.deepEqual(v.contactActiveDofs,active);
 return {hash:active.length?contactHash:'changed-contact',active,pattern:[[c.dof,c.k,c.state]]};
};
// Independent reference: direct two-mode quadratic form and algebraically
// equivalent CQC rho expression, no calls to the production spectrum helpers.
function rhoRef(a,b){
 const r=Math.min(a,b)/Math.max(a,b),z=.05;
 return 8*z*z*r*Math.sqrt(r)/((1+r)*((1-r)**2+4*z*z*r));
}
const rhoMatrix=p=>p.map(a=>p.map(b=>rhoRef(a,b)));
const ref=(v,p)=>Math.sqrt(v[0]*v[0]+v[1]*v[1]+2*rhoRef(p[0],p[1])*v[0]*v[1]);
const periods=[1,.5],zperiods=[.7,.68];
const hc=['X','Y'].flatMap(main=>[-1,1].flatMap(x=>[-1,1].map(y=>({id:main+(x>0?'+':'-')+(y>0?'+':'-'),cx:x*(main==='X'?1:.3),cy:y*(main==='Y'?1:.3)}))));
function componentCandidates(staticValue,EX,EY){
 const values=hc.map(c=>staticValue+c.cx*EX+c.cy*EY),min=Math.min(...values),max=Math.max(...values);
 return {staticValue,EX,EY,values,min,max,minCase:hc[values.indexOf(min)].id,maxCase:hc[values.indexOf(max)].id};
}
function fixture(){
 const modelParts=['beamA','beamB'].map((element,k)=>{
  const start=[k*20,4,0],end=[k*20+20,4,0],id=element+'.0';
  return {id,parent:element,element,kind:'frame',cls:'beam',order:order.slice(),units:units.slice(),dofs:Array.from({length:12},(_,j)=>k*12+j+1),axes:[[1,0,0],[0,1,0],[0,0,1]],stations:[start,end].map((xyzM,i)=>({at:i?'J':'I',xyzM,directions:['X','Y'].map((axis,dir)=>{
   const vectors=Array.from({length:2},(_,l)=>order.map((_,j)=>(k+1)*(i+1)*(j+1)*(dir?l?4:3:l?-1:2)));
   const cqc=order.map((_,j)=>ref(vectors.map(r=>r[j]),periods));
   const C=rhoMatrix(periods),covariance=order.map((_,a)=>order.map((_,b)=>vectors.reduce((s,v,m)=>s+vectors.reduce((t,w,n)=>t+v[a]*C[m][n]*w[b],0),0)));
   return {axis,vectors,cqc,covariance};
  })}))};
 });
 const shell={id:'slab.0',element:'slab',kind:'shell',cls:'slab'};
 const actions={...locks,...req,status:'SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC',modeCount:2,periodsS:periods.slice(),correlation:rhoMatrix(periods),contactHash,scaleApplied:false,directionCombinationApplied:false,parts:[...modelParts,shell]};
 const combinations={...locks,...req,status:'MATCHED_PARTIAL_ELASTIC_COMPONENT_CANDIDATES',geometryHash,contactHash,cases:[{id:'GQ',status:'MATCHED_PARTIAL_ELASTIC_CANDIDATES',contactHash}],records:[...modelParts.map(p=>({id:p.id,element:p.element,kind:p.kind,cls:p.cls,stations:p.stations.map((s,i)=>({at:s.at,components:order.map((key,j)=>({key,unit:units[j],baselines:[{caseId:'GQ',...componentCandidates(-i-j,s.directions[0].cqc[j],s.directions[1].cqc[j])}]}))}))})),{id:shell.id,element:shell.element,kind:shell.kind,cls:shell.cls}]};
 const systems=modelParts.map((p,k)=>{
  const records=[{id:p.id,parent:p.parent,element:p.element,order:order.slice(),units:units.slice(),stations:p.stations.map((a,i)=>({at:a.at,xyzM:a.xyzM.slice(),components:order.map((key,j)=>{
   const fullVectors=[-7*(i+1)*(k+1)*(j+1),5*(i+1)*(k+1)*(j+1)],localVectors=[100000,200000];
   return {key,unit:units[j],fullVectors,fullCqc:ref(fullVectors,zperiods),localVectors,localCqc:ref(localVectors,zperiods)};
  })}))}];
  return {...locks,seed:p.element,contactHash,geometryHash,status:'PARTIAL_RETAINED_GLOBAL_MODES',elements:modelParts.map(v=>v.element),parts:[{oldRetainedGlobalFullCqc:999999}],targetedModes:{...req,...targetLocks,status:'MATCHED_RITZ_PARTIAL_SPECTRUM',contactHash,geometryHash,modes:zperiods.map((periodS,i)=>({mode:i+3,periodS,lambda:(2*Math.PI/periodS)**2,residual:1e-9})),correlation:rhoMatrix(zperiods),records}};
 });
 const special={...locks,...req,status:'PARTIAL_SPECIAL_VERTICAL_SPECTRUM_DIAGNOSTIC',contactHash,geometryHash,systems};
 const specs=[{id:'GQ_S',weights:{G:1,Q:1,S:.2,H:0},verticalSign:.3},{id:'G09_H',weights:{G:.9,Q:0,S:0,H:1},verticalSign:-.3}];
 const cases=specs.map((spec,k)=>({...locks,...req,...spec,status:'STATIC_EFFECTS_CONTACT_MATCHED',contactHash,staticResult:{...locks,...req,contactHash,scope:'LIVE_ADDITIONAL_EFFECTS_STATIC_DIAGNOSTIC',approximateVerticalApplied:false,weights:{...spec.weights},displacements:Array(24).fill(0),contacts:[{dof:1,k:20,downM:.01,state:'COMPRESSION'}],contactActiveDofs:[1],equilibriumError:1e-9,nodalError:1e-9,assemblyResidual:1e-9,globalAudit:{maxRelativeResidual:1e-9,maxSourceRelativeResidual:1e-9},frames:modelParts.map((p,a)=>({id:p.id,element:p.element,sectionLoad:{lengthM:20},I:order.map((_,j)=>(k+1)*(a+1)*(-3+j)),J:order.map((_,j)=>(k+1)*(a+1)*(15-j))})),shells:[{id:shell.id,element:shell.element}]}}));
 const staticBaselines={...locks,...req,status:'SPECIAL_VERTICAL_STATIC_BASELINES',contactHash,verticalMethod:'SPECIAL_MODAL_STATIC_BASELINES',approximateVerticalApplied:false,cases};
 return {special,actions,combinations,staticBaselines,scaled:{status:'CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES',couldNotVerify:true},req:{...req},locks:{...locks},matches,contactPattern,componentCandidates};
}
let checks=0,maxError=0;
function near(a,b,t=1e-8){
 const e=Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));assert.ok(finite(a)&&finite(b)&&e<=t,`${a} != ${b}; error ${e}`);checks++;maxError=Math.max(maxError,e);
}
const input=fixture(),before=JSON.stringify(input),good=run(input);
assert.equal(JSON.stringify(input),before,'Source mutation');
assert.equal(good.status,'CONDITIONAL_SPECIAL_VERTICAL_PARTIAL_COMPONENT_CANDIDATES',JSON.stringify(good));
assert.equal(good.matchedCaseCount,2);assert.equal(good.matchedSystemCount,2);assert.equal(good.candidateCount,2*12*2*16);
assert.equal(good.scaledStatus,'NOT_APPLIED_UNVERIFIED_BRANCH');
for(const k of [...Object.keys(locks),'verticalSpecialModalVerified','localAdequacyConfirmed','combinedContactVerified','simultaneousVector','completeModeSetVerified','omittedStationForceBoundVerified','scaleApplied','reductionApplied'])assert.equal(good[k],false,k);
for(const [k,system] of good.systems.entries()){
 assert.equal(system.status,'MATCHED_SYSTEM_PARTIAL_COMPONENT_CANDIDATES');assert.equal(system.candidateCount,12*2*16);assert.equal(system.modeCount,2);
 const physical=input.actions.parts[k],target=input.special.systems[k].targetedModes.records[0];assert.equal(system.seed,physical.element);assert.equal(system.records.length,1);assert.equal(system.records[0].id,physical.id);
 for(const [i,station] of system.records[0].stations.entries())for(const [j,component] of station.components.entries()){
  const d=physical.stations[i].directions,z=target.stations[i].components[j],EX=ref(d[0].vectors.map(v=>v[j]),periods),EY=ref(d[1].vectors.map(v=>v[j]),periods),EZ=ref(z.fullVectors,zperiods);
  near(component.EX,EX);near(component.EY,EY);near(component.EZ,EZ);
  assert.ok(component.EZ<z.localCqc,'Local excitation was added');
  for(const [n,b] of component.baselines.entries()){
   const stat=input.staticBaselines.cases[n],row=stat.staticResult.frames[k],value=(i?row.J:row.I)[j],radius=Math.max(EX+.3*EY,.3*EX+EY)+.3*EZ;
   assert.equal(b.caseId,stat.id);assert.equal(b.verticalSign,stat.verticalSign);near(b.staticValue,value);near(b.EX,EX);near(b.EY,EY);near(b.EZ,EZ);near(b.min,value-radius);near(b.max,value+radius);
   assert.equal(b.values.length,16);assert.equal(new Set(b.values.map(v=>v.id)).size,16);
   for(const v of b.values){const h=hc.find(c=>c.id===v.horizontalCaseId);assert.ok(h&&[-1,1].includes(v.zSign));near(v.value,value+h.cx*EX+h.cy*EY+stat.verticalSign*v.zSign*EZ)}
   near(b.values.find(v=>v.id===b.minCase).value,b.min);near(b.values.find(v=>v.id===b.maxCase).value,b.max);
  }
 }
}
const tests=[];
function tamper(name,edit,expected='BLOCKED',systems=0,cases=undefined){
 const input=fixture();edit(input);const out=run(input);
 assert.equal(out.status,expected,name+': '+JSON.stringify({status:out.status,reason:out.reason,systems:out.systems.map(s=>s.reason),cases:out.cases.map(c=>c.reason)}));
 if(expected==='BLOCKED'){assert.equal(out.candidateCount,0,name);assert.ok(out.reason,name)}
 if(expected==='CONDITIONAL_SPECIAL_VERTICAL_PARTIAL_COMPONENT_CANDIDATES'){assert.equal(out.matchedSystemCount,systems,name);if(cases!==undefined)assert.equal(out.matchedCaseCount,cases,name)}
 assert.ok(out.systems.filter(s=>s.status==='BLOCKED').every(s=>s.records.length===0&&s.candidateCount===0),name);
 tests.push({name,status:out.status,matchedSystems:out.matchedSystemCount??0,matchedCases:out.matchedCaseCount,candidates:out.candidateCount,reason:out.reason??null});
}
const conditional='CONDITIONAL_SPECIAL_VERTICAL_PARTIAL_COMPONENT_CANDIDATES';
tamper('not requested',v=>v.special.status='NOT_REQUESTED','NOT_REQUESTED');
tamper('wrong global identity',v=>v.actions.optionHash='stale');
tamper('wrong static identity',v=>v.staticBaselines.inputHash='stale');
tamper('wrong combination geometry',v=>v.combinations.geometryHash='other');
tamper('wrong global contact',v=>v.staticBaselines.contactHash='other');
tamper('required security lock open',v=>v.special.combinationTransferAllowed=true);
tamper('approximation was applied',v=>v.staticBaselines.approximateVerticalApplied=true);
tamper('global horizontal correlation changed',v=>v.actions.correlation[0][1]+=.1);
tamper('wrong target correlation (both)',v=>v.special.systems.forEach(s=>s.targetedModes.correlation[0][1]+=.05));
tamper('wrong target period identity (both)',v=>v.special.systems.forEach(s=>s.targetedModes.modes[0].periodS*=2));
tamper('nonconverged targeted modes (both)',v=>v.special.systems.forEach(s=>s.targetedModes.modes[0].residual=.001));
tamper('wrong target full CQC (both)',v=>v.special.systems.forEach(s=>s.targetedModes.records[0].stations[0].components[0].fullCqc+=1));
tamper('wrong target full vectors (both)',v=>v.special.systems.forEach(s=>s.targetedModes.records[0].stations[0].components[0].fullVectors[0]=100));
tamper('wrong signed X vector (both)',v=>v.actions.parts.filter(s=>s.kind==='frame').forEach(s=>s.stations[0].directions[0].vectors[0][0]*=-1));
tamper('wrong covariance diagonal (both)',v=>v.actions.parts.filter(s=>s.kind==='frame').forEach(s=>s.stations[0].directions[0].covariance[0][0]+=7));
tamper('stale geometry only one target',v=>v.special.systems[0].targetedModes.geometryHash='stale',conditional,1,2);
tamper('wrong station xyz only one target',v=>v.special.systems[0].targetedModes.records[0].stations[0].xyzM[0]+=1,conditional,1,2);
tamper('wrong parent only one target',v=>v.special.systems[0].targetedModes.records[0].parent='other',conditional,1,2);
tamper('wrong unit only one target',v=>v.special.systems[0].targetedModes.records[0].stations[0].components[0].unit='kNm',conditional,1,2);
tamper('wrong target safety lock only one target',v=>v.special.systems[0].targetedModes.completeModeSetVerified=true,conditional,1,2);
tamper('old low or unmatched Ritz result excluded',v=>v.special.systems[0].targetedModes.status='NO_STABLE_RITZ_MODES',conditional,1,2);
tamper('duplicate system seed',v=>v.special.systems[0].seed=v.special.systems[1].seed);
tamper('partial static matching',v=>v.staticBaselines.cases[1].status='STATIC_EFFECTS_CONTACT_UNMATCHED',conditional,2,1);
tamper('static case residual failure',v=>v.staticBaselines.cases[1].staticResult.nodalError=-1,conditional,2,1);
tamper('static weight mismatch',v=>v.staticBaselines.cases[1].staticResult.weights.H=0,conditional,2,1);
tamper('static contact recomputation failure',v=>{const s=v.staticBaselines.cases[1].staticResult;s.contacts[0].state='OPEN';s.contacts[0].downM=-.01;s.contactActiveDofs=[]},conditional,2,1);
tamper('no actual matched static case',v=>v.staticBaselines.cases.forEach(s=>{s.status='STATIC_EFFECTS_CONTACT_UNMATCHED'}));
tamper('stale static rows all cases',v=>v.staticBaselines.cases.forEach(s=>s.staticResult.frames[0].element='other'));
tamper('wrong baseline frame length',v=>v.staticBaselines.cases.forEach(s=>s.staticResult.frames[0].sectionLoad.lengthM=3),conditional,1,2);
tamper('targeted record missing',v=>v.special.systems[0].targetedModes.records=[],conditional,1,2);
tamper('no actual matched Ritz source',v=>v.special.systems.forEach(s=>s.targetedModes.records=[]));
tamper('invalid horizontal candidate helper',v=>v.componentCandidates=(...args)=>({...componentCandidates(...args),values:Array(8).fill(0)}));
console.log(JSON.stringify({comparisons:checks,maxError,successfulCandidates:good.candidateCount,tamperTests:tests.length,tests},null,2));
