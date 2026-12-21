// Independent weak-form geometric action audit. A nodal action is NOT a
// physical second-order section force; no stiffness/tangent or design approval.
const iterativeGeometricNodalAudit=({f,prestress,displacement,referenceAction})=>{
 const finite=Number.isFinite,need=(v,m)=>{if(!v)throw Error(m)},dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((x,i)=>x-b[i]),scale=(a,k)=>a.map(v=>v*k),vec=(x,n)=>Array.isArray(x)&&x.length===n&&x.every(finite);
 const frame=f.kind==='frame',n=frame?12:18;
 need((frame||f.kind==='shell')&&vec(displacement,n)&&vec(referenceAction,n),'Geometrik düğüm eylemi: kapsam');
 let action,energy=0,method,localFrameEndActions=null;
 if(frame){
  method='FRAME_ANALYTIC_POLYNOMIAL_INTEGRAL';
  const L=f.lengthM,R=f.axes,{N0,N1}=prestress;
  need(finite(L)&&L>0&&[N0,N1,f.phiY,f.phiZ].every(finite)&&f.phiY>=0&&f.phiZ>=0&&Array.isArray(R)&&R.length===3&&R.every(v=>vec(v,3))&&R.every((v,i)=>R.every((w,j)=>Math.abs(dot(v,w)-(i===j?1:0))<1e-8))&&dot(cross(R[0],R[1]),R[2])>1-1e-8,'Geometrik çubuk: eksen veya öngerilme');
  const local=Array.from({length:4},(_,i)=>R.map(r=>dot(r,displacement.slice(3*i,3*i+3)))).flat(),q=Array(12).fill(0);
  // Exact monomial moments integral_0^1 N(s)*s^k ds, N linearly
  // varying. Independent direct signed integral, no Gauss rule or Kg.
  const moment=k=>N0/((k+1)*(k+2))+N1/(k+2);
  const work=(a,b)=>a.reduce((v,x,i)=>v+b.reduce((s,y,j)=>s+x*y*moment(i+j),0),0)*L;
  for(const [ids,p,t] of [[[1,5,7,11],f.phiY,1],[[2,4,8,10],f.phiZ,-1]]){
   const B=[[-p/L,-6/L,6/L],[t*(1+p/2),t*(-4-p),t*3],[p/L,6/L,-6/L],[-t*p/2,t*(-2+p),t*3]].map(c=>scale(c,1/(1+p)));
   const slope=[0,1,2].map(k=>B.reduce((s,b,i)=>s+b[k]*local[ids[i]],0));
   ids.forEach((id,i)=>{q[id]=work(B[i],slope)});
   energy+=work(slope,slope);
  }
  action=Array.from({length:12},(_,i)=>R.reduce((s,r,j)=>s+r[i%3]*q[3*Math.floor(i/3)+j],0));
  localFrameEndActions={I:q.slice(0,6),J:q.slice(6,12)};
 }else{
  method='SHELL_TRIANGLE_METRIC_GRADIENT';
  // f.xyz is cm; compute shape gradients as 3-D dual edge vectors
  // instead of calling memTri or recovering its coordinate B matrix.
  const xyz=f.xyz,{N}=prestress;
  need(Array.isArray(xyz)&&xyz.length===3&&xyz.every(v=>vec(v,3))&&vec(N,3),'Geometrik kabuk: üçgen veya öngerilme');
  const a=scale(sub(xyz[1],xyz[0]),.01),b=scale(sub(xyz[2],xyz[0]),.01),l=Math.hypot(...a),h=cross(a,b),area2=Math.hypot(...h),maxEdge=Math.max(l,Math.hypot(...b),Math.hypot(...sub(a,b)));
  need(l>0&&finite(area2)&&area2>0&&area2/maxEdge**2>1e-12,'Geometrik kabuk: dejenere üçgen');
  const normal=scale(h,1/area2),u=scale(a,1/l),v=cross(normal,u),g1=scale(cross(b,normal),1/area2),g2=scale(cross(normal,a),1/area2),g0=scale(g1.map((x,i)=>x+g2[i]),-1),gr=[g0,g1,g2].map(g=>[dot(g,u),dot(g,v)]),area=area2/2;
  action=Array(18).fill(0);
  for(let c=0;c<3;c++){
   // Each global translational field has the same metric gradient;
   // rotational DOFs of this weak-form shell term contribute zero.
   const [gx,gy]=[0,1].map(k=>gr.reduce((s,g,i)=>s+g[k]*displacement[i*6+c],0)),tx=N[0]*gx+N[2]*gy,ty=N[2]*gx+N[1]*gy;
   for(let i=0;i<3;i++)action[i*6+c]=area*(gr[i][0]*tx+gr[i][1]*ty);
   energy+=area*(gx*tx+gy*ty);
  }
 }
 need(vec(action,n)&&finite(energy),'Geometrik düğüm eylemi: sonlu integral');
 const ratio=(a,b)=>Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b)),actionResidual=Math.max(...action.map((v,i)=>ratio(v,referenceAction[i]))),energyResidual=ratio(energy,dot(displacement,referenceAction)),translationResidual=Math.max(...[0,1,2].map(c=>{const w=Array.from({length:n/6},(_,i)=>action[i*6+c]);return Math.abs(w.reduce((s,x)=>s+x,0))/Math.max(1,w.reduce((s,x)=>s+Math.abs(x),0))})),maxRelativeResidual=Math.max(actionResidual,energyResidual,translationResidual);
 need(finite(maxRelativeResidual)&&maxRelativeResidual<=1e-7,'Bağımsız geometrik düğüm eylemi uyuşmuyor: '+maxRelativeResidual);
 return {status:'VERIFIED_WEAK_FORM_GEOMETRIC_NODAL_ACTIONS',method,actionResidual,energyResidual,translationResidual,maxRelativeResidual,signedQuadraticWorkKNm:energy,globalNodalActions:action,localFrameEndActions,physicalSecondOrderSectionVerified:false,designAllowed:false};
};
const iterativeGeometricAuditSummary=records=>({
 partCount:records.length,frameCount:records.filter(r=>r.kind==='frame').length,shellCount:records.filter(r=>r.kind==='shell').length,
 maxRelativeResidual:Math.max(0,...records.map(r=>r.geometricAudit.maxRelativeResidual)),maxActionResidual:Math.max(0,...records.map(r=>r.geometricAudit.actionResidual)),maxEnergyResidual:Math.max(0,...records.map(r=>r.geometricAudit.energyResidual)),maxTranslationResidual:Math.max(0,...records.map(r=>r.geometricAudit.translationResidual)),physicalSecondOrderSectionVerified:false,designAllowed:false
});

// Signed material-section receipt for ONE converged reference-geometry
// increment. Never mix CQC maxima or label the material chord result as
// complete geometric/nonlinear section forces.
const signedIterativeSectionReceipt=({base,parts,final,r,p,contact,req,locks,modalSource,axis,sign,signedReducedLoad,reducedModalLoad})=>{
 const need=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite;
 const close=(a,b)=>finite(a)&&finite(b)&&Math.abs(a-b)<=1e-7*Math.max(1,Math.abs(a),Math.abs(b));
 const vector=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(finite);
 const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>close(v,b[i]));
 const apply=(A,x)=>A.map(row=>row.reduce((t,v,i)=>t+v*x[i],0));
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]);
 const identity={...locks,...req,designAllowed:false,rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false,normativeCombinationVerified:false,fullNonlinearSectionVerified:false,geometricSectionForcesAvailable:false,materialOnly:true};
 const source={kind:'SIGNED_SINGLE_RETAINED_ELASTIC_MODE_INCREMENT_ON_GQ',axis:['X','Y'][axis],sign,mode:modalSource?.mode,periodS:modalSource?.periodS,SaG:modalSource?.SaG,gravityWeights:{G:1,Q:1},reducedLoadConvention:'SIGNED_MODAL_INERTIA_IN_CURRENT_REDUCED_DOF_BASIS'};
 const fail=reason=>({...identity,source,status:'BLOCKED',reason});
 try{
  const N=p.m.n,n=final.q.length;
  need(Object.values(locks).every(v=>v===false)&&['modelHash','inputHash','optionHash'].every(k=>typeof req[k]==='string'&&req[k].length>0)&&base.modelHash===req.modelHash&&base.inputHash===req.inputHash&&['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed','normativeCombinationVerified'].every(k=>base[k]===false)&&base.scope==='LIVE_REFERENCE_GRAVITY_DIAGNOSTIC'&&base.weights.G===1&&base.weights.Q===1&&finite(base.equilibriumError)&&base.equilibriumError<1e-7,'Güncel G+Q kaynak kimliği');
  need([0,1].includes(axis)&&[-1,1].includes(sign)&&Number.isSafeInteger(source.mode)&&source.mode>0&&finite(source.periodS)&&source.periodS>0&&finite(source.SaG)&&source.SaG>0&&vector(reducedModalLoad,n)&&vector(signedReducedLoad,n)&&signedReducedLoad.every((v,i)=>v===sign*reducedModalLoad[i])&&signedReducedLoad.some(v=>v!==0)&&vector(final.target,n)&&final.target.every((v,i)=>v===signedReducedLoad[i]),'Tek işaretli modal kaynak');
  need(vector(base.displacements,N)&&vector(final.u,N)&&vector(final.totalU,N)&&same(add(base.displacements,final.u),final.totalU)&&finite(final.residual)&&final.residual<=5e-8&&parts.length===p.els.length&&parts.length<=1200,'Yakınsayan fiziksel hareket/ağ');
  const rows=new Map([...base.frames,...base.shells].map(v=>[v.id,v])),fr=new Map(final.st.frames.map(v=>[v.id,v])),sh=new Map(final.st.shells.map(v=>[v.id,v])),seen=new Set();
  const contacts=new Map(final.states.map(c=>[c.dof,c]));
  need(rows.size===parts.length&&base.frames.length+base.shells.length===parts.length&&fr.size+sh.size===parts.length&&contacts.size===final.states.length&&contacts.size===contact.pattern.length,'Tam parça/temas kapsamı');
  for(const [id,k,state] of contact.pattern){const c=contacts.get(id),u=final.totalU[id-1];need(c&&c.active===(u<0)&&c.was===(state==='COMPRESSION')&&close(c.freeGapM,Math.max(0,u))&&close(c.compressionKN,-k*Math.min(0,u)),'Duruma özgü temas uyuşmazlığı')}
  let maxMaterialClosure=0,maxEndClosure=0,stationCount=0,componentCount=0;
  const scalarError=(a,b)=>Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));
  const audit=(a,b)=>{need(same(a,b),'Malzeme kesit yeniden hesabı uyuşmuyor');a.forEach((v,i)=>maxMaterialClosure=Math.max(maxMaterialClosure,scalarError(v,b[i])))};
  const records=parts.map(({f,op},idx)=>{
   const row=rows.get(f.id),frame=f.kind==='frame',cnt=frame?6:8,cls=r.classes[f.element],dofs=f.dofs;
   need(f===p.els[idx]&&row?.element===f.element&&!seen.has(f.id)&&dofs.length===(frame?12:18)&&new Set(dofs).size===dofs.length&&dofs.every(id=>Number.isSafeInteger(id)&&id>=1&&id<=N)&&op.order.length===cnt&&op.units.length===cnt&&op.axes.length===3&&op.axes.every(v=>vector(v,3))&&op.stations.length===(frame?2:3),'Fiziksel parça/eksen/DOF kimliği');seen.add(f.id);
   need((frame&&['column','beam'].includes(cls))||(!frame&&f.kind==='shell'&&['wall','slab','raft'].includes(cls)),'Malzeme kesit sınıfı');
   const db=dofs.map(i=>base.displacements[i-1]),du=dofs.map(i=>final.u[i-1]),dt=dofs.map(i=>final.totalU[i-1]);
   const bv=frame?[row.I,row.J]:row.stations.map(v=>v.values),bb=op.evaluate(db).values,inc=op.evaluate(du).values,tt=op.evaluate(dt).values;
   need([bv,bb,inc,tt].every(v=>v.length===op.stations.length&&v.every(x=>vector(x,cnt))),'İşaretli kesit vektör kapsamı');
   if(!frame)need(row.stations.every((v,i)=>v.at===op.stations[i].at),'Gauss istasyon kimliği');
   const total=bv.map((v,i)=>add(v,inc[i]));
   total.forEach((v,i)=>{const offset=sub(bv[i],bb[i]);if(!frame)audit(offset,Array(cnt).fill(0));audit(v,add(tt[i],offset))});
   const st=frame?fr.get(f.id):sh.get(f.id);
   need(st,'Son öngerilme kimliği');
   if(frame)audit([total[0][0],total[1][0]],[st.N0,st.N1]);
   else total.forEach(v=>audit(v.slice(0,3),st.N));
   const H=frame?pdelta63qGeo(st,st.N0,st.N1):shell63rGeo(st.xyz,st.N),geometricGlobal=apply(H,du);
   need(vector(geometricGlobal,dofs.length),'Ayrı geometrik global düğüm kuvveti');
   const geometricAudit=iterativeGeometricNodalAudit({f,prestress:frame?{N0:total[0][0],N1:total[1][0]}:{N:total[0].slice(0,3)},displacement:du,referenceAction:geometricGlobal});
   let stations;
   if(frame){
    const L=f.lengthM,q=row.sectionLoad.qLocalKNm;
    need(row.sectionLoad.lengthM===L&&row.sectionLoad.endError<1e-7&&vector(q,3),'Özgün çizgi yükü');
    const db=liveGravity69j.sectionDiagram(bv[0],bv[1],L,q,true),di=liveGravity69j.sectionDiagram(inc[0],inc[1],L,[0,0,0],true),dt=liveGravity69j.sectionDiagram(total[0],total[1],L,q,true);
    maxEndClosure=Math.max(maxEndClosure,db.endError,di.endError,dt.endError);
    const at=(d,t)=>d.polynomials.map(poly=>poly.reduceRight((sum,v)=>sum*t+v,0));
    // Same physical stations in all three vectors; include each total
    // component's exact internal extremum (not a synthetic envelope).
    const ts=[...new Set([0,.25,.5,.75,1,...Object.values(dt.extrema).flatMap(v=>[v.min.s,v.max.s])])].sort((a,b)=>a-b);
    stations=ts.map(t=>{const baseline=at(db,t),increment=at(di,t),material=at(dt,t);audit(material,add(baseline,increment));return {at:t===0?'I':t===1?'J':t,s:t,xM:t*L,xyzM:f.from.map((v,i)=>v+t*(f.to[i]-v)),baseline,increment,material}});
   }else stations=op.stations.map((v,i)=>({...v,baseline:bv[i],increment:inc[i],material:total[i]}));
   need(stations.every(v=>vector(v.xyzM,3)&&[v.baseline,v.increment,v.material].every(q=>vector(q,cnt))),'Kesit istasyon koordinatı/vektörü');
   stationCount+=stations.length;componentCount+=stations.length*cnt;
   return {id:f.id,parent:f.parent??f.id,element:f.element,cls,kind:f.kind,dofs,axes:op.axes,order:op.order,units:op.units,stations,geometricGlobal,geometricAudit,geometricGlobalConvention:'GLOBAL_NODAL_DOF_FORCE_NOT_SECTION_RESULTANT'};
  });
  need(seen.size===parts.length&&componentCount<=120000,'Kesit çıktı bütçesi');
  return {...identity,source,status:'SIGNED_MATERIAL_SECTION_RECEIPT',caseId:source.axis+(sign>0?'+':'-')+':M'+source.mode,simultaneousMaterialVector:true,combinedNormativeLoadCase:false,signedReducedLoad,baseContactHash:contact.hash,finalContact:final.states.map(c=>({dof:c.dof,active:c.active,compressionKN:c.compressionKN,freeGapM:c.freeGapM})),partCount:records.length,stationCount,componentCount,maxMaterialClosure,maxEndClosure,geometricAuditSummary:iterativeGeometricAuditSummary(records),records,scope:'Tek yakınsayan işaretli G+Q + modal atalet artımı; referans kiriş ekseninde malzeme kesitleri ve kabuk Gauss bileşkeleri. Geometrik düğüm kuvvetleri ayrı; tam ikinci mertebe fiziksel kesitleri, CQC birleşimi, yerel stabilite ve betonarme tasarımı değildir.'};
 }catch(err){return fail(err.message)}
};

// Read-only demand review for the actual signed, converged material cases.
// An extremum is a pointer to ONE physical part/station and its complete vector,
// never a vector formed from component extrema. No RC capacity or design transfer.
const signedMaterialDemandRegister=({cases,parts,base,contact,req,locks,expectedLoads,classes})=>{
 const finite=Number.isFinite,need=(v,m)=>{if(!v)throw Error(m)},equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
  close=(a,b)=>finite(a)&&finite(b)&&Math.abs(a-b)<=1e-7*Math.max(1,Math.abs(a),Math.abs(b)),vec=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(finite),
  identity={...locks,...req,designAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,normativeCombinationVerified:false,fullNonlinearSectionVerified:false,capacityChecked:false,reinforcementCalculated:false,simultaneousEnvelope:false};
 const scope='Tek gerçek işaretli G+Q + tutulan modal atalet artımı başına malzeme istemleri. Çubuk elemanı analitik iç ekstremumları; kabuk Gauss kayıtları eksenleri birleştirilmeden ayrı tutulur; farklı durum/bileşen uçları vektör olarak birleştirilmez. Normatif birleşim, fiziksel tam ikinci mertebe kesiti ve betonarme kapasitesi yok.';
 const pending=['VERIFIED_NORMATIVE_LOAD_COMBINATION','FULL_PHYSICAL_SECOND_ORDER_SECTION','LOCAL_AND_GLOBAL_STABILITY','VERTICAL_MODE_AND_FORCE_COVERAGE','INDEPENDENT_ENGINEERING_ACCEPTANCE'];
 const fail=reason=>({...identity,scope,pending,status:'BLOCKED',reason,cases:[],acceptedCaseCount:0});
 try{
  need(Object.values(locks).every(v=>v===false)&&['modelHash','inputHash','optionHash'].every(k=>typeof req[k]==='string'&&req[k]&&(!['modelHash','inputHash'].includes(k)||base[k]===req[k]))&&contact.hash,'Güncel köken ve kapalı tasarım kilitleri gerekli');
  const partById=new Map(parts.map(({f,op})=>[f.id,{f,op}])),baseById=new Map([...base.frames,...base.shells].map(v=>[v.id,v])),keys=['X:-1','X:1','Y:-1','Y:1'];
  need(baseById.size===parts.length&&partById.size===parts.length&&parts.length>0&&parts.length<=1200&&cases.length===4&&equal(cases.map(c=>c.axis+':'+c.sign).sort(),keys.slice().sort()),'Dört benzersiz işaretli yük durumu / fiziksel parça gerekli');
  const rows=cases.map(c=>{
   const a=c.iterative,q=a?.signedSectionReceipt,caseKey=c.axis+':'+c.sign,caseId=c.axis+(c.sign>0?'+':'-')+':M'+c.mode;
   const blocked=reason=>({caseKey,caseId,axis:c.axis,sign:c.sign,mode:c.mode,status:'BLOCKED',reason});
   if(a?.status!=='CONVERGED_REFERENCE_GEOMETRY_SECANT_INCREMENT'||q?.status!=='SIGNED_MATERIAL_SECTION_RECEIPT')return blocked(q?.reason??a?.reason??'Tam işaretli kesit kaydı yok');
   try{
    const load=expectedLoads[c.axis];
    need(['modelHash','inputHash','optionHash'].every(k=>a[k]===req[k]&&q[k]===req[k])&&q.caseId===caseId&&q.source?.kind==='SIGNED_SINGLE_RETAINED_ELASTIC_MODE_INCREMENT_ON_GQ'&&q.source.axis===c.axis&&q.source.sign===c.sign&&q.source.mode===c.mode&&q.source.periodS===c.periodS&&q.source.SaG===c.SaG&&q.source.gravityWeights?.G===1&&q.source.gravityWeights?.Q===1&&a.axis===['X','Y'].indexOf(c.axis)&&a.sign===c.sign,'Duruma özgü modal/G+Q kökeni');
    need(a.acceptedScale===1&&a.incrementalEquilibriumVerified===true&&a.history?.at(-1)?.loadFactor===1&&a.history.at(-1).residual<=5e-8&&a.history.at(-1).localResidual<=5e-7&&q.simultaneousMaterialVector===true&&q.materialOnly===true&&['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed','normVerified','normativeCombinationVerified','fullNonlinearSectionVerified','geometricSectionForcesAvailable','combinedNormativeLoadCase'].every(k=>q[k]===false),'Yakınsama veya tasarım kapsamı');
    need(Array.isArray(load)&&load.length>0&&vec(q.signedReducedLoad,load.length)&&load.every((v,i)=>finite(v)&&q.signedReducedLoad[i]===c.sign*v)&&q.baseContactHash===contact.hash&&vec(a.incrementFull,base.displacements.length),'İşaretli yük/temas kökeni');
    const finalById=new Map(q.finalContact.map(v=>[v.dof,v])),actualById=new Map(a.finalContact.map(v=>[v.dof,v]));
    need(q.finalContact.length===contact.pattern.length&&a.finalContact.length===contact.pattern.length&&finalById.size===contact.pattern.length&&actualById.size===contact.pattern.length,'Temas envanteri');
    for(const [id,k] of contact.pattern){const f=finalById.get(id),actual=actualById.get(id),u=base.displacements[id-1]+a.incrementFull[id-1];need(f&&actual&&finite(u)&&f.active===(u<0)&&f.active===actual.active&&close(f.compressionKN,-k*Math.min(0,u))&&close(f.freeGapM,Math.max(0,u))&&close(f.compressionKN,actual.compressionKN)&&close(f.freeGapM,actual.freeGapM),'Duruma ait nihai temas');}
    need(q.partCount===parts.length&&q.records.length===parts.length&&new Set(q.records.map(v=>v.id)).size===parts.length,'Eksiksiz kesit kaydı');
    const framePrestressById=new Map(a.framePrestress?.map(v=>[v.id,v])),shellPrestressById=new Map(a.shellPrestress?.map(v=>[v.id,v])),frameCount=parts.filter(v=>v.f.kind==='frame').length;
    need(a.framePrestress?.length===frameCount&&a.shellPrestress?.length===parts.length-frameCount&&framePrestressById.size===frameCount&&shellPrestressById.size===parts.length-frameCount,'Nihai geometrik öngerilme envanteri');
    let stationCount=0,componentCount=0,shellPartCount=0,shellStationCount=0;const members=new Map(),geometricRecords=[];
    for(const v of q.records){
     const item=partById.get(v.id),f=item?.f,op=item?.op,b=baseById.get(v.id);
     need(f&&b?.element===f.element&&v.cls===classes[f.element]&&v.element===f.element&&v.parent===(f.parent??f.id)&&v.kind===f.kind&&equal(v.dofs,f.dofs)&&equal(v.axes,op.axes)&&equal(v.order,op.order)&&equal(v.units,op.units),'Parça/eksen/birim kökeni');
     const frame=f.kind==='frame',n=frame?6:8;need((frame&&['beam','column'].includes(v.cls))||(!frame&&['wall','slab','raft'].includes(v.cls)),'Fiziksel kesit sınıfı');
     need(v.order.length===n&&v.stations.length>0&&v.stations.length<64&&(!frame?v.stations.length===3:v.stations[0].s===0&&v.stations.at(-1).s===1),'Kesit istasyonu kapsamı');
     // Recompute the sampled material vectors from the accepted displacement
     // and the original gravity state, so a self-consistent fabricated sum
     // or omission of a frame's critical internal station is not admitted.
     const increment=op.evaluate(f.dofs.map(id=>a.incrementFull[id-1])).values;
     let expected;
     if(frame){
      const add=(x,y)=>x.map((z,j)=>z+y[j]),L=f.lengthM,load=b.sectionLoad.qLocalKNm,at=(d,t)=>d.polynomials.map(poly=>poly.reduceRight((sum,z)=>sum*t+z,0));
      const bg=liveGravity69j.sectionDiagram(b.I,b.J,L,load,true),ig=liveGravity69j.sectionDiagram(increment[0],increment[1],L,[0,0,0],true),tg=liveGravity69j.sectionDiagram(add(b.I,increment[0]),add(b.J,increment[1]),L,load,true);
      const ts=[...new Set([0,.25,.5,.75,1,...Object.values(tg.extrema).flatMap(z=>[z.min.s,z.max.s])])].sort((x,y)=>x-y);
      need(ts.length===v.stations.length&&ts.every((t,i)=>t===v.stations[i].s),'Çubuk iç ekstremum kapsamı');
      expected=ts.map(t=>[at(bg,t),at(ig,t),at(tg,t)]);
     }else expected=b.stations.map((st,i)=>[st.values,increment[i],st.values.map((x,j)=>x+increment[i][j])]);
     need(expected.length===v.stations.length,'Kaynak istasyon kapsamı');
     // Geometric actions independently reconstructed from source displacement,
     // current physical geometry and material prestress, not archived values.
     const du=f.dofs.map(id=>a.incrementFull[id-1]),prestress=frame?{N0:expected[0][2][0],N1:expected.at(-1)[2][0]}:{N:expected[0][2].slice(0,3)};
     const finalPrestress=frame?framePrestressById.get(f.id):shellPrestressById.get(f.id);
     need(finalPrestress&&(frame?close(finalPrestress.N0,prestress.N0)&&close(finalPrestress.N1,prestress.N1):vec(finalPrestress.N,3)&&prestress.N.every((z,i)=>close(z,finalPrestress.N[i]))),'Nihai geometrik öngerilme kaynağı');
     need(v.geometricGlobalConvention==='GLOBAL_NODAL_DOF_FORCE_NOT_SECTION_RESULTANT'&&vec(v.geometricGlobal,du.length),'Geometrik düğüm kaynağı');
     const audit=iterativeGeometricNodalAudit({f,prestress:frame?{N0:b.I[0]+increment[0][0],N1:b.J[0]+increment[1][0]}:{N:prestress.N},displacement:du,referenceAction:v.geometricGlobal});
     need(equal(v.geometricAudit,audit),'Yeniden hesaplanan geometrik düğüm denetimi');
     geometricRecords.push({kind:v.kind,geometricAudit:audit});
     let member=frame?members.get(v.element):null;
     if(!frame)shellPartCount++;
     if(frame&&!member){member={element:v.element,cls:v.cls,kind:v.kind,axes:v.axes,partCount:0,stationCount:0,sampling:'FRAME_ANALYTICAL_COMPONENT_EXTREMA',components:v.order.map((key,j)=>({key,unit:v.units[j],min:null,max:null}))};members.set(v.element,member)}
     if(frame){need(member.cls===v.cls&&member.kind===v.kind&&member.axes.every((a,i)=>a.every((x,j)=>close(x,v.axes[i][j])))&&equal(member.components.map(z=>z.key),v.order)&&equal(member.components.map(z=>z.unit),v.units),'Çubuk parçalarının ortak yerel eksen ve birim kapsamı');member.partCount++;}
     for(const [i,s] of v.stations.entries()){
      need(vec(s.xyzM,3)&&[s.baseline,s.increment,s.material].every(x=>vec(x,n))&&s.material.every((x,j)=>close(x,s.baseline[j]+s.increment[j])),'Malzeme vektör kapanışı');
      need([s.baseline,s.increment,s.material].every((x,k)=>x.every((z,j)=>close(z,expected[i][k][j]))),'Özgün duruma ait yeniden hesaplanan kesit vektörü');
      if(frame)need(finite(s.s)&&s.s>=0&&s.s<=1&&(!i||s.s>v.stations[i-1].s)&&close(s.xM,s.s*f.lengthM)&&s.xyzM.every((x,j)=>close(x,f.from[j]+s.s*(f.to[j]-f.from[j]))),'Çubuk istasyon konumu');
      else need(s.at===op.stations[i].at&&s.xyzM.every((x,j)=>close(x,op.stations[i].xyzM[j])),'Kabuk Gauss konumu');
      if(frame)for(const [j,x] of s.material.entries()){
       const z=member.components[j],ref={value:x,partId:v.id,stationIndex:i,at:s.at,xyzM:s.xyzM};
       if(!z.min||x<z.min.value)z.min=ref;if(!z.max||x>z.max.value)z.max=ref;
      }
      if(frame)member.stationCount++;else shellStationCount++;stationCount++;componentCount+=n;
     }
    }
    need(stationCount===q.stationCount&&componentCount===q.componentCount&&componentCount<=120000,'İstasyon ve bileşen sayımı');
    const geometricAuditSummary=iterativeGeometricAuditSummary(geometricRecords);need(equal(q.geometricAuditSummary,geometricAuditSummary),'Geometrik düğüm özet kapsamı');
    return {caseKey,caseId,axis:c.axis,sign:c.sign,mode:c.mode,periodS:c.periodS,SaG:c.SaG,status:'TRACEABLE_MATERIAL_DEMAND_ONLY',gravityWeights:{G:1,Q:1},baseContactHash:contact.hash,activeFinalContacts:q.finalContact.filter(v=>v.active).length,partCount:parts.length,stationCount,componentCount,shellPartCount,shellStationCount,geometricAuditSummary,members:[...members.values()]};
   }catch(err){return blocked(err.message)}
  });
  const acceptedCaseCount=rows.filter(v=>v.status==='TRACEABLE_MATERIAL_DEMAND_ONLY').length;
  return {...identity,scope,pending,status:acceptedCaseCount===4?'FOUR_TRACEABLE_MATERIAL_CASES':acceptedCaseCount?'PARTIAL_TRACEABLE_MATERIAL_CASES':'BLOCKED',acceptedCaseCount,cases:rows};
 }catch(err){return fail(err.message)}
};

// Reference-geometry incremental secant equilibrium after the remeshed G+Q
// base. This is not an energy-consistent large-displacement tangent.
const iterativeGeometricIncrement=({d,r,p,base,contact,parts,frames,shells,K,S,F,axis,sign,locks,req,modalSource})=>{
 const identity={...locks,...req,designAllowed:false,stabilityVerified:false,normativeSecondOrderVerified:false,geometricNonlinearSolvePerformed:false,actionMagnificationApplied:false};
 const scope='G+Q doğrusal tabanı üzerine adımlı, sabit referans geometrili Kmat·q + Kg(N0+ΔN(q))·q + ΔRtemas(q) = f; güncellenen elastik öngerilme ve tek yönlü düşey yay. Tutarlı büyük yer değiştirme teğeti, tam deprem birleşimi veya tasarım değildir.';
 const need=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,norm=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)),rel=(a,b)=>norm(a.map((v,i)=>v-b[i]))/Math.max(1e-12,norm(a),norm(b)),mv=(A,x)=>A.map(r=>r.reduce((s,v,i)=>s+v*x[i],0));
 const n=d.reducedDofs,N=d.fullDofs,history=[],attempts=[];
 const budget={work:0,limit:240000000,stored:0,factors:0,peak:0};
 let evaluations=0,acceptedScale=0,maxContactChanges=0;
 const failure=reason=>({...identity,scope,status:'BLOCKED',axis,sign,reason,acceptedScale,history,attempts,evaluations,factorizations:budget.factors});
 try{
  need(Object.values(locks).every(v=>v===false)&&[0,1].includes(axis)&&[-1,1].includes(sign)&&n<=4200&&N<=18000&&parts.length<=1200&&F.length===n&&F.every(finite)&&norm(F)>1e-12,'İteratif ağ/yük kaynak sınırı');
  need(K.length===n&&S.length===n&&S.every(v=>finite(v)&&v>0)&&contact.pattern.length>0,'Taban teğeti/temas kapsamı');
  const lift=q=>d.T.map(row=>row.reduce((s,[j,c])=>s+c*q[j],0)),reduce=x=>{const y=Array(n).fill(0);d.T.forEach((row,i)=>row.forEach(([j,c])=>y[j]+=c*x[i]));return y};
  const copy=A=>A.map(r=>new Map(r)),add=(A,B)=>{B.forEach((r,i)=>{for(const [j,v] of r)A[i].set(j,(A[i].get(j)||0)+v)});return A};
  const spring=(A,id,v)=>{for(const [i,a] of d.T[id-1])for(const [j,b] of d.T[id-1])A[i].set(j,(A[i].get(j)||0)+v*a*b)};
  // Use the actual physical material assembly, rather than assuming contact
  // terms can be safely subtracted from a badly scaled tangent.
  const material=sparse63eRows(rigid68ur.project(N,d.T.map(row=>new Map(row)),p.m.upper).upper,n),initial=copy(material);
  for(const [id,k,state] of contact.pattern){need(finite(k)&&k>0,'Yay rijitliği');if(state==='COMPRESSION')spring(initial,id,k)}
  need(initial.every((row,i)=>new Set([...row.keys(),...K[i].keys()]).size<100000&&[...new Set([...row.keys(),...K[i].keys()])].every(j=>Math.abs((row.get(j)||0)-(K[i].get(j)||0))*S[i]*S[j]<1e-8)),'Bağımsız taban rijitlik montajı');
  const fr=new Map(frames.map(f=>[f.id,f])),sh=new Map(shells.map(f=>[f.id,f]));
  need(fr.size+sh.size===parts.length,'Öngerilme parça kimliği');
  const scaleF=F.map(v=>sign*v);
  function evaluate(q,loadFactor){
   need(++evaluations<=180&&q.length===n&&q.every(finite),'İteratif değerlendirme bütçesi/vektör');
   const u=lift(q),st={frames:[],shells:[]},states=[],offset=Array(N).fill(0),totalU=base.displacements.map((v,i)=>v+u[i]);
   for(const {f,op} of parts){
    const x=f.dofs.map(i=>u[i-1]),v=op.evaluate(x).values;
    if(f.kind==='frame'){const f0=fr.get(f.id);need(f0,'Çubuk öngerilme kimliği');st.frames.push({...f0,N0:f0.N0+v[0][0],N1:f0.N1+v[1][0]})}
    else {const f0=sh.get(f.id);need(f0,'Kabuk öngerilme kimliği');const N0=v[0].slice(0,3);need(v.every(w=>rel(w.slice(0,3),N0)<1e-8),'Membran artımı sabit değil');st.shells.push({...f0,N:f0.N.map((z,i)=>z+N0[i])})}
   }
   const G=sparse63eRows(shell63rCombined(d,st),n),A=add(copy(material),G);
   for(const [id,k,state] of contact.pattern){
    const ub=base.displacements[id-1],ut=totalU[id-1],active=ut<0,was=state==='COMPRESSION';
    const freeGapM=Math.max(0,ut),compressionKN=-k*Math.min(0,ut);
    need([ut,freeGapM,compressionKN].every(finite)&&freeGapM>=0&&compressionKN>=0,'Temas tamamlayıcılığı');
    if(active)spring(A,id,k);
    offset[id-1]=k*((active?ub:0)-Math.min(ub,0));
    states.push({dof:id,active,was,freeGapM,compressionKN,nearBoundary:Math.abs(ut)<=1e-8});
   }
   const off=reduce(offset),target=scaleF.map(v=>v*loadFactor),left=Array.from(sparse63eMV(A,q),(v,i)=>v+off[i]),rhs=target.map((v,i)=>v-off[i]),residual=rel(left,target);
   need(finite(residual)&&rhs.every(finite),'İteratif denge sonlu değil');
   return {q,u,totalU,st,A,states,off,rhs,target,residual};
  }
  function factor(A){
   const f=contact61rFactor(A.map((row,i)=>new Map([...row].map(([j,v])=>[j,v*S[i]*S[j]]))),0,budget);
   need(f,'Öngerilmeli/temas sekantı pozitif pivot denetiminden geçmedi');return f;
  }
  function localAudit(z){
   const f1=new Map(z.st.frames.map(f=>[f.id,f])),s1=new Map(z.st.shells.map(f=>[f.id,f])),global=Array(N).fill(0);
   for(const {f,op} of parts){
    const x=f.dofs.map(i=>z.u[i-1]),v=op.evaluate(x).global,b=f.kind==='frame'?f1.get(f.id):s1.get(f.id);
    const H=f.kind==='frame'?pdelta63qGeo(b,b.N0,b.N1):shell63rGeo(b.xyz,b.N),w=mv(H,x);
    f.dofs.forEach((id,i)=>global[id-1]+=v[i]+w[i]);
   }
   for(const h of r.horizontal){const k=h.kKNperM??h.k;need(finite(k)&&k>=0&&Number.isInteger(h.dof)&&h.dof>=1&&h.dof<=N,'Yatay yay');global[h.dof-1]+=k*z.u[h.dof-1]}
   for(const [id,k] of contact.pattern)global[id-1]+=k*(Math.min(z.totalU[id-1],0)-Math.min(base.displacements[id-1],0));
   return rel(reduce(global),z.target);
  }
  function step(q,loadFactor){
   let z=evaluate(q,loadFactor),its=0;
   for(;its<16&&z.residual>5e-8;its++){
    const f=factor(z.A),x=contact61rBack(f,z.rhs.map((v,i)=>v*S[i]));
    need(x,'İteratif sekant çözümü');
    const next=Array.from(x,(v,i)=>v*S[i]),delta=next.map((v,i)=>v-z.q[i]);
    let best=null;
    for(const a of [1,.5,.25,.125]){
     const trial=evaluate(z.q.map((v,i)=>v+a*delta[i]),loadFactor);
     if(trial.residual<z.residual*(1-1e-5)||trial.residual<=5e-8){best=trial;break}
    }
    need(best,'Artım kalanı azalmadı');z=best;
   }
   need(z.residual<=5e-8,'Artım yakınsamadı: '+z.residual);
   const check=factor(z.A),audit=localAudit(z);need(audit<=5e-7,'Bağımsız fiziksel kuvvet dengesi: '+audit);
   const changes=z.states.filter(v=>v.active!==v.was).length;
   return {z,record:{loadFactor,iterations:its,residual:z.residual,localResidual:audit,active:z.states.filter(v=>v.active).length,changed:changes,nearBoundary:z.states.filter(v=>v.nearBoundary).length,minScaledSecantPivot:check.min}};
  }
  let q=Array(n).fill(0),increment=.25,final;
  while(acceptedScale<1-1e-12){
   need(history.length<16&&attempts.length<24,'Yük artımı bütçesi');
   const target=Math.min(1,acceptedScale+increment);
   try{
    const result=step(q,target);q=result.z.q;final=result.z;acceptedScale=target;history.push(result.record);
    maxContactChanges=Math.max(maxContactChanges,result.record.changed);increment=Math.min(.25,increment*2);attempts.push({target,status:'ACCEPTED'});
   }catch(err){
    attempts.push({target,status:'RETRY_REJECTED',reason:err.message});increment/=2;
    need(increment>=.03125&&budget.work<budget.limit&&evaluations<180,'Yük artımı yakınsamadı: '+err.message);
   }
  }
  need(final&&acceptedScale===1&&history.at(-1).localResidual<=5e-7,'Tam yük artımı tamamlanmadı');
  const maxM=final.u.reduce((v,x,i)=>d.translationAxes[i]===axis?Math.max(v,Math.abs(x)):v,0);
  need(finite(maxM)&&maxM>0,'Son artım ötelemesi');
  const signedSectionReceipt=signedIterativeSectionReceipt({base,parts,final,r,p,contact,req,locks,modalSource,axis,sign,signedReducedLoad:scaleF,reducedModalLoad:F});
  return {...identity,scope,signedSectionReceipt,status:'CONVERGED_REFERENCE_GEOMETRY_SECANT_INCREMENT',axis,sign,acceptedScale,history,attempts,evaluations,factorizations:budget.factors,maxM,maxContactChanges,finalContactChanges:final.states.filter(v=>v.active!==v.was).map(v=>v.dof),nearContactBoundaryCount:final.states.filter(v=>v.nearBoundary).length,finalContact:final.states,incrementFull:final.u,framePrestress:final.st.frames.map(f=>({id:f.id,N0:f.N0,N1:f.N1})),shellPrestress:final.st.shells.map(f=>({id:f.id,N:f.N})),incrementalEquilibriumVerified:true,largeDisplacementTangentVerified:false,contactComplementarityVerified:true};
 }catch(err){return failure(err.message)}
};
