// Reference-geometry incremental secant equilibrium after the remeshed G+Q
// base. This is not an energy-consistent large-displacement tangent.
const iterativeGeometricIncrement=({d,r,p,base,contact,parts,frames,shells,K,S,F,axis,sign,locks,req})=>{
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
  return {...identity,scope,status:'CONVERGED_REFERENCE_GEOMETRY_SECANT_INCREMENT',axis,sign,acceptedScale,history,attempts,evaluations,factorizations:budget.factors,maxM,maxContactChanges,finalContactChanges:final.states.filter(v=>v.active!==v.was).map(v=>v.dof),nearContactBoundaryCount:final.states.filter(v=>v.nearBoundary).length,finalContact:final.states,incrementFull:final.u,framePrestress:final.st.frames.map(f=>({id:f.id,N0:f.N0,N1:f.N1})),shellPrestress:final.st.shells.map(f=>({id:f.id,N:f.N})),incrementalEquilibriumVerified:true,largeDisplacementTangentVerified:false,contactComplementarityVerified:true};
 }catch(err){return failure(err.message)}
};
