import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const modules=['../v69j-vertical-shell-gravity/live_gravity.js','../v69j-vertical-shell-gravity/active_gravity.js','eccentric_candidates.js','story_irregularity.js','modal_sufficiency.js','story_cases.js','drift_limit.js','a1_amplification.js','b3_geometry.js','second_order.js','vertical_requirement.js','special_vertical_modes.js','special_vertical_prefix.js','stability_diagnostic.js','iterative_geometric.js','geometric_second_order.js','dynamic_form.js','static_form.js'];
const main=`
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const schema=miniCadStaticProduct.schema(),ref=reference68a.inputs(),form={modelHash:schema.modelHash,source:'Synthetic iterative integration',confirm:true,h:200,psi:.3,elements:schema.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const input=miniCadStaticProduct.input(form),opts={modeCount:4,eccentric:false,SDS:spectrumScale,SD1:.4*spectrumScale,source:'Synthetic elastic spectrum',confirm:true,iterativeSecondOrder:true};
const doc=miniCadDynamicProduct.solve(input,opts),diag=doc.geometricSecondOrder;
assert.ok(diag.cases.length===4,diag.reason);
const checked=diag.cases.map(c=>c.iterative);
const assembly=staticGravityAssembly69j.assemble(input),mesh=verticalIntegration69j.prepare(assembly.r,assembly.raw,assembly.source),baseCase=liveGravity69j.prepareBatch(assembly.r,assembly.source,mesh).solve(1,1);
const partMap=new Map(mesh.els.map(t=>[t.id,t])),baseFrame=new Map(baseCase.frames.map(t=>[t.id,t])),baseShell=new Map(baseCase.shells.map(t=>[t.id,t])),baseContacts=new Map(baseCase.contacts.map(t=>[t.dof,t]));
const dot=(x,y)=>x.reduce((s,v,k)=>s+v*y[k],0);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),a+' vs '+b);
// Closed-form benchmark: affine transverse slope, varying axial prestress,
// rotated frame; independent endpoint work and signed quadratic integral.
const I=[[1,0,0],[0,1,0],[0,0,1]],R=[[0,1,0],[-1,0,0],[0,0,1]],L=2,dy=.08,dz=.06,N0=-120,N1=-60,delta=N1-N0,mean=(N0+N1)/2;
const localD=[0,0,0,0,-dz/L,dy/L,0,dy,dz,0,-dz/L,dy/L];
const expectedLocal=[0,-mean*dy/L,-mean*dz/L,0,dz*delta/12,-dy*delta/12,0,mean*dy/L,mean*dz/L,0,-dz*delta/12,dy*delta/12];
const toGlobal=(v,R)=>Array.from({length:12},(_,i)=>R.reduce((s,a,j)=>s+a[i%3]*v[3*Math.floor(i/3)+j],0));
let geometricAnalyticChecks=0,geometricChecks=0,geometricMaxResidual=0,geometricAuditParts=0;
for(const axes of [I,R])for(const [phiY,phiZ] of [[0,0],[.2,.7],[4,2]]){
 const f={kind:'frame',lengthM:L,axes,phiY,phiZ},displacement=toGlobal(localD,axes),referenceAction=toGlobal(expectedLocal,axes);
 const z=iterativeGeometricNodalAudit({f,prestress:{N0,N1},displacement,referenceAction});
 assert.equal(z.designAllowed,false);assert.equal(z.physicalSecondOrderSectionVerified,false);assert.equal(z.method,'FRAME_ANALYTIC_POLYNOMIAL_INTEGRAL');
 z.globalNodalActions.forEach((v,i)=>{close(v,referenceAction[i]);geometricAnalyticChecks++});
 [...z.localFrameEndActions.I,...z.localFrameEndActions.J].forEach((v,i)=>{close(v,expectedLocal[i]);geometricAnalyticChecks++});
 close(z.signedQuadraticWorkKNm,mean*(dy*dy+dz*dz)/L);geometricAnalyticChecks++;
 const rigid=iterativeGeometricNodalAudit({f,prestress:{N0,N1},displacement:[1,2,3,0,0,0,1,2,3,0,0,0],referenceAction:Array(12).fill(0)});
 rigid.globalNodalActions.forEach(v=>{close(v,0);geometricAnalyticChecks++});close(rigid.signedQuadraticWorkKNm,0);geometricAnalyticChecks++;
 assert.throws(()=>iterativeGeometricNodalAudit({f,prestress:{N0,N1},displacement,referenceAction:referenceAction.map((v,i)=>i===0?v+.1:v)}),/uyuşmuyor/);
}
// Cubic displacement with both end rotations zero, constant tensile N:
// slope = 6*dy*s*(1-s)/L, squared integral = 6/5*dy²/L².
const tensile=80,cubicD=Array(12).fill(0),cubicA=Array(12).fill(0);
cubicD[7]=dy;cubicA[1]=-6*tensile*dy/(5*L);cubicA[7]=-cubicA[1];cubicA[5]=cubicA[11]=-tensile*dy/10;
const cubic=iterativeGeometricNodalAudit({f:{kind:'frame',axes:I,lengthM:L,phiY:0,phiZ:0},prestress:{N0:tensile,N1:tensile},displacement:cubicD,referenceAction:cubicA});
cubic.globalNodalActions.forEach((v,i)=>{close(v,cubicA[i]);geometricAnalyticChecks++});
close(cubic.signedQuadraticWorkKNm,6*tensile*dy*dy/(5*L));geometricAnalyticChecks++;
const sx=[[0,0,0],[200,0,0],[0,100,0]],SN=[-20,10,5],sgx=.3,sgy=-.2,tx=SN[0]*sgx+SN[2]*sgy,ty=SN[2]*sgx+SN[1]*sgy;
for(const slanted of [false,true]){
 // The shell's local triangle has edges 2 m, 1 m; rigid rotation in 3D
 // leaves its intrinsic metric, and selected global displacement field, unchanged.
 const xyz=slanted?sx.map(([x,y,z])=>[x,0,y]):sx,f={kind:'shell',xyz},displacement=[0,0,0,0,0,0,0,0,sgx*2,0,0,0,0,0,sgy,0,0,0],referenceAction=[0,0,-tx/2-ty,0,0,0,0,0,tx/2,0,0,0,0,0,ty,0,0,0];
 const z=iterativeGeometricNodalAudit({f,prestress:{N:SN},displacement,referenceAction});
 assert.equal(z.method,'SHELL_TRIANGLE_METRIC_GRADIENT');assert.equal(z.localFrameEndActions,null);
 z.globalNodalActions.forEach((v,i)=>{close(v,referenceAction[i]);geometricAnalyticChecks++});close(z.signedQuadraticWorkKNm,sgx*tx+sgy*ty);geometricAnalyticChecks++;
 assert.throws(()=>iterativeGeometricNodalAudit({f:{...f,xyz:[xyz[0],xyz[1],xyz[1]]},prestress:{N:SN},displacement,referenceAction}),/dejenere/);
}
let independentChecks=0,sectionChecks=0,sectionStations=0,sectionNegatives=[];
for(const a of checked){
 assert.ok(a);
 for(const k of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','normativeSecondOrderVerified','stabilityVerified','geometricNonlinearSolvePerformed'])assert.equal(a[k],false);
 if(a.status==='CONVERGED_REFERENCE_GEOMETRY_SECANT_INCREMENT'){
  assert.equal(a.acceptedScale,1);assert.ok(a.history.length>=4&&a.history.every((r,i)=>r.localResidual<=5e-7&&r.residual<=5e-8&&r.minScaledSecantPivot>0&&(!i||r.loadFactor>a.history[i-1].loadFactor)));
  assert.ok(a.finalContact.every(c=>c.compressionKN>=0&&c.freeGapM>=0&&c.compressionKN*c.freeGapM===0));
  assert.equal(a.finalContact.filter(c=>c.active!==c.was).length,a.finalContactChanges.length);
  assert.equal(a.framePrestress.length,diag.frameCount);assert.equal(a.shellPrestress.length,diag.shellCount);
  assert.equal(a.incrementalEquilibriumVerified,true);

  const receipt=a.signedSectionReceipt,c=diag.cases[checked.indexOf(a)];
  assert.equal(receipt.status,'SIGNED_MATERIAL_SECTION_RECEIPT',receipt.reason);
  for(const k of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','normVerified','normativeCombinationVerified','fullNonlinearSectionVerified','geometricSectionForcesAvailable','combinedNormativeLoadCase'])assert.equal(receipt[k],false);
  assert.equal(receipt.simultaneousMaterialVector,true);
  assert.equal(receipt.source.mode,c.mode); assert.equal(receipt.source.axis,c.axis);assert.equal(receipt.source.sign,c.sign);
  for(const k of ['modelHash','inputHash','optionHash'])assert.equal(receipt[k],doc[k]);
  assert.equal(receipt.partCount,mesh.els.length);assert.equal(new Set(receipt.records.map(v=>v.id)).size,mesh.els.length);
  assert.ok(receipt.maxMaterialClosure<1e-7&&receipt.maxEndClosure<1e-7);
  let ctr=0;
  for(const rec of receipt.records){
   const f=partMap.get(rec.id);assert.equal(rec.element,f.element);assert.deepEqual(rec.dofs,f.dofs);
   const disp=f.dofs.map(i=>a.incrementFull[i-1]),frame=f.kind==='frame';
   if(frame){
    const base=baseFrame.get(rec.id),local=Array.from({length:4},(_,i)=>f.axes.map(row=>dot(row,disp.slice(3*i,3*i+3)))).flat();
    const force=f.Klocal.map(row=>dot(row,local)),I=force.slice(0,6).map(v=>-v),J=force.slice(6),q=base.sectionLoad.qLocalKNm;
    const evaluate=(v,x,q)=>[v[0]-q[0]*x,v[1]-q[1]*x,v[2]-q[2]*x,v[3],v[4]+v[2]*x-q[2]*x*x/2,v[5]-v[1]*x+q[1]*x*x/2];
    assert.deepEqual(rec.order,['N','Vy','Vz','T','My','Mz']);assert.deepEqual(rec.units,['kN','kN','kN','kNm','kNm','kNm']);
    for(const st of rec.stations){
     const x=st.xM;assert.ok(x>=0&&x<=f.lengthM);const bv=evaluate(base.I,x,q),iv=evaluate(I,x,[0,0,0]);
     for(let j=0;j<6;j++){close(st.baseline[j],bv[j]);close(st.increment[j],iv[j]);close(st.material[j],bv[j]+iv[j]);sectionChecks+=3;}
     st.xyzM.forEach((v,j)=>{close(v,f.from[j]+(f.to[j]-f.from[j])*st.s);sectionChecks++});
    }
    rec.stations.at(-1).increment.forEach((v,j)=>{close(v,J[j]);sectionChecks++});
   }else{
    const base=baseShell.get(rec.id),mem=memTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(0,2)),dk=dkmtTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(2));
    const ex=mem.axes.u,ey=mem.axes.v,n=mem.axes.normal,tr=[],rot=[];
    for(let i=0;i<3;i++){const q=disp.slice(i*6,i*6+3),w=disp.slice(i*6+3,i*6+6);tr.push(dot(ex,q),dot(ey,q));rot.push(dot(n,q),-dot(ey,w),dot(ex,w))}
    const N=mem.D.map(r=>dot(r,mem.B.map(b=>dot(b,tr)))*mem.thicknessM);
    assert.deepEqual(rec.order,['Nxx','Nyy','Nxy','Mxx','Myy','Mxy','Qx','Qy']);
    for(const [i,st] of rec.stations.entries()){
     const cur=dk.curvatureBAtGauss[i].map(r=>dot(r,rot)),v=[...N,...dk.bendingD.map(r=>dot(r,cur)),...dk.shearBAtGauss[i].map(r=>dot(r,rot)*dk.shearS)];
     for(let j=0;j<8;j++){close(st.baseline[j],base.stations[i].values[j]);close(st.increment[j],v[j]);close(st.material[j],base.stations[i].values[j]+v[j]);sectionChecks+=3;}
    }
   }
   assert.ok(rec.geometricGlobal.every(Number.isFinite)&&rec.geometricGlobal.length===rec.dofs.length);assert.equal(rec.geometricGlobalConvention,'GLOBAL_NODAL_DOF_FORCE_NOT_SECTION_RESULTANT');
   const prestress=frame?a.framePrestress.find(v=>v.id===rec.id):a.shellPrestress.find(v=>v.id===rec.id);
   const H=frame?pdelta63qGeo(f,prestress.N0,prestress.N1):shell63rGeo(f.xyz.map(v=>v.map(x=>x/100)),prestress.N);
   rec.geometricGlobal.forEach((v,j)=>{close(v,dot(H[j],disp));sectionChecks++});
   const ga=rec.geometricAudit;
   assert.equal(ga.status,'VERIFIED_WEAK_FORM_GEOMETRIC_NODAL_ACTIONS');assert.equal(ga.designAllowed,false);assert.equal(ga.physicalSecondOrderSectionVerified,false);
   assert.ok(ga.maxRelativeResidual<=1e-7&&[ga.actionResidual,ga.energyResidual,ga.translationResidual].every(x=>x<=ga.maxRelativeResidual));
   ga.globalNodalActions.forEach((v,j)=>{close(v,dot(H[j],disp));geometricChecks++});
   close(ga.signedQuadraticWorkKNm,dot(disp,rec.geometricGlobal));geometricChecks++;
   for(let j=0;j<3;j++){close(rec.geometricGlobal.filter((_,i)=>i%6===j).reduce((s,v)=>s+v,0),0);geometricChecks++}
   if(frame){
    assert.equal(ga.method,'FRAME_ANALYTIC_POLYNOMIAL_INTEGRAL');
    const local=Array.from({length:4},(_,i)=>f.axes.map(row=>dot(row,rec.geometricGlobal.slice(3*i,3*i+3)))).flat();
    [...ga.localFrameEndActions.I,...ga.localFrameEndActions.J].forEach((v,i)=>{close(v,local[i]);geometricChecks++});
   }else {assert.equal(ga.method,'SHELL_TRIANGLE_METRIC_GRADIENT');assert.equal(ga.localFrameEndActions,null)}
   geometricAuditParts++;geometricMaxResidual=Math.max(geometricMaxResidual,ga.maxRelativeResidual);

   ctr+=rec.stations.length;sectionChecks+=rec.geometricGlobal.length;
  }
  assert.equal(receipt.stationCount,ctr);sectionStations+=ctr;
  assert.equal(receipt.geometricAuditSummary.partCount,receipt.partCount);
  assert.equal(receipt.geometricAuditSummary.physicalSecondOrderSectionVerified,false);
  assert.equal(receipt.geometricAuditSummary.maxRelativeResidual,Math.max(...receipt.records.map(r=>r.geometricAudit.maxRelativeResidual)));
  for(const c of receipt.finalContact){const v=a.finalContact.find(z=>z.dof===c.dof);assert.equal(c.active,v.active);close(c.freeGapM,v.freeGapM);close(c.compressionKN,v.compressionKN);sectionChecks+=3;}
  // Reconstitute the exact accepted state to exercise negative admission.
  if(!sectionNegatives.length){
   const req=miniCadDynamicProduct.request(input,opts),base={...baseCase,modelHash:req.modelHash,inputHash:req.inputHash},locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false,normVerified:false};
   const final={q:receipt.signedReducedLoad.map(()=>0),u:a.incrementFull,totalU:base.displacements.map((v,i)=>v+a.incrementFull[i]),target:receipt.signedReducedLoad,residual:a.history.at(-1).residual,states:a.finalContact,st:{frames:a.framePrestress.map(v=>({...partMap.get(v.id),...v})),shells:a.shellPrestress.map(v=>({...partMap.get(v.id),...v,xyz:partMap.get(v.id).xyz.map(x=>x.map(w=>w/100))}))}};
   const inp={base,parts:mesh.els.map(f=>({f,op:miniCadDynamicProduct.modalElementOperator(f)})),final,r:assembly.r,p:mesh,contact:miniCadDynamicProduct.combinationContactPattern(base,mesh.m.n),req,locks,modalSource:{mode:c.mode,periodS:c.periodS,SaG:c.SaG},axis:a.axis,sign:a.sign,signedReducedLoad:receipt.signedReducedLoad,reducedModalLoad:receipt.signedReducedLoad.map(v=>a.sign*v)};
   assert.equal(signedIterativeSectionReceipt(inp).status,'SIGNED_MATERIAL_SECTION_RECEIPT');
   const reject=(name,x)=>{const res=signedIterativeSectionReceipt(x);assert.equal(res.status,'BLOCKED',name);assert.equal('records' in res,false);sectionNegatives.push({name,reason:res.reason})};
   reject('stale input',{...inp,req:{...req,inputHash:'stale'}});
   reject('opened design lock',{...inp,locks:{...locks,rcDesignAllowed:true}});
   reject('missing part',{...inp,parts:inp.parts.slice(1)});
   reject('missing contact',{...inp,final:{...final,states:final.states.slice(1)}});
   reject('wrong source sign',{...inp,sign:-a.sign});
   reject('wrong modal target',{...inp,signedReducedLoad:receipt.signedReducedLoad.map(v=>-v)});
   reject('unconverged',{...inp,final:{...final,residual:.01}});
   reject('bad shell station',{...inp,base:{...base,shells:base.shells.map((v,i)=>i===0?{...v,stations:[...v.stations.slice(0,2),{...v.stations[2],at:99}]}:v)}});
   reject('damaged frame result',{...inp,base:{...base,frames:base.frames.map((v,i)=>i===0?{...v,I:v.I.map((q,j)=>j===0?q+19:q)}:v)}});
  }

  for(const c of a.finalContact){const b=baseContacts.get(c.dof),ut=baseCase.displacements[c.dof-1]+a.incrementFull[c.dof-1];close(c.freeGapM,Math.max(0,ut));close(c.compressionKN,-b.k*Math.min(ut,0));assert.equal(c.active,ut<0);independentChecks+=3}
  for(const v of a.framePrestress){const f=partMap.get(v.id),b=baseFrame.get(v.id),disp=f.dofs.map(i=>a.incrementFull[i-1]),local=Array.from({length:4},(_,i)=>f.axes.map(row=>dot(row,disp.slice(3*i,3*i+3)))).flat();close(v.N0,b.I[0]-dot(f.Klocal[0],local));close(v.N1,b.J[0]+dot(f.Klocal[6],local));independentChecks+=2;}
  for(const v of a.shellPrestress){const f=partMap.get(v.id),b=baseShell.get(v.id),mat=memTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(0,2)),disp=f.dofs.map(i=>a.incrementFull[i-1]),uv=[];for(let i=0;i<3;i++)uv.push(dot(mat.axes.u,disp.slice(6*i,6*i+3)),dot(mat.axes.v,disp.slice(6*i,6*i+3)));const eps=mat.B.map(row=>dot(row,uv)),deltaN=mat.D.map(row=>dot(row,eps)*mat.thicknessM);v.N.forEach((x,i)=>close(x,b.stations[0].values[i]+deltaN[i]));independentChecks+=3;}
 }else {assert.equal(a.status,'BLOCKED');assert.ok(!('incrementFull' in a)&&!('framePrestress' in a)&&!('signedSectionReceipt' in a));}
}
// Independent per-owner enumeration: each extremum must resolve to the exact
// full signed station vector of this case, never an assembled envelope.
const review=diag.signedDemandReview,accepted=diag.cases.filter(c=>c.iterative?.signedSectionReceipt?.status==='SIGNED_MATERIAL_SECTION_RECEIPT');
assert.equal(review.acceptedCaseCount,accepted.length,JSON.stringify(review.cases.map(c=>({caseId:c.caseId,status:c.status,reason:c.reason}))));
assert.equal(review.status,accepted.length===4?'FOUR_TRACEABLE_MATERIAL_CASES':accepted.length?'PARTIAL_TRACEABLE_MATERIAL_CASES':'BLOCKED');
for(const k of ['designAllowed','rcDesignAllowed','combinationTransferAllowed','normativeCombinationVerified','fullNonlinearSectionVerified','capacityChecked','reinforcementCalculated','simultaneousEnvelope'])assert.equal(review[k],false);
let demandChecks=0;
for(const c of accepted){
 const q=c.iterative.signedSectionReceipt,row=review.cases.find(v=>v.caseId===q.caseId);assert.equal(row.status,'TRACEABLE_MATERIAL_DEMAND_ONLY');
 assert.deepEqual(row.gravityWeights,{G:1,Q:1});assert.equal(row.stationCount,q.stationCount);assert.equal(row.componentCount,q.componentCount);
 assert.deepEqual(row.geometricAuditSummary,q.geometricAuditSummary);
 assert.equal(row.members.length,new Set(q.records.filter(v=>v.kind==='frame').map(v=>v.element)).size);
 assert.equal(row.shellPartCount,q.records.filter(v=>v.kind==='shell').length);assert.equal(row.shellStationCount,q.records.filter(v=>v.kind==='shell').reduce((n,v)=>n+v.stations.length,0));
 for(const m of row.members){
  const parts=q.records.filter(v=>v.element===m.element),samples=parts.flatMap(p=>p.stations.map((st,index)=>({p,st,index})));
  assert.equal(m.partCount,parts.length);assert.equal(m.stationCount,samples.length);
  assert.equal(m.kind,'frame');assert.equal(m.sampling,'FRAME_ANALYTICAL_COMPONENT_EXTREMA');
  for(const [j,z] of m.components.entries()){
   assert.equal(z.key,parts[0].order[j]);assert.equal(z.unit,parts[0].units[j]);
   for(const [key,value] of [['min',Math.min(...samples.map(x=>x.st.material[j]))],['max',Math.max(...samples.map(x=>x.st.material[j]))]]){
    const ref=z[key],sample=samples.find(x=>x.p.id===ref.partId&&x.index===ref.stationIndex);
    assert.ok(sample);assert.equal(value,ref.value);assert.equal(sample.st.material[j],value);assert.deepEqual(ref.xyzM,sample.st.xyzM);demandChecks+=4;
   }
  }
 }
}
const req=miniCadDynamicProduct.request(input,opts),base={...baseCase,modelHash:req.modelHash,inputHash:req.inputHash},locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false,normVerified:false};
const expectedLoads=Object.fromEntries(accepted.map(c=>[c.axis,c.iterative.signedSectionReceipt.signedReducedLoad.map(x=>x*c.sign)]));
const rgArgs={cases:diag.cases,parts:mesh.els.map(f=>({f,op:miniCadDynamicProduct.modalElementOperator(f)})),base,contact:miniCadDynamicProduct.combinationContactPattern(base,mesh.m.n),req,locks,expectedLoads,classes:assembly.r.classes};
assert.equal(signedMaterialDemandRegister(rgArgs).acceptedCaseCount,accepted.length);
const demandNegatives=[];
if(accepted.length){
 const victim=accepted[0],mutate=f=>({...rgArgs,cases:rgArgs.cases.map(c=>c===victim?{...c,iterative:{...c.iterative,signedSectionReceipt:f(c.iterative.signedSectionReceipt)}}:c)});
 const reject=(name,arg,global=false)=>{const r=signedMaterialDemandRegister(arg);assert.equal(r.acceptedCaseCount,global?0:accepted.length-1,name);if(!global){const row=r.cases.find(v=>v.caseId===victim.iterative.signedSectionReceipt.caseId);assert.equal(row.status,'BLOCKED',name);assert.ok(!('members' in row),name)}demandNegatives.push(name)};
 reject('duplicate case',{...rgArgs,cases:[...rgArgs.cases.slice(0,3),rgArgs.cases[0]]},true);
 reject('unlocked RC',{...rgArgs,locks:{...locks,rcDesignAllowed:true}},true);
 reject('stale source',mutate(q=>({...q,inputHash:'wrong'})));
 reject('wrong sign',mutate(q=>({...q,source:{...q.source,sign:-q.source.sign}})));
 reject('wrong modal load',mutate(q=>({...q,signedReducedLoad:q.signedReducedLoad.map(x=>-x)})));
 reject('forged normative case',mutate(q=>({...q,combinedNormativeLoadCase:true})));
 reject('wrong contact',mutate(q=>({...q,finalContact:q.finalContact.map((v,i)=>i===0?{...v,active:!v.active}:v)})));
 reject('missing part',mutate(q=>({...q,records:q.records.slice(1)})));
 reject('axis reversed',mutate(q=>({...q,records:q.records.map((v,i)=>i===0?{...v,axes:v.axes.map((a,j)=>j===0?a.map(x=>-x):a)}:v)})));
 reject('nonclosing material',mutate(q=>({...q,records:q.records.map((v,i)=>i===0?{...v,stations:v.stations.map((s,j)=>j===0?{...s,material:s.material.map((x,k)=>k===0?x+100:x)}:s)}:v)})));
 reject('consistent but forged demand',mutate(q=>({...q,records:q.records.map((v,i)=>i===0?{...v,stations:v.stations.map((s,j)=>j===0?{...s,baseline:s.baseline.map((x,k)=>k===0?x+100:x),material:s.material.map((x,k)=>k===0?x+100:x)}:s)}:v)})));
 reject('moved station',mutate(q=>({...q,records:q.records.map((v,i)=>i===0?{...v,stations:v.stations.map((s,j)=>j===0?{...s,xyzM:s.xyzM.map(x=>x+1)}:s)}:v)})));
 reject('forged geometric action',mutate(q=>({...q,records:q.records.map((v,i)=>i===0?{...v,geometricGlobal:v.geometricGlobal.map((x,j)=>j===0?x+.1:x)}:v)})));
 reject('missing geometric audit',mutate(q=>({...q,records:q.records.map((v,i)=>i===0?{...v,geometricAudit:null}:v)})));
 reject('forged geometric work',mutate(q=>({...q,records:q.records.map((v,i)=>i===0?{...v,geometricAudit:{...v.geometricAudit,signedQuadraticWorkKNm:v.geometricAudit.signedQuadraticWorkKNm+1}}:v)})));
 reject('forged geometric approval',mutate(q=>({...q,records:q.records.map((v,i)=>i===0?{...v,geometricAudit:{...v.geometricAudit,physicalSecondOrderSectionVerified:true}}:v)})));
 reject('forged geometric summary',mutate(q=>({...q,geometricAuditSummary:{...q.geometricAuditSummary,partCount:0}})));
 reject('missing final prestress',{...rgArgs,cases:rgArgs.cases.map(c=>c===victim?{...c,iterative:{...c.iterative,framePrestress:c.iterative.framePrestress.slice(1)}}:c)});
}
assert.equal(diag.stability.designAllowed,false);
assert.equal(diag.stability.stabilityVerified,false);
assert.equal(miniCadDynamicProduct.matches(doc,miniCadDynamicProduct.request(input,{...opts,iterativeSecondOrder:false})),false);
const result={model:caseName,scale:spectrumScale,independentChecks,sectionChecks,sectionStations,sectionNegatives,geometricAnalyticChecks,geometricChecks,geometricAuditParts,geometricMaxResidual,demandChecks,demandNegatives,demandStatus:review.status,demandAccepted:review.acceptedCaseCount,status:diag.status,stability:diag.stability.status,bracket:diag.stability.bracket,cases:checked.map((a,i)=>({axis:a.axis,sign:a.sign,status:a.status,reason:a.reason,acceptedScale:a.acceptedScale,signedSectionStatus:a.signedSectionReceipt?.status,signedSectionStations:a.signedSectionReceipt?.stationCount,signedSectionClosure:a.signedSectionReceipt?.maxMaterialClosure,history:a.history,attempts:a.attempts,finalChanges:a.finalContactChanges?.length,maxContactChanges:a.maxContactChanges,maxM:a.maxM,frozenRatio:diag.cases[i].secondMaxM&&a.maxM?a.maxM/diag.cases[i].secondMaxM:null,evaluations:a.evaluations,factorizations:a.factorizations}))};
if(spectrumScale<=.01)assert.ok(checked.every(a=>a.status==='CONVERGED_REFERENCE_GEOMETRY_SECANT_INCREMENT'),JSON.stringify(result));
if((spectrumScale===3&&caseName==='W2-offset')||(spectrumScale===2.4&&caseName==='R1'))assert.ok(checked.some(a=>a.status==='CONVERGED_REFERENCE_GEOMETRY_SECANT_INCREMENT'&&a.finalContactChanges.length>0),JSON.stringify(result));
if(spectrumScale===3&&caseName==='R1')assert.ok(checked.some(a=>a.status==='BLOCKED'&&a.acceptedScale<1),JSON.stringify(result));
return result;
`;
const name=process.argv[2]??'R1',scale=Number(process.argv[3]??.01);
const out=new Function('self','postMessage','caseName','assert','spectrumScale',worker+'\n'+modules.map(read).join('\n')+'\n'+main)({},()=>{},name,assert,scale);
console.log(JSON.stringify(out,null,2));
