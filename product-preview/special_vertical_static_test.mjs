import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const name=process.argv[2]??'Long';
assert.ok(['Long','W2-offset','R1'].includes(name));
let html=read('../v69j-vertical-review/index.html');
if(name==='Long'){
 const key="id:'R1',title:'Tek katlı dikdörtgen',x:[0,400]";
 assert.equal(html.split(key).length,2);html=html.replace(key,key.replace('400','2e3'));
}
const source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=`{
 M=validateProject(name==='W2-offset'?reference68e.project(name):reference68a.project('R1'));fi=0;
 const api=miniCadDynamicProduct,s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),geometry=amBuild(),owners=geometry.elements;
 const original=center65a.canonical(M);
 const f={modelHash:s.modelHash,source:'Synthetic special vertical static test',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(v=>v.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
 const input=miniCadStaticProduct.input(f);
 const snow=owners.filter(v=>v.type==='Döşeme').map(v=>({element:v.key,pressureKNm2:v.floor===M.floors.length-1?.6:0}));
 const earth=owners.filter(v=>v.type==='Perde').map((v,i)=>{
  const ring=geometry.surfaces.find(x=>x.element===v.key).ring,dx=ring[1][0]-ring[0][0],dy=ring[1][1]-ring[0][1],len=Math.hypot(dx,dy),h=i===0?.05:0;
  return {element:v.key,hx:h*dy/len,hy:-h*dx/len};
 });
 const effects={confirm:true,separateFromGravity:true,dts:'1',localExclusion:false,verticalSource:'Synthetic DTS 1',snowSource:'Synthetic uniform roof pressure',earthSource:'Synthetic declared signed normal wall pressure',snow,earth};
 const opts={modeCount:8,eccentric:false,adaptive:false,SDS:1,SD1:.4,source:'Synthetic spectrum',confirm:true,effects};
 const o=api.options(opts),req=api.request(input,o),a=staticGravityAssembly69j.assemble(input),p0=verticalIntegration69j.prepare(a.r,a.raw,a.source),base={...liveGravity69j.prepareBatch(a.r,a.source,p0).solve(1,1),modelHash:req.modelHash,inputHash:req.inputHash},r={...a.r,solutions:[{name:'G+Q',contacts:base.contacts}]},p=api.snowMassModel(r,p0,owners,o.effects,r.mass.gravity),locks={...vertical69j.locks,designAllowed:false,normVerified:false};
 let requirement=verticalRequirementDiagnostic({locks,req,geometry,classes:input.classes,floors:M.floors,footprintCm:source=>shape(source),b3:api.b3Preflight(input,req),dts:'1',declaredExclusion:false});
 const actualCandidates=requirement.candidateCount;
 const eq=(v,msg)=>{if(!v)throw Error(msg)},negatives=[];let count=0,maxError=0;
 const close=(a,b,t=1e-8)=>{const error=Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));eq(Number.isFinite(a)&&Number.isFinite(b)&&error<=t,'Independent comparison '+a+' != '+b);count++;maxError=Math.max(error,maxError)};
 // W2-offset has real wall load but no verified special candidate. For unit
 // coverage only, insert a synthetic upstream candidate to exercise both S/H
 // static cases; Long separately verifies the genuine geometric scope.
 const syntheticCandidate=name==='W2-offset'&&!actualCandidates;
 if(syntheticCandidate)requirement={...requirement,status:'SPECIAL_VERTICAL_MODAL_CANDIDATES',candidateCount:1,candidates:[{element:owners.find(v=>r.classes[v.key]==='beam').key}]};
 const args={r,p,raw:a.raw,source:a.source,o,base,owners,req,requirement,locks,matches:api.matches,contactPattern:api.combinationContactPattern,prepareEffectBatch:liveGravity69j.prepareEffectBatch};
 if(name==='R1'){
  const no=specialVerticalStaticBaselines(args);
  eq(actualCandidates===0&&no.status==='NOT_REQUESTED'&&!no.cases.length,'No identified high-DTS candidate handled');
  return {name,actualCandidates,status:no.status,count,negatives};
 }
 eq(requirement.candidateCount>0,'Candidate required');
 let cached;
 // Capture individual real solves for no-cost adversarial replay tests; the
 // baseline comparison below uses a separately assembled contact61rSolve.
 const solutions=new Map(),capture=(...params)=>{
  const batch=liveGravity69j.prepareEffectBatch(...params);cached=batch;
  return {...batch,solve(w){const sol=batch.solve(w);solutions.set(w.G,sol);return sol}};
 };
 const report=specialVerticalStaticBaselines({...args,prepareEffectBatch:capture});
 eq(report.status==='SPECIAL_VERTICAL_STATIC_BASELINES','Baseline report '+report.status+': '+report.reason);
 eq(report.cases.length===2&&solutions.size===2,'Separate real static solves');
 const N=p.m.n,S=Array(N).fill(0),H=Array(N).fill(0),Sdirect=Array(6).fill(0),Hdirect=Array(6).fill(0),cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
 for(const part of p0.els.filter(v=>v.kind==='shell')){
  const s=snow.find(v=>v.element===part.element),h=earth.find(v=>v.element===part.element);if(!s&&!h)continue;
  const xyz=part.xyz.map(v=>v.map(x=>x/100)),u=xyz[1].map((v,i)=>v-xyz[0][i]),v=xyz[2].map((v,i)=>v-xyz[0][i]),area=Math.hypot(...cross(u,v))/2;
  const q=s?[0,0,-s.pressureKNm2]:[h.hx,h.hy,0],F=s?S:H,summary=s?Sdirect:Hdirect,centroid=[0,1,2].map(i=>xyz.reduce((z,v)=>z+v[i],0)/3),force=q.map(v=>v*area),moment=cross(centroid,force);
  for(let k=0;k<3;k++){summary[k]+=force[k];summary[k+3]+=moment[k];for(let j=0;j<3;j++)F[part.dofs[j*6+k]-1]+=force[k]/3;}
 }
 eq(Sdirect[2]<0,'Nonzero real snow');if(name==='W2-offset')eq(Math.hypot(Hdirect[0],Hdirect[1])>0&&snow.some(v=>v.pressureKNm2===0),'Nonzero wall and declared zero snow sources');
 Sdirect.forEach((v,i)=>close(report.sourceAudit.resultS[i],v));Hdirect.forEach((v,i)=>close(report.sourceAudit.resultH[i],v));
 close(report.snowMassFactor,.3);close(report.snowMassT,-.3*Sdirect[2]/a.r.mass.gravity);
 const expected=[{id:'GQ_S',equation:'4.11',w:{G:1,Q:1,S:.2,H:0},sign:.3},{id:'G09_H',equation:'4.12',w:{G:.9,Q:0,S:0,H:1},sign:-.3}],parts=new Map(p0.els.map(v=>[v.id,v])),contactStates=[];
 for(const [i,z] of expected.entries()){
  const c=report.cases[i],stat=c.staticResult,w=z.w;
  eq(c.id===z.id&&c.equation===z.equation&&c.verticalSign===z.sign&&JSON.stringify(c.weights)===JSON.stringify(w),'Exact separate static weights/sign');
  eq(stat&&['STATIC_EFFECTS_CONTACT_MATCHED','STATIC_EFFECTS_CONTACT_UNMATCHED'].includes(c.status),c.reason);
  eq(!report.approximateVerticalApplied&&!stat.approximateVerticalApplied&&report.verticalFactor===undefined,'Approximate EZ must not be applied');
  for(const obj of [report,c,stat]){eq(api.matches(obj,req),'Exact request identity');for(const k of [...Object.keys(locks),'combinedContactVerified','normativeCombinationVerified','verticalSpecialModalVerified'])eq(obj[k]===false,'Lock '+k);}
  const force=p0.m.F.G.map((v,j)=>w.G*v+w.Q*p0.m.F.Q[j]+w.S*S[j]+w.H*H[j]),independent=contact61rSolve({dofCount:N,upper:p0.m.upper,constraints:p0.m.rows},force,r.vertical);
  force.forEach((v,j)=>{close(stat.appliedLoadVector[j],v);close(stat.displacements[j],independent.displacements[j],1e-7)});
  const active=independent.contacts.filter(v=>v.state==='COMPRESSION').map(v=>v.dof).sort((a,b)=>a-b),baseActive=base.contactActiveDofs.slice().sort((a,b)=>a-b);
  eq(JSON.stringify(stat.contactActiveDofs)===JSON.stringify(active),'Independent contact state');
  if(c.status==='STATIC_EFFECTS_CONTACT_MATCHED')eq(JSON.stringify(active)===JSON.stringify(baseActive)&&c.contactHash===report.contactHash,'Matched exact tangent');
  contactStates.push(c.status);
  eq(stat.frames.length+stat.shells.length===parts.size&&stat.globalAudit.maxRelativeResidual<1e-7&&stat.globalAudit.maxSourceRelativeResidual<1e-7&&stat.nodalError<1e-7&&stat.constraintReactions.length===N,'Full balanced recovery');
  // Independent original local stiffness transformation and signed section
  // forces (the production static recovery uses Klocal); subtract G/Q fixed
  // end equivalent vectors from the original section ledger in same order.
  const ledger=sections68tc.ledger({n:N},p0.els,{...a.source,G:p0.m.F.G,Q:p0.m.F.Q}),byFrame=new Map(ledger.frames.map(v=>[v.id,v]));
  for(const row of stat.frames){
   const f=parts.get(row.id),load=byFrame.get(row.id);eq(f?.kind==='frame'&&f.element===row.element&&load?.element===row.element,'Frame identity');
   const u=f.dofs.map(id=>independent.displacements[id-1]),global=f.Kglobal.map(v=>v.reduce((acc,x,j)=>acc+x*u[j],0));
   // G and Q ledger vectors are in global coordinates; all S/H forces are
   // on shell parts only (there are no additional frame fixed-end terms).
   for(let j=0;j<12;j++)global[j]-=w.G*load.G[j]+w.Q*load.Q[j];
   const local=Array.from({length:4},(_,j)=>f.axes.map(axis=>axis.reduce((acc,x,k)=>acc+x*global[3*j+k],0))).flat();
   for(let j=0;j<6;j++){close(row.I[j],-local[j],1e-6);close(row.J[j],local[j+6],1e-6);}
  }
  for(const row of stat.shells){eq(parts.get(row.id)?.kind==='shell'&&row.stations.length===3&&row.stations.every(v=>v.values.length===8),'Full shell station recovery')}
 }
 eq(report.matchedCaseCount===contactStates.filter(v=>v==='STATIC_EFFECTS_CONTACT_MATCHED').length,'Matched count');
 const blocked=(label,changes)=>{const v=specialVerticalStaticBaselines({...args,...changes});eq(v.status==='BLOCKED'&&v.cases.length===0,label+': '+v.status);negatives.push(label)};
 blocked('stale option', {req:{...req,optionHash:'stale'}});
 blocked('stale candidate', {requirement:{...requirement,inputHash:'stale'}});
 blocked('unsafe approximate', {requirement:{...requirement,approximationBlocked:false}});
 blocked('unlocked', {locks:{...locks,designAllowed:true}});
 blocked('stale base', {base:{...base,inputHash:'stale'}});
 blocked('tampered GQ vector', {base:{...base,appliedLoadVector:base.appliedLoadVector.map((x,i)=>i?x:x+10)}});
 blocked('tampered modal contact', {r:{...r,solutions:[{name:'G+Q',contacts:[]}]}});
 blocked('snow audit replay', {p:{...p,snowMass:{...p.snowMass,totalMassT:p.snowMass.totalMassT+1}}});
 // Refresh option/requirement hashes to isolate source ownership validation
 // from the earlier replay guard.
 for(const [label,key,entries] of [['missing declared S','snow',snow],['missing declared H','earth',earth]]){
  if(!entries.length)continue;
  const revised=api.options({...opts,effects:{...effects,[key]:entries.slice(1)}}),newReq=api.request(input,revised);
  blocked(label,{o:revised,req:newReq,requirement:{...requirement,...newReq}});
 }
 const altered=(label,mutate)=>{
  const v=specialVerticalStaticBaselines({...args,prepareEffectBatch:()=>({audit:cached.audit,solve(w){const sol=solutions.get(w.G);return w.G===1?mutate(sol):sol}})});
  eq(v.status==='SPECIAL_VERTICAL_STATIC_BASELINES'&&v.cases[0].status==='BLOCKED'&&v.cases[0].staticResult===null&&v.cases[1].staticResult,label);negatives.push(label);
 };
 altered('wrong weights',v=>({...v,weights:{...v.weights,G:1.2}}));
 altered('replay other case',v=>({...solutions.get(.9),weights:{...v.weights}}));
 altered('unbalanced recovery',v=>({...v,globalAudit:{...v.globalAudit,maxRelativeResidual:.1}}));
 altered('missing recovered part',v=>({...v,frames:v.frames.slice(1)}));
 // A changed contact mask must never be promoted to a matched baseline.
 const mismatch=specialVerticalStaticBaselines({...args,prepareEffectBatch:()=>({audit:cached.audit,solve:w=>solutions.get(w.G)}),contactPattern:(v,n)=>{
  const pat=api.combinationContactPattern(v,n);return v.scope==='LIVE_ADDITIONAL_EFFECTS_STATIC_DIAGNOSTIC'&&v.weights.G===1?{...pat,hash:'different-tangent'}:pat;
 }});
 eq(mismatch.cases[0].status==='STATIC_EFFECTS_CONTACT_UNMATCHED'&&mismatch.cases[0].staticResult&&!mismatch.cases[0].combinedContactVerified,'Retain separate static only on mismatch');negatives.push('contact mismatch');
 const low=specialVerticalStaticBaselines({...args,o:{...o,effects:{...o.effects,dts:'3'}}});
 eq(low.status==='NOT_REQUESTED'&&!low.cases.length,'Low DTS not requested');
 eq(original===center65a.canonical(M),'Project mutated');
 return {name,actualCandidates,syntheticCandidate,status:report.status,matched:report.matchedCaseCount,contactStates,Sdirect,Hdirect,count,maxError,negatives};
}`;
const modules=['../v69j-vertical-shell-gravity/live_gravity.js','../v69j-vertical-shell-gravity/active_gravity.js','eccentric_candidates.js','story_irregularity.js','modal_sufficiency.js','story_cases.js','drift_limit.js','a1_amplification.js','b3_geometry.js','second_order.js','vertical_requirement.js','special_vertical_modes.js','special_vertical_prefix.js','stability_diagnostic.js','iterative_geometric.js','geometric_second_order.js','dynamic_form.js','static_form.js'];
const code=modules.map(read).join('\n');
const result=new Function('self','postMessage','name',worker+'\n'+code+'\n'+main)({},()=>{},name);
if(name!=='R1'){assert.ok(result.count>1000&&result.negatives.length>=13,result);assert.ok(result.maxError<1e-6,result);}
console.log(JSON.stringify(result,null,2));
