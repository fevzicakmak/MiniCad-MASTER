/* Local-excitation Ritz search: independently recheck generalized eigenpairs
 * on the unchanged constrained global tangent. This is a partial spectral
 * diagnostic, not a full set of local vibration modes or a design spectrum.
 * Repeated/nearby modes are not certified individually. */
function specialVerticalModeDiagnostic({d,local,profile,g,parts,operator,solveRitz,massBound,maxCount=32}={}){
 const locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false,normVerified:false,verticalSpecialModalVerified:false,localAdequacyConfirmed:false,combinedContactVerified:false,simultaneousVector:false};
 const result={...locks,status:'BLOCKED',modes:[],records:[],excluded:[],scope:'Yerel komşuluk düşey kütle uyarısına özel iki Ritz aramasında eşleşmiş ve yeniden denetlenmiş tekil global özmodlar. Sınır rijitliği mevcut G+Q teğetinden gelir; tam yerel mod kapsamı, tekrarlı özuzay, kalan mod kuvvetleri ve normatif yeterlilik doğrulanmadı.'};
 const need=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,dot=sparse63eDot,norm=x=>Math.sqrt(dot(x,x)),mv=sparse63eMV;
 const close=(a,b,t=1e-7)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),rel=(a,b)=>Math.abs(a-b)/Math.max(Math.abs(a),Math.abs(b),1e-30);
 try{
  const {reducedDofs:n,fullDofs:N,T,fullMassDiagonal:mass,translationAxes:axes}=d;
  need(d.realDesignAllowed===false&&d.dynamicDesignAllowed===false&&d.rcDesignAllowed===false,'Tasarım kilidi');
  need(Number.isInteger(n)&&n>0&&n<=12000&&Number.isInteger(N)&&N>=n&&N<=100000&&[T,mass,axes,local.mass].every(v=>v?.length===N),'Tam model boyutu');
  need(Number.isInteger(maxCount)&&maxCount>=8&&maxCount<=40&&typeof solveRitz==='function'&&typeof massBound==='function'&&typeof operator==='function','Arama seçenekleri');
  need(finite(g)&&g>0&&profile?.RoverI===1&&profile?.D===1&&profile.damping===.05&&profile.TLD===3,'Düşey elastik spektrum parametreleri');
  const validated=vertical69j.parameters(profile.SDS,profile.SD1);need(close(validated.TAD,profile.TAD,1e-12)&&close(validated.TBD,profile.TBD,1e-12),'Düşey spektrum köşeleri');
  const K=sparse63eRows(d.K,n),M=sparse63eRows(d.M,n),reassembled=Array.from({length:n},()=>new Map());
  const fLocal=new Float64Array(n),fFull=new Float64Array(n);let physicalUpper=0,work=0;
  for(let i=0;i<N;i++){
   const a=mass[i],b=local.mass[i],row=T[i];
   need(finite(a)&&finite(b)&&a>=0&&b>=0&&b<=a*(1+1e-8)&&[-1,0,1,2].includes(axes[i])&&Array.isArray(row)&&new Map(row).size===row.length,'Kütle/DOF aidiyeti');
   need(row.every(([j,c])=>Number.isInteger(j)&&j>=0&&j<n&&finite(c)),'MPC satırı');work+=row.length**2+1;need(work<=20000000,'Dönüşüm işlem sınırı');
   if(!a)continue;
   if(axes[i]===2)physicalUpper+=b*b/a;
   for(const [j,c] of row){
    if(axes[i]===2){fLocal[j]+=b*c;fFull[j]+=a*c}
    for(const [k,h] of row)reassembled[j].set(k,(reassembled[j].get(k)??0)+a*c*h);
   }
  }
  need(physicalUpper>0&&finite(physicalUpper)&&norm(fLocal)>0,'Yerel düşey uyarı yok');
  for(let i=0;i<n;i++){
   need((K[i].get(i)??0)>0,'Pozitif rijitlik köşegeni');
   for(const j of new Set([...M[i].keys(),...reassembled[i].keys()])){
    const a=M[i].get(j)??0,b=reassembled[i].get(j)??0,scale=Math.sqrt((reassembled[i].get(i)??0)*(reassembled[j].get(j)??0));
    need(finite(scale)&&Math.abs(a-b)<=1e-10*Math.max(scale,Math.abs(a),Math.abs(b)),'Kısıtlı kütle montajı uyuşmuyor');
   }
  }
  // Independently solve M x=f_local in the compatible range; a diagonal
  // preconditioner is only numerical, not added rotational mass.
  const diag=Float64Array.from(M,(row,i)=>row.get(i)??0);
  const x=new Float64Array(n),r=fLocal.slice(),pre=v=>v.map((a,i)=>diag[i]>0?a/diag[i]:0);
  need(diag.every((v,i)=>finite(v)&&v>=0&&(v>0||r[i]===0)),'Kısıtlı kütle köşegeni');
  let z=pre(r),p=z.slice(),rz=dot(r,z),iterations=0;
  const baseNorm=norm(fLocal),tol=1e-9,nnz=M.reduce((sum,row)=>sum+row.size,0);let massWork=0;
  while(norm(r)>tol*baseNorm){
   massWork+=nnz+10*n;need(++iterations<=Math.min(1200,4*n+10)&&massWork<=60000000&&finite(rz)&&rz>0,'Bağımsız kütle çözümü yakınsama/işlem sınırı');
   const q=mv(M,p),pq=dot(p,q);need(finite(pq)&&pq>0,'Kütle çözümü yönü');
   const a=rz/pq;for(let i=0;i<n;i++){x[i]+=a*p[i];r[i]-=a*q[i]}
   if(norm(r)<=tol*baseNorm)break;
   z=pre(r);const next=dot(r,z),beta=next/rz;need(finite(beta)&&next>0,'Kütle çözümü taşması');
   for(let i=0;i<n;i++)p[i]=z[i]+beta*p[i];rz=next;
  }
  const exactResidual=norm(mv(M,x).map((v,i)=>v-fLocal[i]))/baseNorm,estimate=dot(fLocal,x),bound=massBound(d,local);
  need(finite(estimate)&&estimate>0&&estimate<=physicalUpper*(1+1e-6)&&exactResidual<1e-8&&bound?.designAllowed===false&&finite(bound.residual)&&bound.residual>=0&&bound.residual<=1e-8&&close(bound.estimateT,estimate,1e-6),'Bağımsız kısıtlı katılım kütlesi uyuşmuyor');
  const checkSearch=(search,count)=>{
   need(search?.designAllowed===false&&search.localAdequacyConfirmed===false&&search.requested===count&&Array.isArray(search.modes)&&Array.isArray(search.vectors)&&search.vectors.length===search.modes.length&&search.modes.length>0&&search.modes.length<=Math.min(n,count),'Ritz arama kimliği/boyutu');
   const checked=[];let captured=0;
   for(const [i,m] of search.modes.entries()){
    const v=search.vectors[i];need(v?.length===n&&v.every(finite)&&m.mode===i+1&&m.lambda>0&&finite(m.lambda)&&finite(m.residual)&&m.residual>=0,'Ritz özvektör kimliği');
    const vm=mv(M,v),vk=mv(K,v),m2=dot(v,vm),lambda=dot(v,vk)/m2;
    need(close(m2,1,1e-6)&&finite(lambda)&&lambda>0&&rel(lambda,m.lambda)<1e-6,'Ritz kütle normu veya özdeğer uyuşmazlığı');
    const periodS=2*Math.PI/Math.sqrt(lambda),residual=norm(vk.map((a,j)=>a-lambda*vm[j]))/(norm(vk)+lambda*norm(vm)),gammaLocal=dot(v,fLocal),gammaFull=dot(v,fFull);
    need([periodS,residual,gammaLocal,gammaFull].every(finite)&&rel(periodS,m.periodS)<1e-6&&close(gammaLocal,m.gamma,1e-6)&&close(gammaLocal*gammaLocal,m.effectiveMassT,1e-6)&&close(residual,m.residual,1e-7),'Ritz yeniden hesaplanan özçift/katılım özeti uyuşmuyor');
    for(const other of checked)need(Math.abs(dot(other.v,vm))<1e-6,'Ritz kütle dikliği');
    need(!checked.length||lambda>=checked.at(-1).lambda*(1-1e-8),'Ritz özdeğer sırası');
    captured+=gammaLocal*gammaLocal;checked.push({mode:m.mode,v,vm,lambda,periodS,residual,gammaLocal,gammaFull,gammaExternal:gammaFull-gammaLocal});
   }
   need(captured<=estimate*(1+1e-5)+1e-10&&close(captured,search.capturedMassT,1e-6),'Ritz katılım kütlesi aşımı');
   return checked;
  };
  const lowCount=Math.max(4,maxCount-8),low=checkSearch(solveRitz(d,local,lowCount),lowCount),high=checkSearch(solveRitz(d,local,maxCount),maxCount);
  const limits={residual:1e-6,relativeEigenvalueChange:1e-5,minMassMAC:.999,nearEigenvalueRelativeGap:.01};
  // Match unique isolated eigenpairs using the actual M inner product,
  // not serial mode numbers or frequency alone. Sign flips are immaterial.
  const nearby=(a,set)=>set.some(b=>b!==a&&rel(a.lambda,b.lambda)<=limits.nearEigenvalueRelativeGap);
  const selected=[],excluded=[],used=new Set();
  for(const h of high){
   const reject=reason=>excluded.push({mode:h.mode,periodS:h.periodS,residual:h.residual,reason});
   if(h.residual>=limits.residual){reject('RESIDUAL_NOT_CONVERGED');continue}
   if(h.periodS>profile.TLD){reject('OUTSIDE_SPECTRUM_DOMAIN');continue}
   if(nearby(h,high)){reject('NEAR_OR_REPEATED_EIGENSPACE');continue}
   const matches=low.filter(l=>l.residual<limits.residual&&rel(l.lambda,h.lambda)<=limits.relativeEigenvalueChange).map(l=>({l,mac:dot(l.v,h.vm)**2})).filter(v=>v.mac>=limits.minMassMAC);
   if(matches.length!==1||nearby(matches[0].l,low)){reject('NO_UNIQUE_STABLE_MATCH');continue}
   const {l,mac}=matches[0];if(used.has(l.mode)||mac>1+1e-6){reject('AMBIGUOUS_MASS_MAC');continue}
   used.add(l.mode);selected.push({...h,mac:Math.min(1,mac),lambdaRelativeChange:rel(l.lambda,h.lambda),matchedLowMode:l.mode,SaG:vertical69j.ordinate(profile,h.periodS)});
  }
  const capturedMassT=selected.reduce((s,v)=>s+v.gammaLocal*v.gammaLocal,0);
  need(capturedMassT<=estimate*(1+1e-5)+1e-10,'Eşleşmiş katılım kütlesi aşımı');
  const common={...result,lowCount,highCount:maxCount,lowReturned:low.length,highReturned:high.length,limits,excluded,capturedMassT,constrainedMassEstimateT:estimate,retainedLocalMassRatio:capturedMassT/estimate,omittedMassEstimateT:Math.max(0,estimate-capturedMassT),massSolveResidual:exactResidual,massSolveIterations:iterations,completeModeSetVerified:false,omittedStationForceBoundVerified:false};
  if(!selected.length)return {...common,status:'NO_STABLE_RITZ_MODES',reason:'İki aramada tekil ve yakınsamış eşleşme bulunamadı.'};
  const correlation=selected.map(a=>selected.map(b=>spectrum63gRho(a.periodS,b.periodS))),Mids=new Set();
  for(const h of selected)h.full=T.map(row=>row.reduce((s,[j,c])=>s+c*h.v[j],0));
  need(Array.isArray(parts)&&parts.length>0&&parts.length*selected.length*12<=100000,'Aday çubuk kaynak sınırı');
  const records=parts.map(f=>{
   need(typeof f.id==='string'&&!Mids.has(f.id)&&f.kind==='frame'&&Array.isArray(f.dofs)&&f.dofs.length===12&&new Set(f.dofs).size===12&&f.dofs.every(i=>Number.isInteger(i)&&i>=1&&i<=N),'Aday çubuk kimliği');Mids.add(f.id);
   const op=operator(f),xyz=[f.from,f.to];need(op.order?.join()===['N','Vy','Vz','T','My','Mz'].join()&&op.units?.join()===['kN','kN','kN','kNm','kNm','kNm'].join()&&op.stations?.length===2&&op.stations.every((s,i)=>s.at===['I','J'][i]&&s.xyzM?.length===3&&s.xyzM.every((v,k)=>close(v,xyz[i]?.[k],1e-9)))&&op.axes?.length===3&&op.axes.every((row,i)=>row.length===3&&row.every((v,k)=>close(v,f.axes?.[i]?.[k],1e-9))),'Çubuk eksen/istasyon kapsamı');
   const modal=selected.map(v=>op.evaluate(f.dofs.map(i=>v.full[i-1])).values);need(modal.every(v=>v?.length===2&&v.every(a=>a.length===6&&a.every(finite))),'İşaretli modal uçlar');
   return {id:f.id,element:f.element,parent:f.parent??f.id,order:op.order,units:op.units,stations:op.stations.map((s,i)=>({...s,components:op.order.map((key,k)=>{
    const localVectors=selected.map((v,j)=>modal[j][i][k]*v.gammaLocal*v.SaG*g/v.lambda),fullVectors=selected.map((v,j)=>modal[j][i][k]*v.gammaFull*v.SaG*g/v.lambda);
    need(localVectors.every(finite)&&fullVectors.every(finite),'Spektral kuvvet taşması');
    const localCqc=spectrum63gCombine(localVectors,correlation).cqc,fullCqc=spectrum63gCombine(fullVectors,correlation).cqc;
    need([localCqc,fullCqc].every(v=>finite(v)&&v>=0),'CQC büyüklüğü');return {key,unit:op.units[k],localVectors,fullVectors,localCqc,fullCqc};
   })}))};
  });
  return {...common,status:'MATCHED_RITZ_PARTIAL_SPECTRUM',modes:selected.map(({v,vm,full,...m})=>m),correlation,records};
 }catch(err){return {...result,reason:err.message}}
}
