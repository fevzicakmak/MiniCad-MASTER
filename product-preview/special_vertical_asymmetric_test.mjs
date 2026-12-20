import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Different real generated project from the symmetric Long fixture:
// change an actual beam section in input geometry or an additional G load
// on one long beam only; solve normal active
// model with snow and unconstrained full-mass Z excitation. The independent
// global prefix solver is not the production local-load Ritz search.
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html');
const source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=String.raw`{
 const project=reference68a.project('R1');
 project.x=[-50,0,config.span,config.span+50];
 const beam=project.floors[0].e.find(v=>v.type==='Kiriş');
 beam.h=config.depth;
 M=validateProject(project);fi=0;
 const api=miniCadDynamicProduct,s=miniCadStaticProduct.schema(),ref=reference68a.inputs();
 const form={modelHash:s.modelHash,source:'Synthetic asymmetric long-frame diagnostic',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
 const asymKey=form.elements.find(e=>e.key.includes(beam.id))?.key;
 eqFixture(asymKey,'Missing first long beam source key');
 if(config.extraG>0)form.elements.find(e=>e.key===asymKey).g=config.extraG;
 const input=miniCadStaticProduct.input(form),owners=amBuild().elements;
 function eqFixture(x,m){if(!x)throw Error(m)}
 const snow=owners.filter(v=>v.type==='Döşeme').map(v=>({element:v.key,pressureKNm2:.6}));
 const effects={confirm:true,separateFromGravity:true,dts:'1',localExclusion:false,verticalSource:'Synthetic DTS 1',snowSource:'Synthetic uniform roof pressure',earthSource:'No walls in fixture',snow,earth:[]};
 const opts={modeCount:8,eccentric:false,adaptive:false,SDS:1,SD1:.4,source:'Synthetic spectrum—not site data',confirm:true,effects};
 const original=center65a.canonical(M),doc=api.solve(input,opts,()=>{}),sv=doc.specialVertical,request=api.request(input,opts);
 const eq=(x,m)=>{if(!x)throw Error(m)};
 let count=0,maxError=0;
 const close=(a,b,t=1e-6)=>{
  const e=Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));
  eq(Number.isFinite(e)&&e<=t,'Independent comparison: '+a+' != '+b+' ('+e+')');count++;maxError=Math.max(maxError,e);
 };
 const gates=['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed'];
 const locked=(o,extra=[])=>{eq(o&&[...gates,...extra].every(k=>o[k]===false),'Diagnostic promoted: '+o?.status)};
 locked(sv,['adequacyConfirmed','normVerified']);
 eq(api.matches(sv,request)&&center65a.canonical(M)===original,'Live identity or original project changed');
 eq(!api.matches(request,api.request(input,{...opts,effects:{...effects,snow:snow.map(v=>({...v,pressureKNm2:v.pressureKNm2+.1}))}})),'Stale effect identity accepted');
 eq(doc.verticalRequirement.candidateCount===2&&sv.status==='PARTIAL_SPECIAL_VERTICAL_SPECTRUM_DIAGNOSTIC'&&sv.systems.length===2,'Missing real special long-span candidates');
 eq(doc.additionalEffects.status==='BLOCKED_SPECIAL_VERTICAL_MODAL_REQUIRED','Approximate Z must remain blocked');
 const globalPrefix=sv.globalPrefix;
 locked(globalPrefix,['adequacyConfirmed','normVerified']);
 eq(globalPrefix.status==='PARTIAL_GLOBAL_Z_PREFIX_DIAGNOSTIC','Active global prefix: '+globalPrefix.reason);
 eq(globalPrefix.requested===40&&globalPrefix.observedFullPhysicalMassRatio>0.9&&globalPrefix.records.length>0,'Global prefix physical scope');

 // Reconstruct full and owner-specific Z excitation from signed G/Q ledger
 // plus declared snow via independent triangle cross-product areas.
 const a=staticGravityAssembly69j.assemble(input),p=verticalIntegration69j.prepare(a.r,a.raw,a.source),base=liveGravity69j.prepareBatch(a.r,a.source,p).solve(1,1);
 const r={...a.r,solutions:[{name:'G+Q',contacts:base.contacts}]},g=r.mass.gravity,N=p.m.n;
 const ledger=sections68tc.ledger({n:N},p.els,{...a.source,G:p.m.F.G,Q:p.m.F.Q});
 const byPart=new Map(p.els.map(v=>[v.id,v])),mass=Array(N).fill(0),massByOwner=new Map();
 const add=(owner,dof,value)=>{
  eq(Number.isFinite(value)&&value>=0,'Invalid source mass');
  if(!massByOwner.has(owner))massByOwner.set(owner,Array(N).fill(0));
  massByOwner.get(owner)[dof-1]+=value;mass[dof-1]+=value;
 };
 for(const row of [...ledger.frames,...ledger.shells]){
  eq(byPart.get(row.id)?.element===row.element,'Source part identity');
  for(let i=2;i<row.dofs.length;i+=6){
   const m=-(row.G[i]+.3*row.Q[i])/g;
   for(let j=i-2;j<=i;j++)add(row.element,row.dofs[j],m);
  }
 }
 let snowMass=0;
 for(const part of p.els){
  const load=snow.find(v=>v.element===part.element);if(!load)continue;
  eq(part.kind==='shell','Snow shell owner');
  const xyz=part.xyz.map(v=>v.map(x=>x/100)),u=xyz[1].map((x,i)=>x-xyz[0][i]),v=xyz[2].map((x,i)=>x-xyz[0][i]);
  const area=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2;
  const share=.3*load.pressureKNm2*area/(3*g);snowMass+=3*share;
  for(let i=0;i<18;i+=6)for(let j=0;j<3;j++)add(part.element,part.dofs[i+j],share);
 }
 eq(snowMass>0,'Snow excitation required');close(snowMass,doc.snowMass.addedMassT);
 const d=modal69e.prepare(r,{...p.m,mass:{...p.m.mass,diagonal:mass,nodal:p.m.nodes.map(v=>mass[v.dofs[2]-1])}});
 const fullRef=sparse68tnSolve(d,40);
 eq(fullRef.modes.length===40,'40-mode full-model prefix coverage');
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mv=(A,x)=>A.map(row=>dot(row,x));
 const z=v=>v.map((x,i)=>d.translationAxes[i]===2?x:0);
 const massZ=z(mass),totalZ=massZ.reduce((s,v)=>s+v,0);
 const Sa=T=>{const TA=opts.SD1/(15*opts.SDS),TB=opts.SD1/(3*opts.SDS);eq(T>0&&T<=3,'Spectrum domain');return opts.SDS*(T<=TA?.32+.48*T/TA:T<=TB?.8:.8*TB/T)};
 const cqc=(values,periods)=>Math.sqrt(Math.max(0,values.reduce((s,x,i)=>s+values.reduce((sum,y,j)=>{
  const q=Math.min(periods[i],periods[j])/Math.max(periods[i],periods[j]),rho=8*.05**2*(1+q)*q**1.5/((1-q*q)**2+4*.05**2*q*(1+q)**2);
  return sum+x*y*rho;
 },0),0)));
 const reference=fullRef.modes.filter(v=>v.periodS<=3);
 const summary=[];
 let recoveredCount=0,meaningfulGapMyKNm=0,meaningfulGapMassRatio=0,maximumPrefixMyDifferenceKNm=0,tailComponentChecks=0;
 for(const sys of sv.systems){
  const target=sys.targetedModes;
  eq(target?.status==='MATCHED_RITZ_PARTIAL_SPECTRUM','Targeted Ritz unavailable: '+target?.reason);
  locked(target,['verticalSpecialModalVerified','completeModeSetVerified','omittedStationForceBoundVerified']);
  eq(target.contactHash===sys.contactHash&&target.geometryHash===sys.geometryHash&&api.matches(target,request),'Targeted identity');
  const local=Array(N).fill(0),seen=new Set();
  for(const owner of sys.elements){eq(!seen.has(owner)&&massByOwner.has(owner),'Local owner identity');seen.add(owner);massByOwner.get(owner).forEach((value,i)=>local[i]+=value);}
  eq(seen.has(sys.seed),'Local seed owner');const localZ=z(local);
  const refs=reference.map(v=>({v,L:dot(v.fullVector,localZ),F:dot(v.fullVector,massZ)}));
  const nearest=m=>{
   const sorted=refs.map(r=>({...r,error:Math.abs(r.v.lambda-m.lambda)/Math.max(r.v.lambda,m.lambda)})).sort((a,b)=>a.error-b.error);
   eq(sorted[0].error<1e-6&&sorted[1].error>1e-5,'Non-unique independent eigenvalue');
   close(m.periodS,sorted[0].v.periodS);close(m.lambda,sorted[0].v.lambda);
   close(Math.abs(m.gammaLocal),Math.abs(sorted[0].L),1e-5);close(Math.abs(m.gammaFull),Math.abs(sorted[0].F),1e-5);
   return sorted[0];
  };
  const selected=target.modes.map(nearest);
  const gapRefs=[];
  const gr=target.gapRecovery;
  eq(gr.completeModeSetVerified===false&&gr.omittedStationForceBoundVerified===false&&gr.eigenvectorLocalizationVerified===false,'Gap safety gates');
  for(const gap of gr.gaps??[]){
   if(gap.status!=='MATCHED_GAP_MODES_DIAGNOSTIC')continue;
   const exact=refs.filter(m=>m.v.lambda>gap.lowerLambda&&m.v.lambda<gap.upperLambda);
   eq(exact.length===gap.multiplicity&&exact.length===gap.modes.length,'Gap rank identity');
   gap.modes.forEach((m,i)=>{close(m.lambda,exact[i].v.lambda);close(m.periodS,exact[i].v.periodS)});
   close(gap.modes.reduce((v,m)=>v+m.gammaFull**2,0),exact.reduce((v,m)=>v+m.F**2,0),1e-5);
   close(gap.modes.reduce((v,m)=>v+m.gammaLocal**2,0),exact.reduce((v,m)=>v+m.L**2,0),1e-5);
   gapRefs.push(...exact);
  }
  eq(gapRefs.length===gr.recoveredCount,'Gap recovery inventory');
  recoveredCount+=gapRefs.length;
  meaningfulGapMassRatio=Math.max(meaningfulGapMassRatio,gapRefs.reduce((s,m)=>s+m.F**2,0)/totalZ);
  const u=target.unified,combined=[...selected,...gapRefs].sort((a,b)=>a.v.lambda-b.v.lambda);
  eq(new Set(combined.map(q=>q.v)).size===combined.length,'Repeated global eigenpair');
  eq(u.status==='UNIFIED_PARTIAL_SPECTRUM_DIAGNOSTIC','Unified diagnostic unavailable: '+u.reason);
  locked(u,['completeModeSetVerified','omittedStationForceBoundVerified']);
  eq(u.count===combined.length&&u.gapCount===gapRefs.length&&u.ritzCount===selected.length,'Unified mode inventory');
  eq(config.expectGap?gapRefs.length>0:gapRefs.length===0&&gr.status==='NO_VERIFIED_GAPS','Fixture gap expectation');
  u.modes.forEach((m,i)=>close(m.lambda,combined[i].v.lambda));
  close(u.capturedLocalMassT,combined.reduce((s,m)=>s+m.L**2,0),1e-5);
  close(u.capturedFullMassT,combined.reduce((s,m)=>s+m.F**2,0),1e-5);
  const chosen=combined,records=u.records;
  const cov=u.coverage;
  locked(cov,['completeModeSetVerified','omittedStationForceBoundVerified','eigenvectorLocalizationVerified']);
  const covered=cov.status==='REPRESENTED_ROOT_INVENTORY';
  if(covered){
   const checkpoint=cov.highestCheckpointLambda;
   eq(checkpoint<fullRef.modes.at(-1).lambda&&fullRef.modes.every(m=>Math.abs(m.lambda-checkpoint)>1e-7*checkpoint),'Independent checkpoint coverage');
   close(cov.rootCountThroughCheckpoint,refs.filter(m=>m.v.lambda<checkpoint).length,0);
   const outside=fullRef.modes.filter(m=>m.periodS>3).length;close(cov.outsideSpectrumCount,outside,0);
   for(const i of cov.intervals)if(i.matched){
    eq(i.localized===false,'Interval count falsely localized');
    close(i.representedCount,refs.filter(m=>m.v.lambda>i.lowerLambda&&m.v.lambda<i.upperLambda).length,0);
   }
   close(cov.countOutsideMatchedIntervalsThroughCheckpoint,cov.rootCountThroughCheckpoint-cov.matchedIntervalRootCount,0);
  }else if(cov.status==='RANK_ONLY_ROOT_INVENTORY'){
   eq(typeof cov.reason==='string'&&cov.records.length===0&&cov.observedModeCount===u.count,'Rank-only scope');
   eq(cov.possibleFiniteInSpectrumCountUpper>=refs.length,'Rank-only upper below independent in-domain prefix');
   if(cov.finiteInSpectrumCount!==null)eq(cov.finiteInSpectrumCount>=refs.length,'Rank-only total below independent prefix');
  }else eq(cov.status==='UNRESOLVED'&&typeof cov.reason==='string','Coverage status');
  const expectedParts=p.els.filter(v=>v.kind==='frame'&&v.element===sys.seed);
  eq(records.length===expectedParts.length&&new Set(records.map(v=>v.id)).size===records.length,'Whole seed physical frame part scope');
  let maxSelectedMy=0,maxPrefixMy=0,stationComponents=0;
  for(const part of records){
   const f=byPart.get(part.id);eq(f?.kind==='frame'&&f.element===sys.seed,'Frame identity');
   const vectors=modes=>modes.map(({v,L,F})=>{
    const raw=mv(f.Kglobal,f.dofs.map(id=>v.fullVector[id-1])),force=Array.from({length:4},(_,i)=>mv(f.axes,raw.slice(3*i,3*i+3))).flat().map((x,j)=>j<6?-x:x),factor=g*Sa(v.periodS)/v.lambda;
    return {L:force.map(x=>x*factor*L),F:force.map(x=>x*factor*F)};
   });
   const V=vectors(chosen),P=vectors(refs),G=vectors(gapRefs),T=chosen.map(m=>m.v.periodS),Tp=refs.map(m=>m.v.periodS),Tg=gapRefs.map(m=>m.v.periodS);
   const cb=covered?cov.records.find(x=>x.id===part.id):null;
   const tailRefs=covered?refs.filter(m=>m.v.lambda>cov.highestCheckpointLambda):[];
   const TV=vectors(tailRefs);
   eq(part.stations.length===2,'I/J station scope');
   for(const [i,st] of part.stations.entries()){
    eq(st.at===['I','J'][i]&&st.components.length===6,'I/J component scope');
    (i?f.to:f.from).forEach((v,k)=>close(st.xyzM[k],v));
    for(const [k,c] of st.components.entries()){
     const j=6*i+k;eq(c.key===['N','Vy','Vz','T','My','Mz'][k]&&c.unit===['kN','kN','kN','kNm','kNm','kNm'][k],'Component identity');
     const L=cqc(V.map(v=>v.L[j]),T),F=cqc(V.map(v=>v.F[j]),T),prefix=cqc(P.map(v=>v.F[j]),Tp),gap=cqc(G.map(v=>v.F[j]),Tg);
     close(c.localCqc,L,1e-5);close(c.fullCqc,F,1e-5);
     // Compare complete selected CQC and independent 40-mode prefix CQC.
     // Difference is diagnostic only and NOT a certified omitted-force bound.
     if(c.key==='My'){
      maxSelectedMy=Math.max(maxSelectedMy,F);maxPrefixMy=Math.max(maxPrefixMy,prefix);
      maximumPrefixMyDifferenceKNm=Math.max(maximumPrefixMyDifferenceKNm,Math.abs(F-prefix));
      meaningfulGapMyKNm=Math.max(meaningfulGapMyKNm,gap);
     }
     if(cb&&tailRefs.length){
      const b=cb.stations[i].components[k].highFrequencyBound;
      eq(b?.omittedStationForceBoundVerified===false&&b.scope==='CONDITIONAL_ABOVE_CHECKPOINT_ONLY','Conditional high-frequency scope');
      const l=TV.reduce((x,v)=>x+Math.abs(v.L[j]),0),f=TV.reduce((x,v)=>x+Math.abs(v.F[j]),0);
      eq(l<=b.localUpper+1e-5*Math.max(1,b.localUpper)&&f<=b.fullUpper+1e-5*Math.max(1,b.fullUpper),'40-mode tail subset exceeds conditional bound');
      tailComponentChecks+=2;
     }
     stationComponents++;
    }
   }
  }
  eq(maxSelectedMy>1,'Nontrivial whole-Z force in asymmetric frame');
  summary.push({seed:sys.seed,targetedModes:selected.length,recoveredGapModes:gapRefs.length,unifiedStatus:u.status,stationComponents,maxSelectedMy,maxPrefixMy,selectedFullZMassRatio:chosen.reduce((s,m)=>s+m.F**2,0)/totalZ,referencePrefixFullZMassRatio:refs.reduce((s,m)=>s+m.F**2,0)/totalZ,referencePrefixModes:refs.length,coverageStatus:cov.status,coverageReason:cov.reason??null,coverageCheckpointLambda:cov.highestCheckpointLambda??null,finiteInSpectrumCount:cov.finiteInSpectrumCount??null,possibleFiniteInSpectrumCountUpper:cov.possibleFiniteInSpectrumCountUpper??null});
 }
 return {spanCm:config.span,asymmetricBeamDepthCm:config.depth,extraFirstBeamG:config.extraG,status:sv.status,reducedDofs:d.reducedDofs,physicalFrameParts:p.els.filter(f=>f.kind==='frame').length,count,maxError,totalZMassT:totalZ,recoveredCount,meaningfulGapMassRatio,meaningfulGapMyKNm,maximumPrefixMyDifferenceKNm,tailComponentChecks,systems:summary};
}`;
const modules=['../v69j-vertical-shell-gravity/live_gravity.js','../v69j-vertical-shell-gravity/active_gravity.js','eccentric_candidates.js','story_irregularity.js','modal_sufficiency.js','story_cases.js','drift_limit.js','a1_amplification.js','b3_geometry.js','second_order.js','vertical_requirement.js','special_vertical_modes.js','special_vertical_prefix.js','stability_diagnostic.js','iterative_geometric.js','geometric_second_order.js','dynamic_form.js','static_form.js'];
const run=new Function('self','postMessage','config',worker+'\n'+modules.map(read).join('\n')+'\n'+main);
const configs=[{span:2000,depth:60,extraG:0,expectGap:false},{span:2000,depth:50,extraG:1,expectGap:true}];
for(const config of configs){
 const result=run({},()=>{},config);
 assert.ok(result.count>500&&result.maxError<=1e-5);
 if(config.expectGap){assert.ok(result.recoveredCount>0&&result.meaningfulGapMyKNm>0.1&&result.meaningfulGapMassRatio>1e-7);}
 else assert.equal(result.recoveredCount,0);
 console.log(JSON.stringify(result,null,2));
}
