import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const name=process.argv[2]??'Long',dts=process.argv[3]??'1';
assert.ok(['Long','R1'].includes(name));
let html=read('../v69j-vertical-review/index.html');
if(name==='Long'){
 // This is the same-length isolated synthetic fixture transformation used
 // by v69j-vertical-review/live.py. No production geometry is modified.
 const key="id:'R1',title:'Tek katlı dikdörtgen',x:[0,400]";
 assert.equal(html.split(key).length,2);
 html=html.replace(key,key.replace('400','2e3'));
}
const source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const main=`{
 M=validateProject(reference68a.project('R1'));fi=0;
 const api=miniCadDynamicProduct,s=miniCadStaticProduct.schema(),ref=reference68a.inputs();
 const f={modelHash:s.modelHash,source:'Synthetic special vertical integration test',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
 const input=miniCadStaticProduct.input(f),geometry=amBuild(),owners=geometry.elements;
 const snow=owners.filter(v=>v.type==='Döşeme').map(v=>({element:v.key,pressureKNm2:.6}));
 const effects={confirm:true,separateFromGravity:true,dts,localExclusion:false,verticalSource:'Synthetic DTS '+dts,snowSource:'Synthetic uniform roof pressure',earthSource:'No walls in fixture',snow,earth:[]};
 const useScaled=fixtureName==='Long'&&['1','1a','2','2a'].includes(dts);
 const profile={confirm:true,source:'Synthetic R/D/I',I:1.2,X:{R:8,D:3},Y:{R:7,D:2.5},scale:{confirm:true,source:'Synthetic periods',irregularity:'UNKNOWN',X:{Tp:.9,TpA:.25},Y:{Tp:.12,TpA:.4},base:{confirm:true,kind:'NO_BASEMENT_DECLARED',baseZM:0,source:'Synthetic no basement'}}};
 const opts={modeCount:8,eccentric:useScaled,adaptive:false,SDS:1,SD1:.4,source:'Synthetic spectrum—not site data',confirm:true,effects,...(useScaled?{reduction:profile,fullEccentric:{confirm:true,source:'Synthetic footprint'}}:{})};
 const original=center65a.canonical(M),checks=[],negatives=[];
 let count=0,maxError=0,rigidChecks=0;
 const rigidCaseIds=[];

 const close=(a,b,t=1e-8)=>{
  const err=Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));
  if(!Number.isFinite(a)||!Number.isFinite(b)||err>t)throw Error('Independent comparison: '+a+' != '+b+' (error '+err+')');
  maxError=Math.max(maxError,err);count++;
 };
 const eq=(ok,msg)=>{if(!ok)throw Error(msg)};
 // Cross-check special horizontal rigid case frame vectors directly from
 // global element nodal forces and physical eigenvectors, not from the
 // local action operator or any previous combination result.
 const observe=({e,r,p,caseDirections})=>{
  const mul=(A,x)=>A.map(row=>row.reduce((q,v,i)=>q+v*x[i],0));
  for(const c of caseDirections){
   eq(c.specialPartsStatus==='SIGNED_SPECIAL_FRAME_HORIZONTAL_CASE','Rigid special frame extraction: '+c.specialPartsReason);
   rigidCaseIds.push(c.id);
   for(const row of c.specialParts){
    const f=p.els.find(v=>v.id===row.id);eq(f?.element===row.element&&f.kind==='frame','Rigid original frame');
    for(const [j,mode] of e.modes.entries()){
     const u=f.dofs.map(i=>mode.fullVector[i-1]*c.modes[j].coef),force=mul(f.Kglobal,u),local=Array.from({length:4},(_,k)=>mul(f.axes,force.slice(3*k,3*k+3))).flat().map((v,i)=>i<6?-v:v);
     row.stations.forEach((st,i)=>st.vectors[j].forEach((v,k)=>{close(v,local[i*6+k],1e-7);rigidChecks++}));
    }
   }
  }
 };
 const doc=api.solve(input,opts,()=>{},useScaled?observe:null),sv=doc.specialVertical,req=api.request(input,opts);
 if(!sv)throw Error('Missing special vertical result');

 if(doc.verticalRequirement.candidateCount>0 && ['1','1a','2','2a'].includes(dts)){
  // Independently build the physical gravity mesh and solve for the exact
  // G+Q contact state. Reconstruct local mass from the signed G/Q ledger
  // and a separate triangle area calculation for declared snow, not from
  // the special vertical report nor its own partition generator.
  const a=staticGravityAssembly69j.assemble(input),p=verticalIntegration69j.prepare(a.r,a.raw,a.source),base=liveGravity69j.prepareBatch(a.r,a.source,p).solve(1,1);
  const r={...a.r,solutions:[{name:'G+Q',contacts:base.contacts}]},g=a.r.mass.gravity,N=p.m.n;
  const ledger=sections68tc.ledger({n:N},p.els,{...a.source,G:p.m.F.G,Q:p.m.F.Q});
  const byPart=new Map(p.els.map(v=>[v.id,v])),massByOwner=new Map(),mass=Array(N).fill(0);
  const add=(id,dof,m)=>{
   eq(Number.isFinite(m)&&m>=0,'Independent source mass');
   if(!massByOwner.has(id))massByOwner.set(id,Array(N).fill(0));
   massByOwner.get(id)[dof-1]+=m;mass[dof-1]+=m;
  };
  for(const row of [...ledger.frames,...ledger.shells]){
   const part=byPart.get(row.id);eq(part?.element===row.element,'Source load identity');
   for(let i=2;i<row.dofs.length;i+=6){
    const m=-(row.G[i]+.3*row.Q[i])/g;
    for(let j=i-2;j<=i;j++)add(row.element,row.dofs[j],m);
   }
  }
  const cross=(v,w)=>[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]];
  let snowMass=0;
  for(const part of p.els){
   const s=snow.find(v=>v.element===part.element);if(!s)continue;
   eq(part.kind==='shell','Snow shell owner');
   const xyz=part.xyz.map(v=>v.map(x=>x/100)),u=xyz[1].map((x,i)=>x-xyz[0][i]),v=xyz[2].map((x,i)=>x-xyz[0][i]);
   const area=Math.hypot(...cross(u,v))/2,share=.3*s.pressureKNm2*area/(3*g);
   snowMass+=3*share;
   for(let i=0;i<18;i+=6)for(let j=0;j<3;j++)add(part.element,part.dofs[i+j],share);
  }
  eq(snowMass>0,'Positive snow mass fixture required');
  close(doc.snowMass.addedMassT,snowMass);
  const nodes=p.m.nodes.map(v=>mass[v.dofs[2]-1]);
  const d=modal69e.prepare(r,{...p.m,mass:{...p.m.mass,diagonal:mass,nodal:nodes}}),e=sparse68tnSolve(d,opts.modeCount);
  const sum=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mv=(A,x)=>A.map(row=>sum(row,x));
  const cqc=(v,periods)=>Math.sqrt(Math.max(0,v.reduce((s,x,i)=>s+v.reduce((z,y,j)=>{
   const q=Math.min(periods[i],periods[j])/Math.max(periods[i],periods[j]),rho=8*.05**2*(1+q)*q**1.5/((1-q*q)**2+4*.05**2*q*(1+q)**2);
   return z+x*y*rho;
  },0),0)));
  // Independent vertical elastic response spectrum (2.3.5), using the
  // explicit test SDS/SD1. No extrapolation or site-data claim.
  const Sa=T=>{const TA=opts.SD1/(15*opts.SDS),TB=opts.SD1/(3*opts.SDS);eq(T>0&&T<=3,'Spectrum domain');return opts.SDS*(T<=TA?.32+.48*T/TA:T<=TB?.8:.8*TB/T)};
  const periods=e.modes.map(m=>m.periodS),basePart=new Map(base.frames.map(v=>[v.id,v]));
  // Separate full-model sparse eigensolver, independent of local-load Ritz search.
  const fullRef=sparse68tnSolve(d,40);
  eq(fullRef.modes.length===40,'Independent full-model mode coverage');
  const candidateKeys=new Set(doc.verticalRequirement.candidates.map(c=>c.element));
  eq(sv.systems?.length>0,'Candidate modal results missing: '+JSON.stringify(sv));
  const evaluated=new Set();
  for(const sys of sv.systems){
   eq(candidateKeys.has(sys.seed)&&!evaluated.has(sys.seed),'Special seed identity');evaluated.add(sys.seed);
   const localOwners=new Set(sys.elements);
   eq(localOwners.has(sys.seed)&&localOwners.size===sys.elements.length&&[...localOwners].every(v=>massByOwner.has(v)),'Special local neighborhood identity');
   const local=Array(N).fill(0);
   for(const owner of localOwners)massByOwner.get(owner).forEach((v,i)=>local[i]+=v);
   const localGamma=[],fullGamma=[];
   eq(sys.modes?.length===e.modes.length,'Mode count: '+JSON.stringify(sys));
   for(const [i,mode] of e.modes.entries()){
    const L=sum(mode.fullVector,local.map((v,k)=>d.translationAxes[k]===2?v:0)),F=sum(mode.fullVector,mass.map((v,k)=>d.translationAxes[k]===2?v:0));
    localGamma.push(L);fullGamma.push(F);
    const got=sys.modes[i];
    eq(got.mode===i+1,'Mode identity');
    close(got.periodS,mode.periodS,1e-7);close(got.SaG,Sa(mode.periodS));close(got.gammaLocal,L,1e-6);close(got.gammaFull,F,1e-6);close(got.gammaExternal,F-L,1e-6);close(F,mode.participation[2],1e-6);
   }
   const reference=local.reduce((t,v,i)=>t+(d.translationAxes[i]===2?v:0),0),captured=localGamma.reduce((t,v)=>t+v*v,0);
   const unconstrained=local.reduce((t,v,i)=>t+(d.translationAxes[i]===2&&mass[i]>0?v*v/mass[i]:0),0);
   close(sys.localMassT,reference);close(sys.capturedMassT,captured,1e-6);
   eq(sys.constrainedMassEstimateT>0&&sys.constrainedMassEstimateT<=unconstrained*(1+1e-5)&&captured<=sys.constrainedMassEstimateT*(1+1e-5),'Local constrained source mass estimate');
   close(sys.retainedLocalMassRatio,captured/sys.constrainedMassEstimateT,1e-6);
   const expectedParts=p.els.filter(v=>v.element===sys.seed&&v.kind==='frame');
   eq(expectedParts.length===sys.parts.length,'Complete candidate frame parts');
   const actualParts=new Set();
   for(const part of sys.parts){
    const f=byPart.get(part.id),stat=basePart.get(part.id);
    eq(f?.kind==='frame'&&f.element===sys.seed&&part.element===sys.seed&&stat?.element===sys.seed&&!actualParts.has(part.id),'Exact physical frame identity');actualParts.add(part.id);
    eq(part.order.join()===['N','Vy','Vz','T','My','Mz'].join()&&part.units.join()===['kN','kN','kN','kNm','kNm','kNm'].join(),'Frame component units/order');
    const localVectors=[],fullVectors=[];
    for(const [i,mode] of e.modes.entries()){
     // Recover local force from Kglobal, rather than product's Klocal operator,
     // independently transform global nodal forces and apply -I/+J signs.
     const u=f.dofs.map(j=>mode.fullVector[j-1]),global=mv(f.Kglobal,u),force=Array.from({length:4},(_,k)=>mv(f.axes,global.slice(k*3,k*3+3))).flat().map((x,j)=>j<6?-x:x);
     const c=Sa(mode.periodS)*g/mode.lambda;
     localVectors.push(force.map(v=>v*c*localGamma[i]));fullVectors.push(force.map(v=>v*c*fullGamma[i]));
    }
    eq(part.stations.length===2,'I/J station count');
    for(const [j,station] of part.stations.entries()){
     eq(station.at===['I','J'][j]&&station.xyzM.length===3&&station.components.length===6,'I/J station identity');
     const xyz=j?f.to:f.from;xyz.forEach((v,k)=>close(station.xyzM[k],v));
     for(const [k,component] of station.components.entries()){
      eq(component.key===part.order[k]&&component.unit===part.units[k],'Station component identity');
      const L=localVectors.map(v=>v[j*6+k]),F=fullVectors.map(v=>v[j*6+k]),statValue=(j?stat.J:stat.I)[k],lc=cqc(L,periods),fc=cqc(F,periods);
      eq(component.localVectors.length===L.length&&component.fullVectors.length===F.length,'Signed modal vector count');
      for(let h=0;h<L.length;h++){close(component.localVectors[h],L[h],1e-6);close(component.fullVectors[h],F[h],1e-6)}
      close(component.localCqc,lc,1e-6);close(component.fullCqc,fc,1e-6);close(component.staticValue,statValue);close(component.partialMin,statValue-.3*fc,1e-6);close(component.partialMax,statValue+.3*fc,1e-6);
     }
    }
   }
   // Compare each selected isolated local-load Ritz eigenpair against the
   // separate sparse global solver and recover all signed station vectors
   // from physical Kglobal rather than the production action operator.
   const target=sys.targetedModes;
   eq(target?.status==='MATCHED_RITZ_PARTIAL_SPECTRUM','Targeted mode diagnostic: '+JSON.stringify(target));
   eq(target.contactHash===sys.contactHash&&target.geometryHash===sys.geometryHash&&api.matches(target,req)&&target.modes.length>=10&&target.highCount===40&&target.lowCount===32,'Targeted eigenpair/identity coverage');
   eq(target.verticalSpecialModalVerified===false&&target.completeModeSetVerified===false&&target.omittedStationForceBoundVerified===false&&target.combinationTransferAllowed===false,'Targeted safety gates');
   const beforeTargetCount=count;
   eq(target.clusterCompleteMultiplicityVerified===false&&target.matchedClusterCount>=1,'Observed cluster and multiplicity lock');
   const inertia=target.inertia;
   eq(inertia?.scope==='REPRESENTED_GLOBAL_PENCIL_COUNTS_NOT_LOCAL_DESIGN'&&inertia.stiffness.intervalVerified&&inertia.stiffness.positive===d.reducedDofs&&inertia.stiffness.negative===0,'Represented K positivity');
   eq(inertia.clusterCompleteMultiplicityVerified===false&&inertia.completeModeSetVerified===false&&inertia.omittedStationForceBoundVerified===false&&inertia.designAllowed===false,'Inertia lock');
   const checkedCounts=[];function checkCount(shift,row){
    if(!row.intervalVerified){eq(row.negative===null&&row.positive===null,'Unresolved count leaked integer');return}
    eq(row.status==='INTERVAL_COUNT'&&row.negative+row.positive===d.reducedDofs&&row.minimumPivotMargin>0&&row.singlePivots+2*row.doublePivots===d.reducedDofs&&(row.doublePivots?row.minimumDoubleDeterminantMargin>0:row.minimumDoubleDeterminantMargin===null),'Interval inertia dimensions');
    eq(shift<fullRef.modes.at(-1).lambda&&fullRef.modes.every(v=>Math.abs(v.lambda-shift)>1e-7*Math.max(v.lambda,shift)),'Independent 40 mode boundary coverage');
    const independent=fullRef.modes.filter(v=>v.lambda<shift).length;close(row.negative,independent,0);checkedCounts.push({shift,count:row.negative,doublePivots:row.doublePivots});
   }
   checkCount(inertia.cutoff.lowerLambda,inertia.cutoff.lower);checkCount(inertia.cutoff.upperLambda,inertia.cutoff.upper);
   eq(inertia.outsideSpectrumLongPeriodCount===0,'3 s cutoff');
   for(const b of inertia.brackets){checkCount(b.lowerLambda,b.lower);checkCount(b.upperLambda,b.upper);eq(b.eigenvectorLocalizationVerified===false,'False eigenvector localization');if(b.status==='MATCHED_INTERVAL_MULTIPLICITY')eq(b.multiplicity===b.expected,'Cluster count mismatch')}
   eq(inertia.matchedBracketCount>=8&&checkedCounts.length>=18&&inertia.certifiedDoublePivotShifts>0,'Independent meaningful block interval checks');
   let gapTotal=0;for(const gap of inertia.gaps){if(gap.status!=='INTERVAL_GAP_COUNT'){eq(gap.multiplicity===null,'Unresolved gap integer');continue}
    const number=fullRef.modes.filter(v=>v.lambda>gap.lowerLambda&&v.lambda<gap.upperLambda).length;
    close(gap.multiplicity,number,0);gapTotal+=number;}
   close(inertia.minimumEigenvaluesInVerifiedGaps,gapTotal,0);eq(gapTotal>=1,'Known omitted interval not exposed');
   eq(inertia.largestVerifiedCheckpoint?.negative>=13,'Improved verified checkpoint');
   const fullPhys=mass.reduce((s,v,i)=>s+(d.translationAxes[i]===2?v:0),0);
   close(target.physicalLocalMassUpperT,unconstrained);close(target.physicalFullMassUpperT,fullPhys);
   let boundCount=0,maxBoundRatio=0,maxMyFullUpper=0;

   const referenceModes=target.modes.map(m=>{
    const sorted=fullRef.modes.map(v=>({v,diff:Math.abs(v.lambda-m.lambda)/Math.max(v.lambda,m.lambda)})).sort((a,b)=>a.diff-b.diff);
    eq(sorted[0].diff<1e-6&&sorted[1].diff>1e-5,'Independent unique full-model eigenpair');
    const v=sorted[0].v,L=sum(v.fullVector,local.map((x,i)=>d.translationAxes[i]===2?x:0)),F=sum(v.fullVector,mass.map((x,i)=>d.translationAxes[i]===2?x:0));
    close(m.periodS,v.periodS,1e-6);close(m.lambda,v.lambda,1e-6);close(m.SaG,Sa(v.periodS));close(Math.abs(m.gammaLocal),Math.abs(L),1e-5);close(Math.abs(m.gammaFull),Math.abs(F),1e-5);close(m.gammaLocal+m.gammaExternal,m.gammaFull);eq(m.residual<1e-6&&m.mac>=.999,'Targeted independent residual/MAC');
    return {v,L,F};
   });
   const allReferenceModes=fullRef.modes.map(v=>({v,L:sum(v.fullVector,local.map((x,i)=>d.translationAxes[i]===2?x:0)),F:sum(v.fullVector,mass.map((x,i)=>d.translationAxes[i]===2?x:0))}));
   const localMassRef=referenceModes.reduce((t,v)=>t+v.L*v.L,0);close(target.capturedMassT,localMassRef,1e-5);close(target.retainedLocalMassRatio,target.capturedMassT/target.constrainedMassEstimateT);close(target.omittedMassEstimateT,target.constrainedMassEstimateT-target.capturedMassT);
   eq(target.highReturned===target.modes.length+target.excluded.length&&target.retainedLocalMassRatio<1,'Exclusions and incomplete local mass must remain explicit');
   eq(target.records.length===sys.parts.length,'Targeted station coverage');
   for(const part of target.records){
    const f=byPart.get(part.id);eq(f?.element===sys.seed&&part.element===sys.seed,'Targeted element identity');
    const refs=referenceModes.map(({v,L,F})=>{
     const vec=mv(f.Kglobal,f.dofs.map(id=>v.fullVector[id-1])),force=Array.from({length:4},(_,k)=>mv(f.axes,vec.slice(k*3,k*3+3))).flat().map((x,j)=>j<6?-x:x),factor=Sa(v.periodS)*g/v.lambda;
     return {L:force.map(x=>x*factor*L),F:force.map(x=>x*factor*F)};
    });
    const allReferences=allReferenceModes.filter(({v})=>v.periodS<=3).map(({v,L,F})=>{
     const force=Array.from({length:4},(_,k)=>mv(f.axes,mv(f.Kglobal,f.dofs.map(id=>v.fullVector[id-1])).slice(k*3,k*3+3))).flat().map((x,j)=>j<6?-x:x),factor=Sa(v.periodS)*g/v.lambda;
     return {L:force.map(x=>x*factor*L),F:force.map(x=>x*factor*F)};
    });
    for(const [i,st] of part.stations.entries()){
     eq(st.at===['I','J'][i],'Targeted station identity');(i?f.to:f.from).forEach((v,k)=>close(st.xyzM[k],v));
     for(const [k,c] of st.components.entries()){
      const L=refs.map(v=>v.L[6*i+k]),F=refs.map(v=>v.F[6*i+k]),T=referenceModes.map(v=>v.v.periodS);
      L.forEach((x,j)=>close(c.localVectors[j],x,1e-5));F.forEach((x,j)=>close(c.fullVectors[j],x,1e-5));close(c.localCqc,cqc(L,T),1e-5);close(c.fullCqc,cqc(F,T),1e-5);
      const b=c.conditionalForceBound,localDiagonal=f.Klocal[i*6+k][i*6+k],factor=g*.8*opts.SD1/(6*Math.PI);
      eq(b?.scope==='CONDITIONAL_IN_DOMAIN_TOTAL_AND_TAIL'&&b.omittedStationForceBoundVerified===false&&b.retainedCqcWithinConditionalBound===true,'Conditional bound missing or promoted '+part.id+' '+st.at+' '+c.key);
      close(b.localStiffnessDiagonal,localDiagonal);close(b.spectralVelocityFactor,factor);close(b.localUpper,factor*Math.sqrt(unconstrained*localDiagonal));close(b.fullUpper,factor*Math.sqrt(fullPhys*localDiagonal));
      const absL=allReferences.reduce((s,v)=>s+Math.abs(v.L[6*i+k]),0),absF=allReferences.reduce((s,v)=>s+Math.abs(v.F[6*i+k]),0);
      eq(absL<=b.localUpper+1e-6&&absF<=b.fullUpper+1e-6,'Independent 40 mode absolute-sum exceeds conditional bound');
      maxBoundRatio=Math.max(maxBoundRatio,b.localUpper?absL/b.localUpper:0,b.fullUpper?absF/b.fullUpper:0);
      if(c.key==='My')maxMyFullUpper=Math.max(maxMyFullUpper,b.fullUpper);
      boundCount++;

     }
    }
   }
   // The new gap-only searches use rank-derived counts and a separate global
   // solver. Cross-check against the independent 40-mode calculation; no
   // impact on the existing Ritz or combination arrays.
   const gp=target.gapPlan,gr=target.gapRecovery;
   eq(gp?.status==='GAP_PREFIX_SEARCH_PLANNED'&&gp.lowCount<gp.highCount&&gp.highCount<=40,'Gap prefix plan: '+JSON.stringify(gp));
   eq(gr?.status==='MATCHED_GAP_MODES_DIAGNOSTIC','Gap recovery: '+JSON.stringify({reason:gr?.reason,gaps:gr?.gaps?.map(v=>({status:v.status,reason:v.reason}))}));
   eq(gr.designAllowed===false&&gr.completeModeSetVerified===false&&gr.omittedStationForceBoundVerified===false&&gr.eigenvectorLocalizationVerified===false,'Gap recovery locks');
   let recovered=0,gapStationChecks=0;
   for(const gap of gr.gaps){
    if(gap.status!=='MATCHED_GAP_MODES_DIAGNOSTIC')continue;
    const refs=allReferenceModes.filter(({v})=>v.lambda>gap.lowerLambda&&v.lambda<gap.upperLambda);
    eq(refs.length===gap.modes.length&&refs.length===gap.multiplicity,'Independent gap rank');
    eq(gap.records.length===sys.parts.length&&gap.modes.every(m=>m.lambda>gap.lowerLambda&&m.lambda<gap.upperLambda),'Gap mode/part coverage');
    recovered+=refs.length;
    gap.modes.forEach((m,i)=>{close(m.lambda,refs[i].v.lambda,1e-6);close(m.periodS,refs[i].v.periodS,1e-6);eq(m.residual<1e-6,'Gap residual')});
    close(gap.modes.reduce((q,m)=>q+m.gammaLocal**2,0),refs.reduce((q,m)=>q+m.L**2,0),1e-5);
    close(gap.modes.reduce((q,m)=>q+m.gammaFull**2,0),refs.reduce((q,m)=>q+m.F**2,0),1e-5);
    for(const part of gap.records){
     const f=byPart.get(part.id);eq(f?.element===sys.seed,'Gap physical part');
     const modes=refs.map(({v,L,F})=>{
      const force=Array.from({length:4},(_,k)=>mv(f.axes,mv(f.Kglobal,f.dofs.map(id=>v.fullVector[id-1])).slice(k*3,k*3+3))).flat().map((x,j)=>j<6?-x:x),factor=Sa(v.periodS)*g/v.lambda;
      return {L:force.map(x=>x*factor*L),F:force.map(x=>x*factor*F)};
     });
     for(const [i,st] of part.stations.entries())for(const [k,c] of st.components.entries()){
      const periods=refs.map(v=>v.v.periodS),L=modes.map(v=>v.L[6*i+k]),F=modes.map(v=>v.F[6*i+k]);
      eq(c.localVectors.length===refs.length&&c.fullVectors.length===refs.length,'Gap signed vectors');
      close(c.localCqc,cqc(L,periods),1e-5);close(c.fullCqc,cqc(F,periods),1e-5);gapStationChecks+=2;
     }
    }
   }
   eq(recovered===gr.recoveredCount&&recovered===gapTotal&&gapStationChecks>0,'Recovered all known counted gaps in fixture');
   const u=target.unified;
   eq(u?.status==='UNIFIED_PARTIAL_SPECTRUM_DIAGNOSTIC','Unified diagnostic: '+u?.reason);
   eq(u.ritzCount===target.modes.length&&u.gapCount===recovered&&u.count===u.ritzCount+u.gapCount,'Unified mode inventory');
   eq(u.completeModeSetVerified===false&&u.omittedStationForceBoundVerified===false&&u.combinationTransferAllowed===false,'Unified locks');
   const cv=u.coverage;
   eq(cv?.status==='REPRESENTED_ROOT_INVENTORY','Unified count inventory: '+JSON.stringify({reason:cv?.reason,rank:cv?.rank?.reason}));
   eq(cv.completeModeSetVerified===false&&cv.omittedStationForceBoundVerified===false&&cv.combinationTransferAllowed===false,'Count inventory locks');
   eq(cv.rootCountThroughCheckpoint===target.inertia.largestVerifiedCheckpoint.inDomain&&cv.matchedIntervalRootCount===cv.intervals.filter(v=>v.matched&&v.upperLambda<=cv.highestCheckpointLambda).reduce((s,v)=>s+v.representedCount,0)&&cv.countOutsideMatchedIntervalsThroughCheckpoint===cv.rootCountThroughCheckpoint-cv.matchedIntervalRootCount,'Unified count occupancy');
   eq(cv.rank.rankUpper>=cv.rootCountThroughCheckpoint&&cv.possibleRootsAboveCheckpointUpper>=0,'Mass rank count upper bound');
   const cvRefs=allReferenceModes.filter(({v})=>v.lambda>cv.highestCheckpointLambda&&v.periodS<=3);
   if(cv.rootsAboveCheckpoint!==null)eq(cv.rootsAboveCheckpoint>=cvRefs.length,'Rank tail below independent 40-mode subset');
   let tailStationChecks=0;
   for(const rec of cv.records){
    const f=byPart.get(rec.id);eq(f?.element===sys.seed,'High frequency physical part');
    const ref=cvRefs.map(({v,L,F})=>{const force=Array.from({length:4},(_,k)=>mv(f.axes,mv(f.Kglobal,f.dofs.map(id=>v.fullVector[id-1])).slice(k*3,k*3+3))).flat().map((x,j)=>j<6?-x:x),factor=Sa(v.periodS)*g/v.lambda;return {L:force.map(x=>x*factor*L),F:force.map(x=>x*factor*F)};});
    for(const [i,st] of rec.stations.entries())for(const [k,c] of st.components.entries()){
     const b=c.highFrequencyBound;eq(b&&b.scope==='CONDITIONAL_ABOVE_CHECKPOINT_ONLY'&&b.omittedStationForceBoundVerified===false,'High frequency conditional bound missing');
     eq(ref.reduce((q,v)=>q+Math.abs(v.L[6*i+k]),0)<=b.localUpper+1e-6&&ref.reduce((q,v)=>q+Math.abs(v.F[6*i+k]),0)<=b.fullUpper+1e-6,'Independent 40-mode high frequency bound exceeded');tailStationChecks+=2;
    }
   }
   const unifiedRefs=[...referenceModes,...gr.gaps.filter(g=>g.status==='MATCHED_GAP_MODES_DIAGNOSTIC').flatMap(g=>allReferenceModes.filter(({v})=>v.lambda>g.lowerLambda&&v.lambda<g.upperLambda))].sort((a,b)=>a.v.lambda-b.v.lambda);
   eq(unifiedRefs.length===u.modes.length,'Unified independent mode count');
   for(const [i,m] of u.modes.entries())close(m.lambda,unifiedRefs[i].v.lambda,1e-6);
   close(u.capturedLocalMassT,unifiedRefs.reduce((q,m)=>q+m.L**2,0),1e-5);
   close(u.capturedFullMassT,unifiedRefs.reduce((q,m)=>q+m.F**2,0),1e-5);
   let unifiedStationChecks=0;
   for(const part of u.records){
    const f=byPart.get(part.id);eq(f?.element===sys.seed,'Unified physical part');
    const modes=unifiedRefs.map(({v,L,F})=>{
     const force=Array.from({length:4},(_,k)=>mv(f.axes,mv(f.Kglobal,f.dofs.map(id=>v.fullVector[id-1])).slice(k*3,k*3+3))).flat().map((x,j)=>j<6?-x:x),factor=Sa(v.periodS)*g/v.lambda;
     return {L:force.map(x=>x*factor*L),F:force.map(x=>x*factor*F)};
    });
    for(const [i,st] of part.stations.entries())for(const [k,c] of st.components.entries()){
     const periods=unifiedRefs.map(v=>v.v.periodS);
     close(c.localCqc,cqc(modes.map(v=>v.L[6*i+k]),periods),1e-5);
     close(c.fullCqc,cqc(modes.map(v=>v.F[6*i+k]),periods),1e-5);
     const old=target.records.find(p=>p.id===part.id).stations[i].components[k];
     close(c.ritzLocalCqc,old.localCqc,1e-8);close(c.ritzFullCqc,old.fullCqc,1e-8);unifiedStationChecks+=4;
    }
   }
   const gapSummary={plannedCounts:[gp.lowCount,gp.highCount],recoveredCount:recovered,gapStationChecks,intervals:gr.gaps.map(v=>({lowerLambda:v.lowerLambda,upperLambda:v.upperLambda,status:v.status,modes:v.modes?.map(m=>({lambda:m.lambda,periodS:m.periodS,gammaFull:m.gammaFull,gammaLocal:m.gammaLocal})),maxMy:v.records?.length?Math.max(...v.records.flatMap(p=>p.stations.flatMap(st=>st.components.filter(c=>c.key==='My').map(c=>c.fullCqc)))):null}))};
   checks.push({seed:sys.seed,owners:localOwners.size,frameParts:actualParts.size,targeted:{coverage:{finiteInSpectrumCount:cv.finiteInSpectrumCount,rank:cv.rank.rank,rootsAboveCheckpoint:cv.rootsAboveCheckpoint,matchedIntervalRootCount:cv.matchedIntervalRootCount,rootCountThroughCheckpoint:cv.rootCountThroughCheckpoint,countOutsideMatchedIntervalsThroughCheckpoint:cv.countOutsideMatchedIntervalsThroughCheckpoint,possibleRootsAboveCheckpointUpper:cv.possibleRootsAboveCheckpointUpper,maxPeriodS:cv.records[0]?.stations[0]?.components[0]?.highFrequencyBound?.maxPeriodS,tailStationChecks},unified:{count:u.count,ritzCount:u.ritzCount,gapCount:u.gapCount,localRatio:u.observedLocalMassRatio,fullPhysicalRatio:u.observedFullPhysicalMassRatio,unifiedStationChecks,maxMassCross:u.maxMassCross,maxStiffnessCross:u.maxStiffnessCross},gapRecovery:gapSummary,inertia:target.inertia,independentInertiaChecks:checkedCounts,reducedDofs:d.reducedDofs,status:target.status,modeCount:target.modes.length,periods:target.modes.map(v=>v.periodS),ratio:target.retainedLocalMassRatio,excludedCount:target.excluded.length,clusters:target.clusters,matchedClusterCount:target.matchedClusterCount,conditionalBoundComponents:boundCount,largestIndependentAbsoluteSumToBoundRatio:maxBoundRatio,maxMyFullUpper,independentChecks:count-beforeTargetCount}});
  }
  eq(doc.specialVertical.gapGlobalSearches?.length>=2&&doc.specialVertical.gapGlobalSearches.length<=4&&doc.specialVertical.gapGlobalSearches.every(v=>v.status==='SOLVED'),'Shared bounded global search cache');
  // Re-solve the two literal S/H load cases on the original physical mesh.
  // No approximate EZ factor; check the recorded recovered forces and the
  // actual contact status independently of the candidate bridge.
  const sb=doc.specialVerticalStatic,sc=doc.specialVerticalCombinations;
  eq(sb?.status==='SPECIAL_VERTICAL_STATIC_BASELINES','Special static baselines: '+sb?.reason);
  eq(sc?.status==='CONDITIONAL_SPECIAL_VERTICAL_PARTIAL_COMPONENT_CANDIDATES','Special partial combinations: '+JSON.stringify({reason:sc?.reason,systems:sc?.systems?.map(v=>({seed:v.seed,reason:v.reason}))}));
  const literal=[{id:'GQ_S',weights:{G:1,Q:1,S:.2,H:0},coef:.3},{id:'G09_H',weights:{G:.9,Q:0,S:0,H:1},coef:-.3}];
  const batch=liveGravity69j.prepareEffectBatch(r,a.source,p,snow.map(v=>({element:v.element,kind:'S',q:[0,0,-v.pressureKNm2]})));
  close(-batch.audit.resultS[2],snowMass*g/.3,1e-8);
  const baselineHash=api.combinationContactPattern(base,N).hash,accepted=new Map();
  for(const spec of literal){
   const c=sb.cases.find(v=>v.id===spec.id),real=batch.solve(spec.weights);
   eq(c?.staticResult&&c.verticalSign===spec.coef,'Literal static case '+spec.id);
   for(const [k,v] of Object.entries(spec.weights))close(c.weights[k],v,0);
   const matched=api.combinationContactPattern(real,N).hash===baselineHash;
   eq(c.status===(matched?'STATIC_EFFECTS_CONTACT_MATCHED':'STATIC_EFFECTS_CONTACT_UNMATCHED'),'Actual separate case contact '+spec.id);
   for(const f of real.frames){const got=c.staticResult.frames.find(v=>v.id===f.id);eq(got?.element===f.element,'Physical static frame');for(const at of ['I','J'])f[at].forEach((x,i)=>close(x,got[at][i],1e-7))}
   if(matched)accepted.set(c.id,new Map(real.frames.map(f=>[f.id,f])));
  }
  eq(accepted.size>=1,'At least one same-contact baseline');
  const aux=new Map(doc.modalElementActions.parts.map(v=>[v.id,v]));let candidateChecks=0;
  for(const sys of sc.systems){
   eq(sys.status==='MATCHED_SYSTEM_PARTIAL_COMPONENT_CANDIDATES','Candidate system '+sys.seed+': '+sys.reason);
   const target=sv.systems.find(v=>v.seed===sys.seed).targetedModes;
   for(const part of sys.records){
    const tf=target.records.find(v=>v.id===part.id),hf=aux.get(part.id);
    eq(tf&&hf?.element===sys.seed,'Candidate physical part');
    for(const [i,st] of part.stations.entries())for(const [j,c] of st.components.entries()){
     const full=tf.stations[i].components[j],EZ=cqc(full.fullVectors,target.modes.map(v=>v.periodS));
     const dX=hf.stations[i].directions.find(v=>v.axis==='X'),dY=hf.stations[i].directions.find(v=>v.axis==='Y');
     const EX=cqc(dX.vectors.map(v=>v[j]),periods),EY=cqc(dY.vectors.map(v=>v[j]),periods);
     eq(c.baselines.length===accepted.size,'No contact mismatch candidates');
     for(const b of c.baselines){
      const staticValue=accepted.get(b.caseId)?.get(part.id)?.[st.at]?.[j],coefficient=literal.find(v=>v.id===b.caseId).coef;
      close(b.staticValue,staticValue);close(b.EX,EX,1e-7);close(b.EY,EY,1e-7);close(b.EZ,EZ,1e-7);
      const want=[];for(const main of ['X','Y'])for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1])want.push(staticValue+(main==='X'?1:.3)*sx*EX+(main==='Y'?1:.3)*sy*EY+coefficient*sz*EZ);
      const actual=b.values.map(v=>v.value).sort((a,b)=>a-b);want.sort((a,b)=>a-b);
      eq(actual.length===16,'16 distinct sign alternatives, not joint response');actual.forEach((x,k)=>close(x,want[k],1e-7));
      close(b.min,want[0],1e-7);close(b.max,want[15],1e-7);candidateChecks+=16;
     }
    }
   }
  }
  eq(sc.candidateCount===candidateChecks&&candidateChecks>0,'All scalar partial candidates counted');
  for(const k of ['designAllowed','normVerified','combinationTransferAllowed','verticalSpecialModalVerified','combinedContactVerified','simultaneousVector'])eq(sc[k]===false,'Special combination lock '+k);
  checks.push({specialCombination:true,staticCases:sb.cases.map(v=>({id:v.id,status:v.status,reason:v.reason,weights:v.weights})),candidateCount:sc.candidateCount,matchedCases:[...accepted.keys()],systems:sc.systems.map(v=>({seed:v.seed,candidateCount:v.candidateCount,parts:v.records.length}))});
  if(useScaled){
   const sca=doc.specialVerticalScaled,ec=doc.specialVerticalEccentric;
   eq(doc.fullEccentric.status==='CONDITIONAL_FULL_LEVEL_ECCENTRIC_DIAGNOSTIC','Full rigid case status '+doc.fullEccentric.reason);
   eq(sca?.status==='CONDITIONAL_SPECIAL_VERTICAL_SCALED_COMPONENT_CANDIDATES','Special scale: '+JSON.stringify({reason:sca?.reason,systems:sca?.systems?.map(v=>({seed:v.seed,reason:v.reason}))}));
   eq(ec?.status==='CONDITIONAL_SPECIAL_VERTICAL_ECCENTRIC_COMPONENT_ENVELOPE','Special eccentric: '+JSON.stringify({reason:ec?.reason,systems:ec?.systems?.map(v=>({seed:v.seed,reason:v.reason}))}));
   eq(rigidCaseIds.length===6&&new Set(rigidCaseIds).size===6&&rigidChecks>0,'All six physical cases observed');
   const partialBySeed=new Map(sc.systems.map(v=>[v.seed,v])),scaledBySeed=new Map(sca.systems.map(v=>[v.seed,v]));
   const rr=doc.reduction,rigid=doc.fullEccentric.caseDirections;
   const redFactor=(T,axis)=>{const {R,D}=profile[axis],TB=opts.SD1/opts.SDS;return 1/(T<=TB?D+(R/profile.I-D)*T/TB:R/profile.I)};
   let scaledCount=0,eccCount=0;
   for(const sys of ec.systems){
    const old=partialBySeed.get(sys.seed),ss=scaledBySeed.get(sys.seed);eq(old&&ss&&sys.records.length===ss.records.length&&ss.records.length===old.records.length,'Special branch system coverage');
    for(const p of sys.records){
     const af=aux.get(p.id),pf=old.records.find(v=>v.id===p.id),sf=ss.records.find(v=>v.id===p.id);
     eq(af&&pf&&sf&&p.element===sys.seed,'Special branch part identity');
     for(const [i,st] of p.stations.entries())for(const [j,c] of st.components.entries()){
      const elast=pf.stations[i].components[j],reduced=sf.stations[i].components[j];
      const amps=['X','Y'].map(axis=>{const a=af.stations[i].directions.find(v=>v.axis===axis);return cqc(a.vectors.map((v,k)=>v[j]*redFactor(periods[k],axis)),periods)});
      for(const b of c.baselines){
       const sb=reduced.baselines.find(v=>v.caseId===b.caseId),un=elast.baselines.find(v=>v.caseId===b.caseId);
       close(b.staticValue,un.staticValue);close(b.EZ,un.EZ);close(sb.EZ,un.EZ);
       eq(b.branches.length===sca.branches.length&&sb.branches.length===sca.branches.length,'Gamma branches separate');
       for(const [k,z] of b.branches.entries()){
        const br=sca.branches[k],u=sb.branches[k],g=br.gammaE;
        const beta=doc.physicalBase.directions.map(x=>Math.max(1,g*x.scale.equivalentKN/x.scale.modalKN));
        close(u.EX,amps[0]*beta[0]);close(u.EY,amps[1]*beta[1]);close(u.EZ,un.EZ);close(z.EZ,un.EZ);
        const dirs=['X','Y'].map((axis,h)=>[{id:'FLEX_'+axis,value:amps[h]*beta[h]},...rigid.filter(v=>v.axis===axis).map(v=>{
         const st=v.specialParts.find(p=>p.id===af.id).stations[i],value=cqc(st.vectors.map(row=>row[j]),v.modes.map(m=>m.periodS))*Math.max(1,g*v.scale.equivalentKN/v.scale.modalKN);return {id:v.id,value};
        })]);
        const all=[];for(const x of dirs[0])for(const y of dirs[1])for(const main of ['X','Y'])for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1])all.push(b.staticValue+(main==='X'?1:.3)*sx*x.value+(main==='Y'?1:.3)*sy*y.value+un.verticalSign*sz*un.EZ);
        const rad=Math.max(u.EX+.3*u.EY,.3*u.EX+u.EY)+.3*un.EZ;
        close(u.min,b.staticValue-rad);close(u.max,b.staticValue+rad);
        close(z.min,Math.min(...all));close(z.max,Math.max(...all));close(z.EX,Math.max(...dirs[0].map(v=>v.value)));close(z.EY,Math.max(...dirs[1].map(v=>v.value)));
        eq(z.EXCase===dirs[0].find(v=>Math.abs(v.value-z.EX)<1e-8*Math.max(1,z.EX))?.id||dirs[0].some(v=>v.id===z.EXCase&&Math.abs(v.value-z.EX)<1e-8*Math.max(1,z.EX)),'Critical X source');
        eq(dirs[1].some(v=>v.id===z.EYCase&&Math.abs(v.value-z.EY)<1e-8*Math.max(1,z.EY)),'Critical Y source');
        scaledCount+=16;eccCount+=all.length;
       }
      }
     }
    }
   }
   eq(scaledCount===sca.candidateCount&&eccCount===ec.candidateCount&&eccCount>0,'Complete conditional candidate count');
   for(const v of [sca,ec])for(const k of ['designAllowed','normVerified','combinationTransferAllowed','verticalSpecialModalVerified','combinedContactVerified','simultaneousVector'])eq(v[k]===false,'Special branch lock '+k);
   checks.push({specialScaledEccentric:true,scaledCount,eccCount,rigidChecks,rigidCaseIds,branches:sca.branches,systems:ec.systems.map(v=>({seed:v.seed,parts:v.records.length,candidateCount:v.candidateCount}))});
  }
  // Reconstruct the production bridge's prerequisite objects to attack
  // identity and ledger guards. These deliberately damaged variants must
  // never produce a usable number or unlock the approximate method.
  const pSnow=api.snowMassModel(r,p,owners,effects,g),internal={},sp=api.spectrum(e,opts,g),partition=api.massPartition(r,pSnow,a.source,d,e,sp,owners,M.floors,internal);
  const args={r,p:pSnow,raw:a.raw,d,e,internal,partition,base:{...base,modelHash:req.modelHash,inputHash:req.inputHash},actions:doc.modalElementActions,combinations:doc.combinationCandidates,requirement:doc.verticalRequirement,o:api.options(opts),req};
  const variants=[
   ['stale option identity',{requirement:{...args.requirement,optionHash:'stale'}}],
   ['stale modal contact',{actions:{...args.actions,contactHash:'wrong'}}],
   ['wrong static input',{base:{...args.base,inputHash:'wrong'}}],
   ['modified owner mass',{internal:{...internal,entries:internal.entries.map((v,i)=>i===0?{...v,mass:v.mass+1}:v)}}]
  ];
  for(const [name,change] of variants){
   const v=api.specialVerticalDiagnostic({...args,...change});
   eq(v.status==='BLOCKED'&&v.systems.length===0&&v.combinationTransferAllowed===false,'Damaged special vertical inputs produced results: '+name);
   negatives.push({name,status:v.status,reason:v.reason});
  }
 }
 return {doc,req,count,maxError,checks,negatives,sameProject:original===center65a.canonical(M),staleOptionsRejected:!api.matches(req,api.request(input,{...opts,effects:{...effects,snow:snow.map(v=>({...v,pressureKNm2:v.pressureKNm2+.1}))}}))};
}`;
const modules=['../v69j-vertical-shell-gravity/live_gravity.js','../v69j-vertical-shell-gravity/active_gravity.js','eccentric_candidates.js','story_irregularity.js','modal_sufficiency.js','story_cases.js','drift_limit.js','a1_amplification.js','b3_geometry.js','second_order.js','vertical_requirement.js','special_vertical_modes.js','special_vertical_prefix.js','stability_diagnostic.js','iterative_geometric.js','geometric_second_order.js','dynamic_form.js','static_form.js'];
const result=new Function('self','postMessage','dts','fixtureName',worker+'\n'+modules.map(read).join('\n')+'\n'+main)({},()=>{},dts,name);
const {doc,req,count,maxError,checks,negatives,sameProject,staleOptionsRejected}=result,v=doc.specialVertical;
assert.equal(sameProject,true);assert.equal(staleOptionsRejected,true);
for(const k of ['modelHash','inputHash','optionHash'])assert.equal(v[k],req[k]);
for(const k of ['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed','adequacyConfirmed','normVerified'])assert.equal(v[k],false,k);
if(!['1','1a','2','2a'].includes(dts)){
 assert.equal(v.status,'NOT_REQUESTED');
 assert.equal(doc.specialVerticalStatic.status,'NOT_REQUESTED');
 assert.equal(doc.specialVerticalCombinations.status,'NOT_REQUESTED');
 assert.equal(doc.additionalEffects.status,'DECLARED_ADDITIONAL_STATIC_EFFECTS');
}else if(name==='R1'){
 assert.equal(doc.verticalRequirement.candidateCount,0);
 assert.equal(v.status,'NO_IDENTIFIED_CANDIDATE',v.reason);
 assert.equal(doc.additionalEffects.status,'BLOCKED_SPECIAL_VERTICAL_SCOPE_UNRESOLVED');
 assert.equal(doc.specialVerticalStatic.cases.length,0);
 assert.notEqual(doc.specialVerticalCombinations.status,'CONDITIONAL_SPECIAL_VERTICAL_PARTIAL_COMPONENT_CANDIDATES');
 assert.equal(v.systems?.length??0,0);
}else{
 assert.ok(doc.verticalRequirement.candidateCount>=2,JSON.stringify(doc.verticalRequirement));
 assert.equal(v.status,'PARTIAL_SPECIAL_VERTICAL_SPECTRUM_DIAGNOSTIC',v.reason);
 assert.equal(doc.additionalEffects.status,'BLOCKED_SPECIAL_VERTICAL_MODAL_REQUIRED');
 assert.equal(doc.extendedEffectCandidates.status,'BLOCKED');
 assert.ok(count>500&&checks.length>=2&&maxError<1e-6,JSON.stringify({count,checks,maxError}));
 assert.equal(negatives.length,4);
}
console.log(JSON.stringify({model:name,dts,status:v.status,candidates:doc.verticalRequirement.candidateCount,approximation:doc.additionalEffects.status,checks,negatives,count,maxError,snowMassT:doc.snowMass.addedMassT,sameProject,staleOptionsRejected},null,2));
