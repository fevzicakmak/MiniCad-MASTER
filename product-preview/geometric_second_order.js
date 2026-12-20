// Active G+Q prestress, single signed elastic modal inertia increments.
// No nonlinear iteration, design combination, stability certification or lock release.
const geometricSecondOrderDiagnostic=({r,d,p,base,e,sp,g,req,locks,operator,contactPattern,iterate=false})=>{
 const need=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,
  norm=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)),rel=(a,b)=>norm(a.map((v,i)=>v-b[i]))/Math.max(1e-12,norm(a),norm(b)),
  mv=(A,x)=>A.map(r=>r.reduce((s,v,i)=>s+v*x[i],0));
 const identity={...locks,...req,designAllowed:false,stabilityVerified:false,normativeSecondOrderVerified:false,geometricNonlinearSolvePerformed:false,actionMagnificationApplied:false};
 const scope='Sabit G+Q öngerilmesi ve temas teğeti; X/Y baskın tutulan tek modun işaretli azaltılmamış elastik atalet artımı. Çubuk/kabuk başlangıç gerilmesi rijitliği; malzeme kesit artımları ve geometrik düğüm kuvvetleri ayrı. Tam modal birleşim, yük birleşimi, değişen öngerilme/temas iterasyonu veya tasarım değildir.';
 let stability={...identity,status:'NOT_REQUESTED'};
 const fail=reason=>({...identity,scope,status:'BLOCKED',reason,cases:[],stability});
 try{
  const N=d.fullDofs,n=d.reducedDofs;
  need(Object.values(locks).every(v=>v===false)&&base.realDesignAllowed===false&&base.modelHash===req.modelHash&&base.inputHash===req.inputHash&&base.weights?.G===1&&base.weights?.Q===1&&base.equilibriumError<1e-7,'Güncel dengeli G+Q tabanı gerekli');
  need(N===p.m.n&&d.T.length===N&&d.fullMassDiagonal.length===N&&d.fullMassDiagonal.every(v=>finite(v)&&v>=0)&&base.displacements.length===N&&base.displacements.every(finite)&&g>0&&finite(g)&&n>0&&n<=10000&&p.els.length<=6000,'Öngerilme ağ/kaynak sınırı');
  const contact=contactPattern(base,N);
  need(contact.active.length===d.activeContacts&&contact.pattern.every(([id,k,state])=>state==='COMPRESSION'?base.displacements[id-1]<-1e-8:base.displacements[id-1]>1e-8),'Temas teğeti tutarsız');
  const rows=new Map([...base.frames,...base.shells].map(v=>[v.id,v]));
  need(rows.size===p.els.length&&rows.size===base.frames.length+base.shells.length,'Öngerilme parça kapsamı');
  const frames=[],shells=[],parts=[],seen=new Set();
  for(const f of p.els){
   const b=rows.get(f.id),op=operator(f);
   need(b?.element===f.element&&!seen.has(f.id)&&f.dofs.every(i=>Number.isInteger(i)&&i>=1&&i<=N)&&new Set(f.dofs).size===f.dofs.length,'Öngerilme parça/DOF kimliği');seen.add(f.id);
   let q,H;
   if(f.kind==='frame'){
    need(b.I?.length===6&&b.J?.length===6&&b.I.every(finite)&&b.J.every(finite)&&b.sectionLoad?.endError<1e-6,'Çubuk G+Q kesit kaydı');
    const material=op.evaluate(f.dofs.map(i=>base.displacements[i-1])).values,qx=b.sectionLoad.qLocalKNm?.[0],delta=qx*f.lengthM/2;
    need(finite(qx)&&rel([b.I[0],b.J[0]],[material[0][0]+delta,material[1][0]-delta])<1e-7,'Çubuk eksenel öngerilme tutarsız');
    q={...f,N0:b.I[0],N1:b.J[0]};H=pdelta63qGeo(q,q.N0,q.N1);frames.push(q);
   }else{
    need(f.kind==='shell'&&b.stations?.length===3&&b.stations.every((s,i)=>s.at===i+1&&s.values.length===8&&s.values.every(finite)),'Kabuk G+Q kesit kaydı');
    const N0=b.stations[0].values.slice(0,3),ind=op.evaluate(f.dofs.map(i=>base.displacements[i-1])).values;
    need(b.stations.every((s,i)=>rel(s.values.slice(0,3),N0)<1e-8&&rel(s.values.slice(0,3),ind[i].slice(0,3))<1e-7),'Kabuk membran öngerilme tutarsız');
    q={...f,xyz:f.xyz.map(x=>x.map(v=>v/100)),N:N0};H=shell63rGeo(q.xyz,q.N);shells.push(q);
   }
   need(H.length===f.dofs.length&&H.every((r,i)=>r.length===H.length&&r.every((v,j)=>finite(v)&&Math.abs(v-H[j][i])<=1e-10*Math.max(1,Math.abs(v)))),'Geometrik rijitlik simetrisi');
   parts.push({f,op,H});
  }
  const geo=shell63rCombined(d,{frames,shells}),K=sparse63eRows(d.K,n),G=sparse63eRows(geo,n),S=Array.from(K,(r,i)=>1/Math.sqrt(r.get(i)));
  need(S.every(v=>finite(v)&&v>0),'Elastik rijitlik köşegeni');
  const A=K.map((r,i)=>{const z=new Map(r);for(const [j,v] of G[i])z.set(j,(z.get(j)||0)+v);return z});
  if(iterate)stability=geometricStabilityDiagnostic({K,G,locks});
  const budget={work:0,limit:240000000,stored:0,factors:0,peak:0};
  const factor=B=>contact61rFactor(B.map((r,i)=>new Map([...r].map(([j,v])=>[j,v*S[i]*S[j]]))),0,budget);
  const f0=factor(K),f1=factor(A);need(f0&&f1,'Elastik veya öngerilmeli rijitlik pozitif LDL pivot denetiminden geçmedi');
  const solve=(f,F)=>{const x=contact61rBack(f,F.map((v,i)=>v*S[i]));need(x,'Öngerilme çözümü başarısız');return Array.from(x,(v,i)=>v*S[i])};
  const lift=q=>d.T.map(r=>r.reduce((s,[j,c])=>s+c*q[j],0)),reduce=x=>{const y=Array(n).fill(0);d.T.forEach((r,i)=>r.forEach(([j,c])=>y[j]+=c*x[i]));return y};
  const maxU=(u,k)=>u.reduce((v,x,i)=>d.translationAxes[i]===k?Math.max(v,Math.abs(x)):v,0),cases=[],expectedLoads={};
  need(sp.directions?.length===2&&e.modes.length>=2&&sp.directions.every((a,k)=>a.axis===['X','Y'][k]&&a.modes.length===e.modes.length),'Modal atalet kaynağı');
  for(let k=0;k<2;k++){
   const axis=['X','Y'][k],j=e.modes.reduce((a,m,i)=>m.effectiveMassT[k]>e.modes[a].effectiveMassT[k]?i:a,0),m=e.modes[j],sa=sp.directions[k].modes[j];
   need(m.effectiveMassT[k]>1e-12&&m.lambda>0&&m.mode===sa.mode&&sa.SaG>=0&&finite(sa.SaG)&&m.fullVector.length===N&&m.reducedVector.length===n&&rel(lift(m.reducedVector),m.fullVector)<1e-7,'Baskın modal atalet vektörü');
   const coeff=m.participation[k]*sa.SaG*g,F=reduce(m.fullVector.map((v,i)=>v*d.fullMassDiagonal[i]*coeff)),expected=m.reducedVector.map(v=>v*coeff/m.lambda);
   need(F.every(finite)&&norm(F)>1e-12,'Sıfır/geçersiz modal atalet');
   if(iterate)expectedLoads[axis]=F;
   const q0=solve(f0,F),q1=solve(f1,F),elasticError=rel(q0,expected),residual0=rel(sparse63eMV(K,q0),F),residual1=rel(sparse63eMV(A,q1),F);
   need(elasticError<2e-5&&residual0<1e-6&&residual1<1e-6,'Elastik özvektör veya öngerilmeli denge kapanmadı');
   // Independently assemble local material + geometric force and contact spring.
   const u0=lift(q0),u1=lift(q1),global=Array(N).fill(0);
   for(const {f,H,op} of parts){const x=f.dofs.map(i=>u1[i-1]),y=op.evaluate(x).global,z=mv(H,x);f.dofs.forEach((id,i)=>global[id-1]+=y[i]+z[i])}
   for(const h of r.horizontal){const k=h.kKNperM??h.k;need(finite(k)&&k>=0&&Number.isInteger(h.dof)&&h.dof>=1&&h.dof<=N,"Yatay zemin yayı");global[h.dof-1]+=k*u1[h.dof-1]}
   for(const [id,st,state] of contact.pattern)if(state==='COMPRESSION')global[id-1]+=st*u1[id-1];
   const localResidual=rel(reduce(global),F);need(localResidual<2e-6,'Bağımsız eleman/temas kuvvet dengesi kapanmadı: '+localResidual);
   for(const sign of [-1,1]){
    const first=u0.map(v=>sign*v),second=u1.map(v=>sign*v),changes=contact.pattern.filter(([id,,state])=>[first,second].some(u=>{const down=-(base.displacements[id-1]+u[id-1]);return Math.abs(down)<=1e-8||(down>0)!==(state==='COMPRESSION')})).map(v=>v[0]);
    const firstMaxM=maxU(first,k),secondMaxM=maxU(second,k);
    const iterative=iterate?iterativeGeometricIncrement({d,r,p,base,contact,parts,frames,shells,K,S,F,axis:k,sign,locks,req,modalSource:{mode:m.mode,periodS:m.periodS,SaG:sa.SaG}}):null;
    const record={axis,sign,iterative,mode:m.mode,periodS:m.periodS,SaG:sa.SaG,effectiveMassT:m.effectiveMassT[k],elasticError,residual0,residual1,localResidual,contactChanges:changes};
    if(changes.length){cases.push({...record,status:'CONTACT_CHANGE_REJECTED'});continue}
    need(firstMaxM>0&&finite(secondMaxM),'Öteleme artımı');
    cases.push({...record,status:'FIXED_PRESTRESS_INCREMENT',firstMaxM,secondMaxM,displacementRatio:secondMaxM/firstMaxM,
     firstFull:first,secondFull:second,parts:parts.map(({f,op,H})=>{const a=f.dofs.map(i=>first[i-1]),b=f.dofs.map(i=>second[i-1]);return {id:f.id,element:f.element,kind:f.kind,order:op.order,units:op.units,firstMaterial:op.evaluate(a).values,secondMaterial:op.evaluate(b).values,geometricGlobal:mv(H,b)}})});
   }
  }
  return {...identity,scope,status:cases.some(c=>c.status==='FIXED_PRESTRESS_INCREMENT')?'FROZEN_GQ_GEOMETRIC_INCREMENT_DIAGNOSTIC':'CONTACT_CHANGE_REJECTED',contactHash:contact.hash,frameCount:frames.length,shellCount:shells.length,geometricEntries:geo.length,minScaledElasticPivot:f0.min,minScaledPrestressedPivot:f1.min,stability,cases,signedDemandReview:iterate?signedMaterialDemandRegister({cases,parts,base,contact,req,locks,expectedLoads,classes:r.classes}):null};
 }catch(err){return fail(err.message)}
};
