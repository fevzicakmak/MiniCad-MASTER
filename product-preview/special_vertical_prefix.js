// Optional, separate full-model Z response from one bounded global search.
// The same frozen G+Q pencil and existing checked physical frame operator
// are supplied by the live diagnostic. Never merge this prefix with Ritz,
// recovered gaps, horizontal combinations, or other load/contact states.
function specialVerticalGlobalPrefixDiagnostic({d,solveGlobal,profile,g,parts,operator,req,contactHash,geometryHash}={}){
 const locks={designAllowed:false,realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,normVerified:false,adequacyConfirmed:false,verticalSpecialModalVerified:false,localAdequacyConfirmed:false,combinedContactVerified:false,simultaneousVector:false,completeModeSetVerified:false,omittedStationForceBoundVerified:false,eigenvectorLocalizationVerified:false,clusterCompleteMultiplicityVerified:false,fullShiftAuthorized:false};
 const identity={modelHash:req?.modelHash??null,inputHash:req?.inputHash??null,optionHash:req?.optionHash??null,contactHash:contactHash??null,geometryHash:geometryHash??null};
 const result={...locks,...identity,status:'BLOCKED',requested:null,inSpectrumCount:0,excludedLongPeriodCount:0,modes:[],excludedModes:[],records:[],scope:'Aynı donmuş G+Q teğetinde en çok 40 dönen global düşük-mod özçifti; tüm fiziksel Z kütlesinin elastik spektrum uyarısı ve işaretli çubuk I/J tek bileşen CQC. Uzun periyotlar açıkça ayrı; tam özdeğer sırası/kapsamı, yerel mod yeterliliği ve kalan kuvvet doğrulanmadı. Ritz/boşluk/birleşim sonuçlarına aktarılmaz.'};
 const need=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,dot=sparse63eDot,mv=sparse63eMV,norm=v=>Math.sqrt(dot(v,v));
 const close=(a,b,t=1e-7)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),rel=(a,b)=>finite(a)&&finite(b)&&Math.abs(a-b)<=1e-6*Math.max(Math.abs(a),Math.abs(b),Number.MIN_VALUE);
 const vector=(a,n)=>a?.length===n&&typeof a.every==='function'&&a.every(finite),eq=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
 const sameLocks=o=>o&&Object.keys(locks).every(k=>!(k in o)||o[k]===false);
 try{
  need(Object.values(identity).every(v=>typeof v==='string'&&v.length>0)&&sameLocks(req)&&sameLocks(d)&&d.realDesignAllowed===false&&d.dynamicDesignAllowed===false&&d.rcDesignAllowed===false,'Aynı kilitli proje/girdi/seçenek/temas/geometri kimliği gerekli');
  const n=d.reducedDofs,N=d.fullDofs,T=d.T,mass=d.fullMassDiagonal,axes=d.translationAxes;
  need(Number.isInteger(n)&&n>=2&&n<=12000&&Number.isInteger(N)&&N>=n&&N<=120000&&T?.length===N&&vector(mass,N)&&vector(axes,N)&&mass.every(v=>v>=0)&&axes.every(v=>[-1,0,1,2].includes(v)),'Global fiziksel/kısıtlı kütle boyutu');
  need(typeof solveGlobal==='function'&&typeof operator==='function'&&profile?.TLD===3&&profile.RoverI===1&&profile.D===1&&profile.damping===.05&&finite(g)&&g>0,'Elastik düşey spektrum ve çözüm profili');
  const spectrum=vertical69j.parameters(profile.SDS,profile.SD1);
  need(close(spectrum.TAD,profile.TAD,1e-12)&&close(spectrum.TBD,profile.TBD,1e-12),'Düşey spektrum köşe değerleri');
  const requested=Math.min(n,40);result.requested=requested;
  need(Array.isArray(parts)&&parts.length>0&&parts.length*requested*12<=100000&&new Set(parts.map(f=>f?.id)).size===parts.length,'Fiziksel aday çubuk kapsamı/çıktı sınırı');
  const order=['N','Vy','Vz','T','My','Mz'],units=['kN','kN','kN','kNm','kNm','kNm'];
  const meta=parts.map(f=>{
   need(f&&typeof f.id==='string'&&f.id.length>0&&typeof f.element==='string'&&f.element.length>0&&f.kind==='frame'&&Array.isArray(f.dofs)&&f.dofs.length===12&&new Set(f.dofs).size===12&&f.dofs.every(i=>Number.isInteger(i)&&i>=1&&i<=N),'Fiziksel çubuk kimliği');
   const op=operator(f),xyz=[f.from,f.to];need(eq(op.order,order)&&eq(op.units,units)&&op.stations?.length===2&&op.stations.every((s,i)=>s.at===['I','J'][i]&&vector(s.xyzM,3)&&s.xyzM.every((v,k)=>close(v,xyz[i]?.[k],1e-9)))&&op.axes?.length===3&&op.axes.every((row,i)=>vector(row,3)&&row.every((v,k)=>close(v,f.axes?.[i]?.[k],1e-9)))&&typeof op.evaluate==='function','Çubuk ekseni/istasyon kapsamı');
   return {f,op};
  });
  // Reconstruct Z excitation and the represented reduced mass from the same
  // full physical mass and T. A stale/altered search cannot relabel its modes.
  const K=sparse63eRows(d.K,n),M=sparse63eRows(d.M,n),assembled=Array.from({length:n},()=>new Map()),fZ=new Float64Array(n);let totalZ=0,work=0;
  for(let i=0;i<N;i++){
   const row=T[i];need(Array.isArray(row)&&row.every(a=>Array.isArray(a)&&a.length===2&&Number.isInteger(a[0])&&a[0]>=0&&a[0]<n&&finite(a[1]))&&new Set(row.map(a=>a[0])).size===row.length,'Kısıt dönüşüm satırı');
   if(axes[i]===2){totalZ+=mass[i];for(const [j,c] of row)fZ[j]+=mass[i]*c}
   if(!mass[i])continue;
   work+=row.length*row.length;need(work<=20000000,'Kütle dönüşüm bütçesi');
   for(const [j,c] of row)for(const [k,b] of row)assembled[j].set(k,(assembled[j].get(k)??0)+mass[i]*c*b);
  }
  need(finite(totalZ)&&totalZ>0&&norm(fZ)>0,'Tam fiziksel Z uyarısı yok');
  for(let i=0;i<n;i++){
   need((K[i].get(i)??0)>0,'Pozitif rijitlik köşegeni');
   for(const j of new Set([...M[i].keys(),...assembled[i].keys()])){
    const a=M[i].get(j)??0,b=assembled[i].get(j)??0,s=Math.sqrt((assembled[i].get(i)??0)*(assembled[j].get(j)??0));
    need(finite(s)&&Math.abs(a-b)<=1e-10*Math.max(Number.MIN_VALUE,s,Math.abs(a),Math.abs(b)),'Global fiziksel/kısıtlı kütle uyuşmuyor');
   }
  }
  const search=solveGlobal(d,requested);
  need(search?.realDesignAllowed===false&&search.dynamicDesignAllowed===false&&sameLocks(search)&&search.signature===(d.signature??null)&&search.fullDofs===N&&search.reducedDofs===n&&search.requested===requested&&search.modes?.length===requested&&vector(search.totalDirectionalMassT,3)&&close(search.totalDirectionalMassT[2],totalZ),'Aynı global önek arama kimliği/boyutu');
  need(finite(search.massOrthError)&&search.massOrthError>=0&&search.massOrthError<1e-6&&finite(search.stiffOrthError)&&search.stiffOrthError>=0&&search.stiffOrthError<1e-6,'Global arama diklik özeti');
  const checked=[];let massError=0,stiffError=0,maxResidual=0,captured=0;
  for(const [i,m] of search.modes.entries()){
   const v=m.reducedVector;need(m.mode===i+1&&vector(v,n)&&vector(m.fullVector,N)&&finite(m.residual)&&m.residual>=0&&m.residual<1e-6&&finite(m.lambda)&&m.lambda>0,'Global mod sırası/yakınsama');
   const vm=mv(M,v),vk=mv(K,v),mm=dot(v,vm),lambda=dot(v,vk)/mm;
   need(close(mm,1,1e-6)&&lambda>0&&rel(lambda,m.lambda),'Kütle normu/özdeğer');
   const periodS=2*Math.PI/Math.sqrt(lambda),residual=norm(vk.map((x,k)=>x-lambda*vm[k]))/Math.max(Number.MIN_VALUE,norm(vk)+lambda*norm(vm)),gammaFull=dot(v,fZ);
   need(finite(residual)&&residual<1e-6&&close(m.residual,residual,1e-7)&&rel(periodS,m.periodS)&&vector(m.participation,3)&&close(gammaFull,m.participation[2],1e-6)&&vector(m.effectiveMassT,3)&&close(gammaFull**2,m.effectiveMassT[2],1e-6)&&(!checked.length||lambda>=checked.at(-1).lambda*(1-1e-8)),'Global özçift/işaretli Z katılımı');
   const full=T.map(row=>row.reduce((sum,[j,c])=>sum+c*v[j],0));
   const gammaPhysical=full.reduce((s,x,k)=>s+(axes[k]===2?x*mass[k]:0),0);
   need(full.every(finite)&&norm(full.map((x,k)=>x-m.fullVector[k]))<=1e-6*Math.max(Number.MIN_VALUE,norm(full),norm(m.fullVector))&&close(gammaPhysical,gammaFull,1e-6),'Fiziksel tam özvektör/Z dönüşümü');
   massError=Math.max(massError,Math.abs(mm-1));
   for(const prev of checked){massError=Math.max(massError,Math.abs(dot(prev.v,vm)));stiffError=Math.max(stiffError,Math.abs(dot(prev.v,vk))/Math.sqrt(prev.lambda*lambda));}
   need(massError<1e-6&&stiffError<1e-6,'Global yeniden denetlenen kütle/rijitlik dikliği');
   maxResidual=Math.max(maxResidual,residual);captured+=gammaFull**2;
   checked.push({mode:i+1,lambda,periodS,residual,gammaFull,effectiveMassT:gammaFull**2,v,full});
  }
  need(captured<=totalZ*(1+1e-5)&&vector(search.cumulativeRatio,3)&&close(search.cumulativeRatio[2],captured/totalZ,1e-6),'Dönen global Z kütle katılımı kapanışı');
  const excluded=checked.filter(v=>v.periodS>profile.TLD),inDomain=checked.filter(v=>v.periodS<=profile.TLD).map(v=>({...v,SaG:vertical69j.ordinate(spectrum,v.periodS)}));
  need(inDomain.every(v=>finite(v.SaG)&&v.SaG>=0),'Spektrum ordinatı');
  const capturedFullMassT=inDomain.reduce((s,v)=>s+v.effectiveMassT,0),excludedLongPeriodMassT=excluded.reduce((s,v)=>s+v.effectiveMassT,0);
  need(close(captured,capturedFullMassT+excludedLongPeriodMassT,1e-8),'Ayrı spektrum içi/dışı kütle kapanışı');
  const publicMode=({v,full,...m})=>m;
  const summary={...result,requested,inSpectrumCount:inDomain.length,excludedLongPeriodCount:excluded.length,totalPhysicalZMassT:totalZ,capturedFullMassT,observedFullPhysicalMassRatio:capturedFullMassT/totalZ,allReturnedCapturedMassT:captured,excludedLongPeriodMassT,excludedModes:excluded.map(publicMode),modes:inDomain.map(publicMode),massOrthError:massError,stiffOrthError:stiffError,maxResidual};
  if(!inDomain.length)return {...summary,status:'NO_IN_SPECTRUM_PREFIX',reason:'Dönen global önekte 3 s düşey spektrum alanında mod yok; sonuç aktarılmaz.'};
  const correlation=inDomain.map(v=>inDomain.map(w=>spectrum63gRho(v.periodS,w.periodS)));
  const records=meta.map(({f,op})=>{
   const q=inDomain.map(m=>op.evaluate(f.dofs.map(id=>m.full[id-1])).values);
   need(q.every(v=>v?.length===2&&v.every(row=>vector(row,6))),'Global önek işaretli fiziksel çubuk uçları');
   return {id:f.id,element:f.element,parent:f.parent??f.id,order,units,stations:op.stations.map((station,i)=>({at:station.at,xyzM:station.xyzM.slice(),components:order.map((key,k)=>{
    const fullVectors=inDomain.map((v,j)=>q[j][i][k]*v.gammaFull*v.SaG*g/v.lambda),fullCqc=spectrum63gCombine(fullVectors,correlation).cqc;
    need(fullVectors.every(finite)&&finite(fullCqc)&&fullCqc>=0,'Global işaretli spektrum/CQC taşması');
    return {key,unit:units[k],fullVectors,fullCqc};
   })}))};
  });
  return {...summary,status:'PARTIAL_GLOBAL_Z_PREFIX_DIAGNOSTIC',correlation,records,partCount:records.length};
 }catch(err){return {...result,reason:err.message}}
}
