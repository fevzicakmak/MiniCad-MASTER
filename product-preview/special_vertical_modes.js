/* Local-excitation Ritz search: independently recheck generalized eigenpairs
 * on the unchanged constrained global tangent. This is a partial spectral
 * diagnostic, not a full set of local vibration modes or a design spectrum.
 * Near/repeated observed eigenspaces may be matched as a whole, not certified. */
// Whole observed eigenspaces are matched, rather than pairing their arbitrary
// basis vectors. The cross-mass Gram matrix gives a conservative lower
// estimate of the smallest squared principal cosine (Gershgorin on both
// B^T B and B B^T). This is a numerical diagnostic, not proof of spectral
// multiplicity, complete local coverage, or a certified interval bound.
function specialVerticalClusterMatches({low,high,limits,TLD,dot,localMassUpper,fullMassUpper}){
 const rel=(a,b)=>Math.abs(a-b)/Math.max(Math.abs(a),Math.abs(b),1e-30);
 const eligible=m=>Number.isFinite(m.residual)&&m.residual<limits.residual&&m.periodS>0&&m.periodS<=TLD;
 const groups=xs=>{const out=[];for(const m of xs){const a=out.at(-1);if(a&&rel(a.at(-1).lambda,m.lambda)<=limits.nearEigenvalueRelativeGap)a.push(m);else out.push([m])}return out};
 const L=groups(low),H=groups(high),matches=[],excluded=[],clusters=[],used=new Set();
 const reject=(group,reason)=>{for(const h of group)excluded.push({mode:h.mode,periodS:h.periodS,residual:h.residual,reason})};
 const mass=(group,key)=>group.reduce((s,m)=>s+m[key]**2,0);
 const norm=v=>Math.sqrt(v.reduce((s,a)=>s+a*a,0));
 const guard=(gs,i)=>i+1<gs.length&&eligible(gs[i+1][0])&&(i===0||eligible(gs[i-1].at(-1)));
 const lowerGram=B=>{
  const transpose=B[0].map((_,j)=>B.map(row=>row[j])),lower=A=>Math.min(...A.map((a,i)=>dot(a,a)-A.reduce((s,b,j)=>s+(i===j?0:Math.abs(dot(a,b))),0)));
  return Math.min(lower(B),lower(transpose));
 };
 for(const [hi,hg] of H.entries()){
  const cid=hg.length>1?'ritz-cluster-'+hg[0].mode:null;
  const report=cid?{clusterId:cid,highModes:hg.map(m=>m.mode),lowModes:[],status:'EXCLUDED',minMassMACLowerBound:null,lambdaRelativeChange:null,localMassRelativeChange:null,fullMassRelativeChange:null}:null;
  if(report)clusters.push(report);
  const fail=reason=>{reject(hg,reason);if(report)report.reason=reason};
  if(hg.some(h=>!(h.residual<limits.residual))){fail('RESIDUAL_NOT_CONVERGED');continue}
  if(hg.some(h=>!(h.periodS>0&&h.periodS<=TLD))){fail('OUTSIDE_SPECTRUM_DOMAIN');continue}
  if(cid&&!guard(H,hi)){fail('CLUSTER_BOUNDARY_UNRESOLVED');continue}
  const candidates=[];
  for(const [li,lg] of L.entries()){
   if(lg.length!==hg.length||!lg.every(eligible)||lg.some((l,i)=>rel(l.lambda,hg[i].lambda)>limits.relativeEigenvalueChange)||cid&&!guard(L,li))continue;
   const B=lg.map(l=>hg.map(h=>dot(l.v,h.vm))),lower=lowerGram(B);
   if(!Number.isFinite(lower)||lower<limits.minMassMAC||B.some(row=>row.some(v=>!Number.isFinite(v)||Math.abs(v)>1+1e-6))||lower>1+1e-6)continue;
   const gammaChecks=['gammaLocal','gammaFull'].map((key,i)=>{
    const a=lg.map(m=>m[key]),b=hg.map(m=>m[key]),massLow=mass(lg,key),massHigh=mass(hg,key);
    const projectionError=norm(b.map((g,j)=>g-B.reduce((s,row,k)=>s+row[j]*a[k],0))),reverseError=norm(a.map((g,k)=>g-dot(B[k],b)));
    const supplied=i===0?localMassUpper:fullMassUpper,upper=Number.isFinite(supplied)&&supplied>=0?supplied:Math.max(massLow,massHigh);
    // When the physical upper mass is supplied it bounds the force vector
    // norm. Roundoff allowance accounts for the already checked M norm.
    const tolerance=(Math.sqrt(Math.max(0,1-lower)+1e-6)+1e-6)*Math.sqrt(upper)+1e-10;
    return {key,massLow,massHigh,projectionError,reverseError,tolerance,pass:[massLow,massHigh,projectionError,reverseError].every(Number.isFinite)&&projectionError<=tolerance&&reverseError<=tolerance};
   });
   if(cid&&!gammaChecks.every(v=>v.pass))continue;
   candidates.push({lg,lower,B,gammaChecks,lambdaChange:Math.max(...lg.map((l,i)=>rel(l.lambda,hg[i].lambda)))});
  }
  if(candidates.length!==1){fail(cid?'NO_UNIQUE_STABLE_CLUSTER':'NO_UNIQUE_STABLE_MATCH');continue}
  const {lg,lower,gammaChecks,lambdaChange}=candidates[0];
  if(lg.some(l=>used.has(l.mode))){fail('AMBIGUOUS_MASS_MAC');continue}
  for(const l of lg)used.add(l.mode);
  if(report)Object.assign(report,{status:'MATCHED',lowModes:lg.map(l=>l.mode),minMassMACLowerBound:Math.min(1,lower),lambdaRelativeChange:lambdaChange,localMassRelativeChange:rel(gammaChecks[0].massLow,gammaChecks[0].massHigh),fullMassRelativeChange:rel(gammaChecks[1].massLow,gammaChecks[1].massHigh),projectionChecks:gammaChecks,scope:'MATCHED_OBSERVED_SUBSPACE_NOT_COMPLETE_MULTIPLICITY'});
  // Keep the checked high-search eigenvectors and individual spectral
  // ordinates. Never rotate near-but-distinct modes into non-eigenvectors.
  for(const [i,h] of hg.entries())matches.push({...h,mac:Math.min(1,lower),lambdaRelativeChange:cid?lambdaChange:rel(lg[i].lambda,h.lambda),matchedLowMode:cid?null:lg[i].mode,clusterId:cid});
 }
 return {matches,excluded,clusters};
}
// Conditional in-domain bound, without subtracting approximate modal
// contributions. For exact K=ΣKe+PSD supports, M>=0, K>0 and physical
// station row c, Σ (c^T φ)^2/λ <= c^T K^-1 c <= Ke[j,j].
// Σγ² <= physical mass bound. Cauchy and |rho|<=1 then bound the
// total, or ANY omitted subset, of modes in 0<T<=TLD. This is NOT a
// certified omitted-force error: global PSD domination and complete
// spectral domain have not been independently established.
function specialVerticalPhysicalForceBound({profile,g,localMassUpper,fullMassUpper,localStiffnessDiagonal}){
 const need=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite;
 need([g,localMassUpper,fullMassUpper,localStiffnessDiagonal].every(finite)&&g>0&&localMassUpper>=0&&fullMassUpper>=localMassUpper&&localStiffnessDiagonal>=0,'Koşullu kuvvet üst sınırı girdisi');
 need(profile?.TLD===3&&profile.RoverI===1&&profile.D===1&&profile.damping===.05,'Düşey spektrum kapsamı');
 const p=vertical69j.parameters(profile.SDS,profile.SD1);
 need([p.TAD,p.TBD].every(v=>finite(v)&&v>0)&&Math.abs(p.TAD-profile.TAD)<=1e-12*p.TAD&&Math.abs(p.TBD-profile.TBD)<=1e-12*p.TBD&&p.TBD<=p.TLD,'Düşey spektrum köşeleri');
 const spectralVelocityFactor=g*.8*p.SDS*p.TBD/(2*Math.PI);
 const localUpper=spectralVelocityFactor*Math.sqrt(localMassUpper*localStiffnessDiagonal),fullUpper=spectralVelocityFactor*Math.sqrt(fullMassUpper*localStiffnessDiagonal);
 need([spectralVelocityFactor,localUpper,fullUpper].every(finite),'Koşullu kuvvet üst sınırı taşması');
 return {localUpper,fullUpper,spectralVelocityFactor,scope:'CONDITIONAL_IN_DOMAIN_TOTAL_AND_TAIL',omittedStationForceBoundVerified:false};
}
// A finite numerical check of the physical element operator. The global
// domination K>=TᵀKeT remains a condition, not a certified fact here.
function specialVerticalFrameDiagonal(f,op){
 const A=f.Klocal,finite=Number.isFinite;
 if(!Array.isArray(A)||A.length!==12||!A.every(row=>Array.isArray(row)&&row.length===12&&row.every(finite)))return null;
 const scale=A.map((row,i)=>Math.sqrt(Math.max(0,row[i])));
 if(A.some((row,i)=>row[i]<0||row.some((x,j)=>Math.abs(x-A[j][i])>1e-9*Math.max(1,scale[i]*scale[j],Math.abs(x),Math.abs(A[j][i])))))return null;
 if(A.some((row,i)=>!scale[i]&&row.some(x=>x!==0)))return null;
 const B=A.map((row,i)=>row.map((x,j)=>scale[i]&&scale[j]?x/(scale[i]*scale[j]):0)),active=Array.from({length:12},(_,i)=>i);
 if(B.some(row=>row.some(v=>!finite(v))))return null;
 // Symmetric pivoted Schur elimination of the scaled semidefinite matrix.
 // Floating tolerance alone is never called a rigorous PSD certificate.
 while(active.length){
  const q=active.reduce((a,b)=>B[a][a]>=B[b][b]?a:b),v=B[q][q];if(v<=1e-10){if(active.some(i=>active.some(j=>Math.abs(B[i][j])>1e-8)))return null;break}
  active.splice(active.indexOf(q),1);
  for(const i of active)for(const j of active)B[i][j]-=B[i][q]*B[q][j]/v;
 }
 for(let k=0;k<12;k++){
  const u=Array.from({length:12},(_,j)=>+(j===k)),out=op.evaluate(u)?.values?.flat();
  const local=Array.from({length:12},(_,j)=>Math.floor(k/3)===Math.floor(j/3)?f.axes[j%3][k%3]:0);
  const expect=A.map((row,i)=>row.reduce((s,x,j)=>s+x*local[j],0)*(i<6?-1:1));
  if(out?.length!==12||out.some((x,i)=>!finite(x)||Math.abs(x-expect[i])>1e-8*Math.max(1,Math.abs(x),Math.abs(expect[i]))))return null;
 }
 return A.map((row,i)=>row[i]);
}
// Interval inertia of the represented real symmetric pencil K-shift*M.
// Each arithmetic result encloses the exact operation on binary64 inputs
// using adjacent representable numbers. Scaling is a congruence by the
// represented positive stiffness/shift-aware diagonal scale. No regularization or dropping; only a strictly negative interval determinant permits a 2x2 block.
// A sign-known interval pivot certifies that elimination step; unresolved
// pivots, overflow, fill and work limits never become numerical counts.
function specialVerticalInertiaCount({K,M,shift,budget={work:0,limit:30000000},allowTwoPivot=true,pivotRatio=2,scaling="shift-aware"}={}){
 const fail=reason=>({status:'UNRESOLVED',negative:null,positive:null,intervalVerified:false,reason,work:Number.isFinite(budget?.work)?budget.work:null});
 const finite=Number.isFinite,need=(v,m)=>{if(!v)throw Error(m)};
 try{
  const n=K?.length;need(Number.isInteger(n)&&n>0&&n<=2400&&Array.isArray(K)&&Array.isArray(M)&&M.length===n,'Inertia boyut sınırı');
  need(finite(shift)&&shift>=0&&budget&&Number.isSafeInteger(budget.work)&&budget.work>=0&&Number.isSafeInteger(budget.limit)&&budget.limit>0&&budget.limit<=100000000,'Inertia kaydırma/bütçe girdisi');
  need(typeof allowTwoPivot==='boolean'&&finite(pivotRatio)&&pivotRatio>=1&&pivotRatio<=1e4&&['shift-aware','stiffness'].includes(scaling),'Inertia pivot seçenekleri');
  need(budget.work<budget.limit,'Inertia işlem bütçesi');
  const start=budget.work,spend=w=>{budget.work+=w;need(budget.work<=budget.limit,'Inertia işlem bütçesi')};
  const bits=new DataView(new ArrayBuffer(8));
  function next(x,up){
   need(finite(x),'Aralık taşması');if(x===0)return up?Number.MIN_VALUE:-Number.MIN_VALUE;
   bits.setFloat64(0,x,false);let hi=bits.getUint32(0,false),lo=bits.getUint32(4,false);
   if((x>0)===up){lo=(lo+1)>>>0;if(!lo)hi=(hi+1)>>>0}
   else{if(!lo)hi=(hi-1)>>>0;lo=(lo-1)>>>0}
   bits.setUint32(0,hi,false);bits.setUint32(4,lo,false);const y=bits.getFloat64(0,false);need(finite(y),'Aralık sınırı taşması');return y;
  }
  const zero=[0,0],exact=x=>[x,x],iszero=a=>a[0]===0&&a[1]===0;
  const enclosure=(lo,hi)=>{need(finite(lo)&&finite(hi)&&lo<=hi,'Aralık sonlu değil');return [next(lo,false),next(hi,true)]};
  const mul=(a,b)=>{if(iszero(a)||iszero(b))return zero;const p=a[0]*b[0],q=a[0]*b[1],r=a[1]*b[0],s=a[1]*b[1];return enclosure(Math.min(p,q,r,s),Math.max(p,q,r,s))};
  const square=a=>{if(iszero(a))return zero;const lo=a[0]<=0&&a[1]>=0?0:Math.min(a[0]*a[0],a[1]*a[1]),hi=Math.max(a[0]*a[0],a[1]*a[1]);return [lo===0?0:next(lo,false),next(hi,true)]};
  const add=(a,b)=>iszero(a)?b:iszero(b)?a:enclosure(a[0]+b[0],a[1]+b[1]);
  const neg=a=>[-a[1],-a[0]];
  const sub=(a,b)=>iszero(b)?a:iszero(a)?[-b[1],-b[0]]:enclosure(a[0]-b[1],a[1]-b[0]);
  const div=(a,b)=>{need(b[0]>0||b[1]<0,'Sıfırı içeren pivot');if(iszero(a))return zero;const p=a[0]/b[0],q=a[0]/b[1],r=a[1]/b[0],s=a[1]/b[1];return enclosure(Math.min(p,q,r,s),Math.max(p,q,r,s))};
  const margin=a=>a[0]>0?a[0]:a[1]<0?-a[1]:0,abs=a=>Math.max(Math.abs(a[0]),Math.abs(a[1]));
  const check=A=>{let nnz=0;for(let i=0;i<n;i++){need(A[i] instanceof Map,'Inertia seyrek satır');for(const [j,v] of A[i]){need(Number.isInteger(j)&&j>=0&&j<n&&finite(v)&&A[j] instanceof Map&&v===(A[j].get(i)??0),'Inertia simetri/sonlu değer');nnz++;need(nnz<=600000,'Inertia girdi dolgu sınırı');}}need(nnz<=600000,'Inertia girdi dolgu sınırı');spend(nnz+n)};
  check(K);check(M);
  const scale=K.map((r,i)=>{const d=r.get(i);need(finite(d)&&d>0,'Pozitif K ölçek köşegeni gerekli');const k=Math.sqrt(d),m=Math.sqrt(shift)*Math.sqrt(Math.abs(M[i].get(i)??0)),q=scaling==='shift-aware'&&finite(m)?Math.max(k,m):k;need(finite(q)&&q>0,'Inertia kongruens ölçeği');return q});
  const R=Array.from({length:n},()=>new Map()),active=new Set(Array.from({length:n},(_,i)=>i));let nnz=0,peak=0,min=Infinity,negative=0,positive=0,growth=0,singlePivots=0,doublePivots=0,minDet=Infinity;
  for(let i=0;i<n;i++)for(const j of new Set([...K[i].keys(),...M[i].keys(),i])){
   if(j<i)continue;const a=div(div(sub(exact(K[i].get(j)??0),mul(exact(shift),exact(M[i].get(j)??0))),exact(scale[i])),exact(scale[j]));
   if(i===j||!iszero(a)){R[i].set(j,a);R[j].set(i,a);nnz+=i===j?1:2;growth=Math.max(growth,abs(a))}
  }
  peak=nnz;need(nnz<=600000&&growth<=1e12,'Inertia başlangıç büyüme/dolgu sınırı');
  const write=(i,j,z)=>{
   const old=R[i].get(j);growth=Math.max(growth,abs(z));need(growth<=1e12,'Inertia aralık büyüme sınırı');
   if(i!==j&&iszero(z)){if(old){R[i].delete(j);R[j].delete(i);nnz-=2}}
   else{if(!old)nnz+=i===j?1:2;R[i].set(j,z);R[j].set(i,z)}
   need(nnz<=600000,'Inertia dolgu sınırı');peak=Math.max(peak,nnz);
  };
  const remove=p=>{for(const j of R[p].keys())if(j!==p&&R[j].delete(p))nnz--;nnz-=R[p].size;R[p].clear();active.delete(p)};
  const blockFor=(i,j)=>{
   const a=R[i].get(i)??zero,c=R[j].get(j)??zero,b=R[i].get(j)??zero,det=sub(mul(a,c),square(b));
   if(!(det[1]<0))return null;
   // An indefinite symmetric 2x2 has one positive and one negative root.
   // |lambda_min| >= |det| / ||block||_infty, with outward rounding.
   const norm=next(Math.max(next(abs(a)+abs(b),true),next(abs(c)+abs(b),true)),true);
   const m=next(-det[1]/norm,false);if(!(m>0))return null;
   const ns=[...new Set([...R[i].keys(),...R[j].keys()])].filter(k=>k!==i&&k!==j);
   const inverse=[div(c,det),div(neg(b),det),div(a,det)];
   spend(ns.length*5+1);
   const v=ns.map(k=>[R[i].get(k)??zero,R[j].get(k)??zero]);
   const f=v.map(([x,y])=>[add(mul(inverse[0],x),mul(inverse[1],y)),add(mul(inverse[1],x),mul(inverse[2],y))]);
   if(f.some(row=>row.some(z=>abs(z)>1e4)))return null;
   return {i,j,ns,v,f,m,detMargin:-det[1]};
  };
  while(active.size){
   let p=-1,degree=Infinity,best=0,fallback=-1,fd=Infinity,fm=0;
   // A small multiplier limit is a pivot-selection heuristic only. Interval
   // sign, not that limit, supplies the mathematical certificate.
   spend(active.size);
   for(const i of active){
    const a=R[i].get(i)??zero,m=margin(a),deg=R[i].size;if(!(m>0)||deg>Math.max(degree,fd))continue;
    spend(deg);let ratio=0;for(const [j,b] of R[i])if(i!==j){ratio=Math.max(ratio,abs(b)/m);if(ratio>1e4)break}
    if(ratio<=1e4&&(deg<fd||deg===fd&&m>fm)){fallback=i;fd=deg;fm=m}
    if(ratio<=(allowTwoPivot?pivotRatio:1e4)&&(deg<degree||deg===degree&&m>best)){p=i;degree=deg;best=m}
   }
   let block=null;
   if(p<0&&allowTwoPivot){
    // Only try real sparse off-diagonal pairs, using the union degree as
    // fill heuristic. An interval-singular block is never inverted.
    for(const i of active)for(const [j,b] of R[i]){
     if(j<=i||iszero(b))continue;spend(1);
     if(block&&Math.max(R[i].size,R[j].size)-2>block.ns.length)continue;
     const q=blockFor(i,j);
     if(q&&(!block||q.ns.length<block.ns.length||q.ns.length===block.ns.length&&q.m>block.m))block=q;
    }
   }
   if(block){
    const {i,j,ns,v,f,m,detMargin}=block;
    min=Math.min(min,m);minDet=Math.min(minDet,detMargin);negative++;positive++;doublePivots++;
    spend(2*ns.length*(ns.length+1)+ns.length*2);
    for(let x=0;x<ns.length;x++)for(let y=x;y<ns.length;y++){
     const a=ns[x],b=ns[y],old=R[a].get(b)??zero;
     // Each term is enclosed before summation. Intersect the two symmetric
     // evaluation paths, both enclosing the same exact Schur correction.
     const t=add(mul(f[x][0],v[y][0]),mul(f[x][1],v[y][1]));
     const u=add(mul(f[y][0],v[x][0]),mul(f[y][1],v[x][1]));
     const correction=[Math.max(t[0],u[0]),Math.min(t[1],u[1])];need(correction[0]<=correction[1],'Inertia simetrik blok aralığı');
     write(a,b,sub(old,correction));
    }
    remove(i);remove(j);continue;
   }
   if(p<0)p=fallback;
   need(p>=0,'Inertia işareti belirsiz 1×1/2×2 pivot');
   const a=R[p].get(p);min=Math.min(min,margin(a));if(a[1]<0)negative++;else positive++;singlePivots++;
   const ns=[...R[p]].filter(([j])=>j!==p);spend(ns.length*(ns.length+1)/2+ns.length);
   const factors=ns.map(([,v])=>div(v,a));
   for(let x=0;x<ns.length;x++)for(let y=x;y<ns.length;y++){
    const [i,v]=ns[x],[j,w]=ns[y],old=R[i].get(j)??zero,t=mul(factors[x],w);
    // Tighten by the independent symmetric expression. On the diagonal use
    // interval squaring; all intersections enclose the same exact result.
    const u=i===j?div(square(v),a):mul(factors[y],v),correction=[Math.max(t[0],u[0]),Math.min(t[1],u[1])];
    need(correction[0]<=correction[1],'Inertia simetrik aralık');
    write(i,j,sub(old,correction));
   }
   remove(p);
  }
  need(negative+positive===n&&singlePivots+2*doublePivots===n&&finite(min)&&min>0,'Inertia pivot sayısı');
  return {status:'INTERVAL_COUNT',negative,positive,singlePivots,doublePivots,minimumDoubleDeterminantMargin:doublePivots?minDet:null,minimumPivotMargin:min,peakEntries:peak,maxIntervalMagnitude:growth,work:budget.work-start,intervalVerified:true,scaling,pivotRatio,scope:'REPRESENTED_FLOATING_PENCIL_ONLY'};
 }catch(err){return fail(err.message)}
}
// Count at nonoverlapping brackets around the observed Ritz groups. Equal
// inertia difference certifies represented pencil multiplicity INSIDE that
// bracket, not the exact eigenvector's identity or local mechanical adequacy.
// A count at omega(TLD)^2 accounts separately for periods outside spectrum.
function specialVerticalInertiaCoverage({K,M,selected,clusters,profile,budget={work:0,limit:90000000}}={}){
 const result={status:'UNRESOLVED',scope:'REPRESENTED_GLOBAL_PENCIL_COUNTS_NOT_LOCAL_DESIGN',intervalVerified:false,designAllowed:false,clusterCompleteMultiplicityVerified:false,completeModeSetVerified:false,omittedStationForceBoundVerified:false,brackets:[]};
 try{
  if(!(profile?.TLD===3&&Array.isArray(selected)&&selected.length<=40&&Array.isArray(clusters)))throw Error('Inertia kapsam girdisi');
  const cache=new Map(),count=shift=>{if(cache.has(shift))return cache.get(shift);const r=specialVerticalInertiaCount({K,M,shift,budget});cache.set(shift,r);return r};
  const valid=r=>r.status==='INTERVAL_COUNT'&&r.intervalVerified===true;
  const stiffness=count(0);if(!valid(stiffness)||stiffness.positive!==K.length)return {...result,stiffness,reason:'Temsil edilen global K pozitifliği doğrulanamadı'};
  const cutoffLambda=(2*Math.PI/profile.TLD)**2,cutoffLow=cutoffLambda*(1-1e-12),cutoffHigh=cutoffLambda*(1+1e-12);
  // The two represented shifts deliberately enclose the mathematical 2π/TLD
  // squared (binary64 π error is much smaller than this padding).
  const cutoffA=count(cutoffLow),cutoffB=count(cutoffHigh);
  const outside=valid(cutoffA)&&valid(cutoffB)&&cutoffA.negative===cutoffB.negative?cutoffA.negative:null;
  const cutoff={lowerLambda:cutoffLow,upperLambda:cutoffHigh,lower:cutoffA,upper:cutoffB,count:outside};

  const groups=[];
  for(const h of selected){if(!(Number.isFinite(h.lambda)&&h.lambda>0&&Number.isInteger(h.mode)&&h.mode>0&&(!groups.length||h.lambda>=groups.at(-1).at(-1).lambda)))throw Error('Inertia özdeğer sırası/kimliği');const prev=groups.at(-1);if(h.clusterId&&prev?.[0].clusterId===h.clusterId)prev.push(h);else groups.push([h])}
  const seen=new Set(),seenClusters=new Set(),defs=[];let previousUpper=0;
  for(const group of groups){
   const lo=group[0].lambda,hi=group.at(-1).lambda,step=10**(Math.floor(Math.log10(lo))-4),pad=group[0].clusterId?1e-4:.002,lower=Math.floor(lo*(1-pad)/step)*step,upper=Math.ceil(hi*(1+pad)/step)*step;
   if(!(Number.isFinite(lower)&&Number.isFinite(upper)&&lower>0&&upper>lower&&lower<lo&&upper>hi&&lower>previousUpper&&new Set(group.map(h=>h.mode)).size===group.length&&group.every(h=>!seen.has(h.mode)&&h.lambda>lower&&h.lambda<upper)))throw Error('Inertia aralık ayrımı');
   previousUpper=upper;for(const h of group)seen.add(h.mode);
   if(group[0].clusterId){if(seenClusters.has(group[0].clusterId))throw Error('Inertia yinelenen küme');seenClusters.add(group[0].clusterId);const c=clusters.find(c=>c.clusterId===group[0].clusterId&&c.status==='MATCHED');if(!c||c.highModes.join()!==group.map(h=>h.mode).join())throw Error('Inertia küme kimliği')}
   defs.push({group,lower,upper});
  }
  // Before the per-bracket count, try the highest endpoint (global coverage)
  // and both endpoints of observed repeated/near groups. Budget exhaustion
  // must leave the remaining brackets explicitly unresolved.
  if(defs.length)count(defs.at(-1).upper);
  for(const {group,lower,upper} of defs.filter(q=>q.group[0].clusterId)){count(lower);count(upper)}
  for(const {group,lower,upper} of defs){
   const a=count(lower),b=count(upper),ok=valid(a)&&valid(b)&&b.negative>=a.negative,multiplicity=ok?b.negative-a.negative:null;
   result.brackets.push({modes:group.map(v=>v.mode),clusterId:group[0].clusterId??null,lowerLambda:lower,upperLambda:upper,lower:a,upper:b,expected:group.length,multiplicity,status:!ok?'UNRESOLVED':multiplicity===group.length?'MATCHED_INTERVAL_MULTIPLICITY':'MULTIPLICITY_MISMATCH',eigenvectorLocalizationVerified:false});
  }
  const checked=result.brackets.filter(b=>b.status!=='UNRESOLVED'),matched=checked.filter(b=>b.status==='MATCHED_INTERVAL_MULTIPLICITY'),last=result.brackets.at(-1);
  // Count only completely in-domain observed brackets toward in-domain total.
  // If a bracket straddles the cutoff, do not infer a per-mode in-domain count.
  const straddles=result.brackets.some(b=>b.lowerLambda<=cutoffHigh&&b.upperLambda>=cutoffLow);
  const representedBelowLast=last&&valid(last.upper)?last.upper.negative:null;
  const countedObserved=result.brackets.reduce((n,b)=>n+(b.status==='MATCHED_INTERVAL_MULTIPLICITY'&&b.lowerLambda>cutoffHigh?b.multiplicity:0),0);
  const inDomainThroughLast=!straddles&&outside!==null&&representedBelowLast!==null&&last.upperLambda>=cutoffHigh?representedBelowLast-outside:null;
  const omitted=inDomainThroughLast!==null&&matched.length===result.brackets.length?inDomainThroughLast-countedObserved:null;
  // Consecutive observed brackets are disjoint. Even when the last
  // boundary is unresolved, a verified pair of gap endpoints gives the
  // exact number of represented finite roots OUTSIDE observed intervals
  // in that gap. These counts are not eigenvector localization.
  const gaps=[];let priorUpper=cutoffHigh,priorCount=cutoffB;
  for(const b of result.brackets){
   if(b.lowerLambda>Math.max(priorUpper,cutoffHigh)){
    const lo=Math.max(priorUpper,cutoffHigh),a=lo===cutoffHigh?cutoffB:priorCount,c=b.lower;
    if(valid(a)&&valid(c)&&c.negative<a.negative)throw Error('Inertia boşluk sayım sırası');
    const ok=valid(a)&&valid(c);
    gaps.push({lowerLambda:lo,upperLambda:b.lowerLambda,lowerNegative:valid(a)?a.negative:null,upperNegative:valid(c)?c.negative:null,multiplicity:ok?c.negative-a.negative:null,status:ok?'INTERVAL_GAP_COUNT':'UNRESOLVED'});
   }
   priorUpper=b.upperLambda;priorCount=b.upper;
  }
  const countedGaps=gaps.filter(g=>g.status==='INTERVAL_GAP_COUNT');
  const minimumEigenvaluesInVerifiedGaps=countedGaps.length?countedGaps.reduce((s,g)=>s+g.multiplicity,0):null;
  const successful=[...cache.entries()].filter(([shift,r])=>valid(r)).sort((a,b)=>a[0]-b[0]);
  for(let i=1;i<successful.length;i++)if(successful[i][1].negative<successful[i-1][1].negative)throw Error('Inertia bağımsız sayım sırası');
  const largest=successful.filter(([shift])=>last&&shift>cutoffHigh&&shift<=last.upperLambda).at(-1);
  const largestVerifiedCheckpoint=largest?{lambda:largest[0],negative:largest[1].negative,inDomain:outside!==null?largest[1].negative-outside:null}:null;
  const certifiedDoublePivots=successful.reduce((n,[,r])=>n+r.doublePivots,0),certifiedDoublePivotShifts=successful.filter(([,r])=>r.doublePivots>0).length;
  const minimumUnrepresentedByModeCount=inDomainThroughLast===null?null:Math.max(0,inDomainThroughLast-selected.length);
  if(omitted!==null&&omitted<0)throw Error('Inertia toplam sayım uyuşmazlığı');
  return {...result,status:result.brackets.length&&matched.length===result.brackets.length&&outside!==null?'OBSERVED_INTERVAL_COUNTS_MATCHED':checked.length?'PARTIAL_INTERVAL_COUNTS':'UNRESOLVED',stiffness,cutoffLambda,cutoff,outsideSpectrumLongPeriodCount:outside,representationCountThroughHighestBracket:representedBelowLast,inDomainCountThroughHighestBracket:inDomainThroughLast,observedModeCountInDomainBrackets:countedObserved,unrepresentedInDomainThroughHighestBracket:omitted,minimumUnrepresentedByModeCount,gaps,minimumEigenvaluesInVerifiedGaps,largestVerifiedCheckpoint,certifiedDoublePivots,certifiedDoublePivotShifts,matchedBracketCount:matched.length,checkedBracketCount:checked.length,intervalVerified:checked.length>0,work:budget.work,reason:matched.length===result.brackets.length?null:'Bazı özdeğer aralıkları eşleşmedi veya sayım belirsiz.'};
 }catch(err){return {...result,reason:err.message}}
}
function specialVerticalModeDiagnostic({d,local,profile,g,parts,operator,solveRitz,massBound,maxCount=32}={}){
 const locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false,normVerified:false,verticalSpecialModalVerified:false,localAdequacyConfirmed:false,combinedContactVerified:false,simultaneousVector:false};
 const result={...locks,status:'BLOCKED',modes:[],records:[],excluded:[],scope:'Yerel komşuluk düşey kütle uyarısına özel iki Ritz aramasında eşleşmiş ve yeniden denetlenmiş global özmodlar ve gözlenen özuzaylar. Sınır rijitliği mevcut G+Q teğetinden gelir; tam yerel mod kapsamı, özdeğer çokluğunun eksiksizliği, kalan mod kuvvetleri ve normatif yeterlilik doğrulanmadı.'};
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
  const fLocal=new Float64Array(n),fFull=new Float64Array(n);let physicalUpper=0,fullPhysicalUpper=0,work=0;
  for(let i=0;i<N;i++){
   const a=mass[i],b=local.mass[i],row=T[i];
   need(finite(a)&&finite(b)&&a>=0&&b>=0&&b<=a*(1+1e-8)&&[-1,0,1,2].includes(axes[i])&&Array.isArray(row)&&new Map(row).size===row.length,'Kütle/DOF aidiyeti');
   need(row.every(([j,c])=>Number.isInteger(j)&&j>=0&&j<n&&finite(c)),'MPC satırı');work+=row.length**2+1;need(work<=20000000,'Dönüşüm işlem sınırı');
   if(!a)continue;
   if(axes[i]===2){physicalUpper+=b*b/a;fullPhysicalUpper+=a;}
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
  const matched=specialVerticalClusterMatches({low,high,limits,TLD:profile.TLD,dot,localMassUpper:physicalUpper,fullMassUpper:fullPhysicalUpper});
  const selected=matched.matches.map(h=>({...h,SaG:vertical69j.ordinate(profile,h.periodS)})),{excluded,clusters}=matched;
  const inertia=specialVerticalInertiaCoverage({K,M,selected,clusters,profile});
  const capturedMassT=selected.reduce((s,v)=>s+v.gammaLocal*v.gammaLocal,0);
  need(capturedMassT<=estimate*(1+1e-5)+1e-10,'Eşleşmiş katılım kütlesi aşımı');
  const common={...result,lowCount,highCount:maxCount,lowReturned:low.length,highReturned:high.length,limits,excluded,clusters,inertia,matchedClusterCount:clusters.filter(c=>c.status==='MATCHED').length,clusterCompleteMultiplicityVerified:false,capturedMassT,constrainedMassEstimateT:estimate,retainedLocalMassRatio:capturedMassT/estimate,omittedMassEstimateT:Math.max(0,estimate-capturedMassT),massSolveResidual:exactResidual,massSolveIterations:iterations,completeModeSetVerified:false,omittedStationForceBoundVerified:false,physicalLocalMassUpperT:physicalUpper,physicalFullMassUpperT:fullPhysicalUpper,conditionalForceBoundScope:'Yalnız spektrum alanındaki toplam veya kalan herhangi bir mod altkümesi için koşullu, geniş üst sınır; fiziksel PSD eleman ve toplam rijitlik üstünlüğü gerekir. Yaklaşık Ritz payı çıkarılmaz.'};
  if(!selected.length)return {...common,status:'NO_STABLE_RITZ_MODES',reason:'İki aramada yakınsamış tekil mod veya bütün gözlenen özuzay eşleşmesi bulunamadı.'};
  const correlation=selected.map(a=>selected.map(b=>spectrum63gRho(a.periodS,b.periodS))),Mids=new Set();
  for(const h of selected)h.full=T.map(row=>row.reduce((s,[j,c])=>s+c*h.v[j],0));
  need(Array.isArray(parts)&&parts.length>0&&parts.length*selected.length*12<=100000,'Aday çubuk kaynak sınırı');
  const records=parts.map(f=>{
   need(typeof f.id==='string'&&!Mids.has(f.id)&&f.kind==='frame'&&Array.isArray(f.dofs)&&f.dofs.length===12&&new Set(f.dofs).size===12&&f.dofs.every(i=>Number.isInteger(i)&&i>=1&&i<=N),'Aday çubuk kimliği');Mids.add(f.id);
   const op=operator(f),xyz=[f.from,f.to];need(op.order?.join()===['N','Vy','Vz','T','My','Mz'].join()&&op.units?.join()===['kN','kN','kN','kNm','kNm','kNm'].join()&&op.stations?.length===2&&op.stations.every((s,i)=>s.at===['I','J'][i]&&s.xyzM?.length===3&&s.xyzM.every((v,k)=>close(v,xyz[i]?.[k],1e-9)))&&op.axes?.length===3&&op.axes.every((row,i)=>row.length===3&&row.every((v,k)=>close(v,f.axes?.[i]?.[k],1e-9))),'Çubuk eksen/istasyon kapsamı');
   let stiffnessDiagonal=null;try{stiffnessDiagonal=specialVerticalFrameDiagonal(f,op)}catch(_){/* optional bound unavailable */}
   const modal=selected.map(v=>op.evaluate(f.dofs.map(i=>v.full[i-1])).values);need(modal.every(v=>v?.length===2&&v.every(a=>a.length===6&&a.every(finite))),'İşaretli modal uçlar');
   return {id:f.id,element:f.element,parent:f.parent??f.id,order:op.order,units:op.units,stations:op.stations.map((s,i)=>({...s,components:op.order.map((key,k)=>{
    const localVectors=selected.map((v,j)=>modal[j][i][k]*v.gammaLocal*v.SaG*g/v.lambda),fullVectors=selected.map((v,j)=>modal[j][i][k]*v.gammaFull*v.SaG*g/v.lambda);
    need(localVectors.every(finite)&&fullVectors.every(finite),'Spektral kuvvet taşması');
    const localCqc=spectrum63gCombine(localVectors,correlation).cqc,fullCqc=spectrum63gCombine(fullVectors,correlation).cqc;
    need([localCqc,fullCqc].every(v=>finite(v)&&v>=0),'CQC büyüklüğü');
    let conditionalForceBound=null;
    if(stiffnessDiagonal){try{const b=specialVerticalPhysicalForceBound({profile,g,localMassUpper:physicalUpper,fullMassUpper:fullPhysicalUpper,localStiffnessDiagonal:stiffnessDiagonal[i*6+k]});if(localCqc<=b.localUpper+1e-7*Math.max(1,b.localUpper)&&fullCqc<=b.fullUpper+1e-7*Math.max(1,b.fullUpper))conditionalForceBound={...b,localStiffnessDiagonal:stiffnessDiagonal[i*6+k],retainedCqcWithinConditionalBound:true};}catch(_){/* optional bound unavailable */}}
    return {key,unit:op.units[k],localVectors,fullVectors,localCqc,fullCqc,conditionalForceBound};
   })}))};
  });
  return {...common,status:'MATCHED_RITZ_PARTIAL_SPECTRUM',modes:selected.map(({v,vm,full,...m})=>m),correlation,records};
 }catch(err){return {...result,reason:err.message}}
}
