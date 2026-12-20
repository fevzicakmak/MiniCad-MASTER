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
function specialVerticalModeDiagnostic({d,local,profile,g,parts,operator,solveRitz,massBound,solveGlobal,maxCount=32}={}){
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
  // Retain checked vectors only inside this invocation. Recompute a single
  // locked diagnostic across compatible Ritz and recovered gap eigenvectors.
  // The original partial combination bridge remains unchanged.
  const recoveredVectors=[];
  const gapPlan=specialVerticalGapPlan({inertia,dimension:n,maxModes:40});
  let gapRecovery={...locks,status:'NOT_REQUESTED',recoveredCount:0,recoveredGapCount:0,gaps:[],completeModeSetVerified:false,omittedStationForceBoundVerified:false,eigenvectorLocalizationVerified:false,clusterCompleteMultiplicityVerified:false};
  if(gapPlan.status==='GAP_PREFIX_SEARCH_PLANNED'&&typeof solveGlobal==='function'){
   try{
    const a=solveGlobal(d,gapPlan.lowCount),b=solveGlobal(d,gapPlan.highCount);
    gapRecovery=specialVerticalGapRecovery({plan:gapPlan,d,K,M,fLocal,fFull,low:a,high:b,profile,g,physicalUpper,fullPhysicalUpper,selected,parts,operator,onMatched:group=>recoveredVectors.push(...group)});
   }catch(err){gapRecovery={...gapRecovery,status:'BLOCKED',reason:err.message}}
  }else if(gapPlan.status==='GAP_PREFIX_SEARCH_PLANNED')gapRecovery={...gapRecovery,status:'BLOCKED',reason:'Bağımsız global mod araması sağlanmadı.'};
  else gapRecovery={...gapRecovery,status:gapPlan.status,reason:gapPlan.reason??null};

  const capturedMassT=selected.reduce((s,v)=>s+v.gammaLocal*v.gammaLocal,0);
  need(capturedMassT<=estimate*(1+1e-5)+1e-10,'Eşleşmiş katılım kütlesi aşımı');
  const unified=['MATCHED_GAP_MODES_DIAGNOSTIC','NO_VERIFIED_GAPS'].includes(gapRecovery.status)&&selected.length?specialVerticalUnifiedDiagnostic({d,K,M,fLocal,fFull,selected,recovered:recoveredVectors,recovery:gapRecovery,profile,g,physicalUpper,fullPhysicalUpper,localEstimate:estimate,parts,operator}):{...locks,status:'NOT_AVAILABLE',reason:gapRecovery.reason??gapRecovery.status,completeModeSetVerified:false,omittedStationForceBoundVerified:false};
  if(unified.status==='UNIFIED_PARTIAL_SPECTRUM_DIAGNOSTIC')unified.coverage=specialVerticalUnifiedCoverage({K,M,profile,g,inertia,recovery:gapRecovery,unified,parts,operator,physicalUpper,fullPhysicalUpper});
  const common={...result,unified,lowCount,highCount:maxCount,lowReturned:low.length,highReturned:high.length,limits,excluded,clusters,inertia,gapPlan,gapRecovery,matchedClusterCount:clusters.filter(c=>c.status==='MATCHED').length,clusterCompleteMultiplicityVerified:false,capturedMassT,constrainedMassEstimateT:estimate,retainedLocalMassRatio:capturedMassT/estimate,omittedMassEstimateT:Math.max(0,estimate-capturedMassT),massSolveResidual:exactResidual,massSolveIterations:iterations,completeModeSetVerified:false,omittedStationForceBoundVerified:false,physicalLocalMassUpperT:physicalUpper,physicalFullMassUpperT:fullPhysicalUpper,conditionalForceBoundScope:'Yalnız spektrum alanındaki toplam veya kalan herhangi bir mod altkümesi için koşullu, geniş üst sınır; fiziksel PSD eleman ve toplam rijitlik üstünlüğü gerekir. Yaklaşık Ritz payı çıkarılmaz.'};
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
// Special vertical modal candidate statics: solve the two distinct 4.11/4.12
// STATIC baselines on the original mesh, without approximate EZ=2*SDS*G/3.
// The ±0.3 coefficients are retained metadata for a later conditional
// component computation; neither horizontal nor vertical earthquake load is
// included here. Equal contact tangent masks do not prove combined contact.
function specialVerticalStaticBaselines({r,p,raw,source,o,base,owners,req,requirement,locks,matches,contactPattern,prepareEffectBatch}={}){
 const safeLocks={...Object.fromEntries(Object.keys(locks??{}).map(k=>[k,false])),designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false,normVerified:false,verticalSpecialModalVerified:false,localAdequacyConfirmed:false,combinedContactVerified:false,simultaneousVector:false,normativeCombinationVerified:false};
 const identity={modelHash:req?.modelHash??null,inputHash:req?.inputHash??null,optionHash:req?.optionHash??null};
 const result={...safeLocks,...identity,status:'NOT_REQUESTED',cases:[],matchedCaseCount:0,approximateVerticalApplied:false,verticalMethod:'SPECIAL_MODAL_STATIC_BASELINES',scope:'Yalnız 4.11 için G+Q+0,2S ve 4.12 için 0,9G+H ayrı işaretli statik çözümü. Düşey ve yatay deprem eklenmedi; normatif birleşim, yerel mod yeterliliği, birleşik temas ve tasarım doğrulanmadı.'};
 const need=(ok,message)=>{if(!ok)throw Error(message)},finite=Number.isFinite,close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
 const vector=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(finite),equal=(a,b,t=1e-8)=>vector(a,b?.length)&&vector(b,b.length)&&a.every((v,i)=>close(v,b[i],t));
 const errorOK=v=>finite(v)&&v>=0&&v<1e-7,legacyLock=v=>['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed'].every(k=>v?.[k]===false);
 const weightsEqual=(a,b)=>!!a&&Object.keys(a).length===Object.keys(b).length&&Object.entries(b).every(([k,v])=>a[k]===v);
 const text=v=>typeof v==='string'&&v.trim().length>0&&v.trim().length<=300;
 const high=['1','1a','2','2a'],permitted=[...high,'3','3a','4','4a'];
 try{
  const q=o?.effects;
  if(q==null)return result;
  need(permitted.includes(q.dts),'Geçerli DTS beyanı gerekli');
  if(!high.includes(q.dts))return result;
  need(locks&&Object.keys(locks).length>0&&Object.values(locks).every(v=>v===false)&&Object.values(identity).every(v=>typeof v==='string'&&v.trim())&&typeof matches==='function'&&typeof contactPattern==='function'&&typeof prepareEffectBatch==='function','Özel düşey statik güvenlik/kimlik');
  need(req.optionHash===hash65a(center65a.canonical(o)),'Özel düşey statik seçenek kimliği güncelliğini yitirdi');
  need(q.confirm===true&&q.separateFromGravity===true&&text(q.verticalSource)&&text(q.snowSource)&&text(q.earthSource),'DTS/ayrı beyanlı S/H kaynakları gerekli');
  need(matches(requirement,req)&&Object.keys(locks).every(k=>requirement?.[k]===false)&&requirement.dts===q.dts&&requirement.approximationBlocked===true&&requirement.canApplyApproximation===false&&Number.isInteger(requirement.candidateCount)&&requirement.candidateCount>=0&&Array.isArray(requirement.candidates)&&requirement.candidates.length===requirement.candidateCount&&['SPECIAL_VERTICAL_MODAL_CANDIDATES','SPECIAL_VERTICAL_SCOPE_UNRESOLVED'].includes(requirement.status),'Özel düşey kapsam/kimlik veya yaklaşık yöntem engeli eksik');
  if(requirement.candidateCount===0)return {...result,reason:'Özel düşey geometrik aday bulunmadı; kapsamın yokluğu doğrulanmadı.'};
  need(requirement.status==='SPECIAL_VERTICAL_MODAL_CANDIDATES','Özel düşey aday tanısı gerekli');
  const N=p?.m?.n;
  need(Number.isInteger(N)&&N>0&&N<=30000&&Array.isArray(p.els)&&p.els.length>0&&Array.isArray(raw)&&raw.length>0&&Array.isArray(owners)&&owners.length>0&&r?.classes&&typeof r.id==='string'&&r.id.length&&finite(r.mass?.gravity)&&r.mass.gravity>0,'Özgün fiziksel ağ gerekli');
  need(['realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed'].every(k=>r[k]===false&&p.m[k]===false),'Kilitli özgün ağ gerekli');
  const ownerMap=new Map(owners.map(v=>[v.key,v])),classes=['column','beam','slab','wall','basementWall','raft'];
  need(ownerMap.size===owners.length&&Object.keys(r.classes).length===owners.length&&owners.every(v=>typeof v.key==='string'&&classes.includes(r.classes[v.key]))&&requirement.candidates.every(v=>ownerMap.has(v.element)&&['beam','column'].includes(r.classes[v.element])),'Fiziksel kaynak sınıf/aday kapsamı gerekli');
  const expectedSnow=owners.filter(v=>r.classes[v.key]==='slab').map(v=>v.key),expectedEarth=owners.filter(v=>['wall','basementWall'].includes(r.classes[v.key])).map(v=>v.key);
  const sameKeys=(list,expected)=>Array.isArray(list)&&list.length===expected.length&&new Set(list.map(v=>v?.element)).size===expected.length&&expected.every(id=>list.some(v=>v?.element===id));
  need(expectedSnow.length>0&&sameKeys(q.snow,expectedSnow)&&sameKeys(q.earth,expectedEarth)&&q.snow.every(v=>finite(v.pressureKNm2)&&v.pressureKNm2>=0)&&q.earth.every(v=>finite(v.hx)&&finite(v.hy)),'Her döşeme/perde için açık S/H (sıfır dahil) gerekli');
  const loads=[...q.snow.map(v=>({element:v.element,kind:'S',q:[0,0,-v.pressureKNm2]})),...q.earth.map(v=>({element:v.element,kind:'H',q:[v.hx,v.hy,0]}))],byLoad=new Map(loads.map(v=>[v.element,v]));
  need(loads.length<=600&&byLoad.size===loads.length,'Tekil S/H yük kapsamı');
  const byRaw=new Map(raw.map(f=>[f.id,f])),byPart=new Map(p.els.map(f=>[f.id,f]));
  need(byRaw.size===raw.length&&byPart.size===p.els.length&&p.els.every(f=>{
   const z=byRaw.get(f.parent??f.id);
   return typeof f.id==='string'&&ownerMap.has(f.element)&&z?.element===f.element&&z.kind===f.kind&&['frame','shell'].includes(f.kind)&&Array.isArray(f.dofs)&&f.dofs.length===(f.kind==='frame'?12:18)&&new Set(f.dofs).size===f.dofs.length&&f.dofs.every(i=>Number.isInteger(i)&&i>0&&i<=N);
  }),'Özgün fiziksel parça/DOF kapsamı');
  const validateParts=sol=>{
   need(Array.isArray(sol.frames)&&Array.isArray(sol.shells)&&sol.frames.length+sol.shells.length===p.els.length,'Statik parça kapsamı');
   const rows=new Map([...sol.frames,...sol.shells].map(v=>[v.id,v]));
   need(rows.size===p.els.length,'Statik parça kimliği');
   for(const [id,f] of byPart){const z=rows.get(id);need(z?.element===f.element,'Statik kaynak eleman kimliği');
    if(f.kind==='frame')need(vector(z.I,6)&&vector(z.J,6)&&finite(f.lengthM)&&f.lengthM>0&&close(z.sectionLoad?.lengthM,f.lengthM)&&errorOK(z.sectionLoad?.endError),'Statik işaretli çubuk ucu');
    else need(z.stations?.length===3&&z.stations.every((v,i)=>v.at===i+1&&vector(v.values,8)),'Statik kabuk Gauss istasyonu');
   }
  };
  // Recompute all uniform S/H nodal forces independently from the actual
  // triangles. This excludes replay of a different weighted static case,
  // even if a stale response supplied forged weight and contact metadata.
  const S=Array(N).fill(0),H=Array(N).fill(0),used=new Set(),partCounts=new Map(),areaByOwner=new Map();
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],difference=(a,b)=>a.map((v,i)=>v-b[i]);
  for(const f of p.els){
   const l=byLoad.get(f.element);if(!l)continue;
   need(f.kind==='shell'&&Array.isArray(f.xyz)&&f.xyz.length===3&&f.xyz.every(v=>vector(v,3)),'S/H fiziksel üçgen kapsamı');
   const xyz=f.xyz.map(v=>v.map(x=>x/100)),normal=cross(difference(xyz[1],xyz[0]),difference(xyz[2],xyz[0])),len=Math.hypot(...normal),area=len/2;
   need(finite(area)&&area>0,'S/H fiziksel üçgen alanı');
   const unit=normal.map(v=>v/len);
   need(l.kind==='S'?Math.abs(unit[2])>1-1e-9&&l.q[2]<=0:Math.abs(unit[2])<1e-9&&Math.hypot(...cross(unit,l.q))<=1e-8*Math.max(1,Math.hypot(...l.q)),'S/H kaynak geometri/yön');
   const dest=l.kind==='S'?S:H;
   for(let i=0;i<18;i+=6)for(let k=0;k<3;k++)dest[f.dofs[i+k]-1]+=area*l.q[k]/3;
   used.add(f.element);partCounts.set(f.element,(partCounts.get(f.element)??0)+1);areaByOwner.set(f.element,(areaByOwner.get(f.element)??0)+area);
  }
  need(used.size===byLoad.size&&S.every(finite)&&H.every(finite),'S/H kaynak yük montajı');
  const nodes=p.m.nodes,seenDofs=new Set();
  need(Array.isArray(nodes)&&nodes.length*6===N&&nodes.every(v=>vector(v.xyzM,3)&&Array.isArray(v.dofs)&&v.dofs.length===6&&v.dofs.every(i=>{if(!Number.isInteger(i)||i<=0||i>N||seenDofs.has(i))return false;seenDofs.add(i);return true}))&&seenDofs.size===N,'Fiziksel düğüm/DOF kapsamı');
  const resultant=F=>{const z=Array(6).fill(0);for(const node of nodes){const u=node.dofs.map(i=>F[i-1]),m=cross(node.xyzM,u.slice(0,3));for(let i=0;i<3;i++){z[i]+=u[i];z[i+3]+=m[i]+u[i+3]}}return z};
  need(vector(p.m.F?.G,N)&&vector(p.m.F?.Q,N),'G/Q özgün ağ yük vektörleri');
  const {G,Q}=p.m.F,gres=resultant(G),qres=resultant(Q),sres=resultant(S),hres=resultant(H);
  need(legacyLock(base)&&base.scope==='LIVE_REFERENCE_GRAVITY_DIAGNOSTIC'&&base.model===r.id&&base.modelHash===req.modelHash&&base.inputHash===req.inputHash&&(base.optionHash==null||base.optionHash===req.optionHash)&&weightsEqual(base.weights,{G:1,Q:1})&&errorOK(base.equilibriumError)&&errorOK(base.assemblyResidual)&&errorOK(base.nodalAudit?.maxRelativeResidual)&&errorOK(base.globalAudit?.maxRelativeResidual)&&errorOK(base.globalAudit?.maxSourceRelativeResidual)&&vector(base.displacements,N)&&equal(base.appliedLoadVector,G.map((v,i)=>v+Q[i])),'Aynı dengeli işaretli G+Q tabanı gerekli');
  validateParts(base);
  const pattern=contactPattern(base,N),rBase=r.solutions?.find(v=>v.name==='G+Q');
  need(Array.isArray(rBase?.contacts)&&typeof pattern?.hash==='string'&&pattern.hash.length>0&&contactPattern({contacts:rBase.contacts,contactActiveDofs:rBase.contacts.filter(v=>v.state==='COMPRESSION').map(v=>v.dof)},N).hash===pattern.hash,'Modal G+Q temas teğeti farklı');
  const sm=p.snowMass,g=r.mass.gravity;
  need(sm&&sm.factor===.3&&finite(sm.totalSnowKN)&&sm.totalSnowKN>=0&&close(sm.totalSnowKN,-sres[2])&&finite(sm.totalMassT)&&sm.totalMassT>=0&&close(sm.totalMassT,.3*sm.totalSnowKN/g)&&finite(sm.beforeMassT)&&sm.beforeMassT>=0&&finite(sm.afterMassT)&&close(sm.afterMassT,sm.beforeMassT+sm.totalMassT)&&vector(sm.added,N)&&nodes.every(v=>v.dofs.every((id,k)=>close(sm.added[id-1],k<3?-.3*S[v.dofs[2]-1]/g:0))),'Statik S ve %30 modal kar kütlesi kapanışı');
  const batch=prepareEffectBatch(r,source,p,loads),audit=batch?.audit;
  need(typeof batch?.solve==='function'&&Array.isArray(audit?.entries)&&audit.entries.length===loads.length&&new Set(audit.entries.map(v=>v.element)).size===loads.length&&equal(audit.G,gres)&&equal(audit.Q,qres)&&equal(audit.resultS,sres)&&equal(audit.resultH,hres)&&audit.entries.every(v=>{
   const l=byLoad.get(v.element);return l&&v.kind===l.kind&&equal(v.q,l.q)&&finite(v.areaM2)&&v.areaM2>0&&close(v.areaM2,areaByOwner.get(v.element))&&v.parts===partCounts.get(v.element)&&vector(v.resultant,6);
  }),'Ek statik S/H özgün kaynak denetimi');
  for(const [kind,sum] of [['S',sres],['H',hres]])need(equal(audit.entries.filter(v=>v.kind===kind).reduce((a,v)=>a.map((x,i)=>x+v.resultant[i]),Array(6).fill(0)),sum),'Ek yük kaynak bileşkesi');
  const specs=[
   {id:'GQ_S',equation:'4.11',label:'G + Q + 0,2S',weights:{G:1,Q:1,S:.2,H:0},verticalSign:.3,missingTerms:['E_H','+0.3E_Z']},
   {id:'G09_H',equation:'4.12',label:'0,9G + H',weights:{G:.9,Q:0,S:0,H:1},verticalSign:-.3,missingTerms:['E_H','-0.3E_Z']}
  ];
  const cases=specs.map(c=>{
   let sol;try{
    sol=batch.solve(c.weights);
    const w=c.weights,F=G.map((v,i)=>w.G*v+w.Q*Q[i]+w.S*S[i]+w.H*H[i]),expectedResultant=resultant(F);
    need(legacyLock(sol)&&sol.scope==='LIVE_ADDITIONAL_EFFECTS_STATIC_DIAGNOSTIC'&&sol.model===r.id&&weightsEqual(sol.weights,w)&&errorOK(sol.equilibriumError)&&errorOK(sol.assemblyResidual)&&errorOK(sol.nodalAudit?.maxRelativeResidual)&&errorOK(sol.globalAudit?.maxRelativeResidual)&&errorOK(sol.globalAudit?.maxSourceRelativeResidual)&&vector(sol.displacements,N)&&vector(sol.constraintReactions,N)&&equal(sol.appliedLoadVector,F)&&equal(sol.globalAudit.applied,expectedResultant)&&sol.sourceAudit===audit,'Özel düşey ayrı statik durum ağırlık/yük/denge kimliği');
    need(['frame','shell','point','horizontal','contact','constraint','residual','relative'].every(k=>vector(sol.nodalAudit[k],N))&&['applied','horizontal','vertical','constraint','support','residual','relative','sourceResidual','sourceRelative'].every(k=>vector(sol.globalAudit[k],6)),'Tam statik denge vektörü gerekli');
    validateParts(sol);
   }catch(err){return {...safeLocks,...identity,...c,status:'BLOCKED',reason:err.message,staticResult:null}}
   let matched=false,contactHash=null,reason=null;
   try{const got=contactPattern(sol,N);contactHash=got.hash;matched=contactHash===pattern.hash;if(!matched)reason='Ayrı statik durumun temas teğeti modal G+Q durumundan farklı'}catch(err){reason=err.message}
   return {...safeLocks,...identity,...c,status:matched?'STATIC_EFFECTS_CONTACT_MATCHED':'STATIC_EFFECTS_CONTACT_UNMATCHED',reason,contactHash,activeContacts:Array.isArray(sol.contactActiveDofs)?sol.contactActiveDofs.length:null,
    staticResult:{...safeLocks,...identity,scope:sol.scope,weights:{...sol.weights},model:sol.model,frames:sol.frames,shells:sol.shells,displacements:sol.displacements,appliedLoadVector:sol.appliedLoadVector,constraintReactions:sol.constraintReactions,solverStats:sol.solverStats,contactActiveDofs:sol.contactActiveDofs,contacts:sol.contacts,contactHash,open:sol.open,equilibriumError:sol.equilibriumError,nodalError:sol.nodalAudit.maxRelativeResidual,nodalAudit:sol.nodalAudit,globalAudit:sol.globalAudit,assemblyResidual:sol.assemblyResidual,approximateVerticalApplied:false}};
  });
  return {...result,status:cases.some(v=>v.staticResult)?'SPECIAL_VERTICAL_STATIC_BASELINES':'BLOCKED',cases,matchedCaseCount:cases.filter(v=>v.status==='STATIC_EFFECTS_CONTACT_MATCHED').length,sourceAudit:audit,contactHash:pattern.hash,snowMassFactor:sm.factor,snowMassT:sm.totalMassT,dts:q.dts,profile:q};
 }catch(err){return {...result,status:'BLOCKED',reason:err.message}}
}
// Conditional one-component candidates from SAME-contact static S/H cases and
// independently matched targeted global Ritz modes. No summing systems, no
// local excitation addition, no elastic-to-design force transfer.
function specialVerticalCombinationCandidates({special,staticBaselines,actions,combinations,scaled,req,locks,matches,contactPattern,componentCandidates}={}){
 const requiredLocks=['realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','fullShiftAuthorized','adequacyConfirmed','designAllowed','normVerified'];
 const diagnosticLocks={...Object.fromEntries(requiredLocks.map(k=>[k,false])),verticalSpecialModalVerified:false,localAdequacyConfirmed:false,combinedContactVerified:false,simultaneousVector:false,completeModeSetVerified:false,omittedStationForceBoundVerified:false,verticalEarthquakeVerified:false,designSpectrumVerified:false,designScaleVerified:false,normativeCombinationVerified:false,scaleApplied:false,reductionApplied:false};
 const result={...req,...diagnosticLocks,status:'BLOCKED',systems:[],cases:[],candidateCount:0,matchedCaseCount:0,scaledStatus:scaled?.status&&scaled.status!=='NOT_REQUESTED'?'NOT_APPLIED_UNVERIFIED_BRANCH':'NOT_REQUESTED',scope:'Aynı statik temas teğeti ve fiziksel istasyonda ayrı sistemin hedeflenmiş, eşleşmiş global Ritz modlarıyla azaltılmamış X/Y/Z tek bileşen adayları. Başka sistemler, yerel uyarı payı ve eski tutulan modlar eklenmez. Ölçek/azaltma, tam dışmerkezlik, atlanan modlar, birleşik temas ve normatif tasarım doğrulanmadı.'};
 if(special?.status==='NOT_REQUESTED')return {...result,status:'NOT_REQUESTED'};
 const need=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,
   close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),
   equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]),
   coords=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===3&&b.length===3&&a.every((v,i)=>close(v,b[i],1e-9)),
   str=v=>typeof v==='string'&&v.length>0,
   hashes=['modelHash','inputHash','optionHash'];
 const lockKeys=()=>Object.keys(locks);
 const locked=v=>v&&lockKeys().every(k=>v[k]===false)&&Object.keys(diagnosticLocks).every(k=>!(k in v)||v[k]===false);
 const identity=v=>v&&matches(v,req)&&hashes.every(k=>v[k]===req[k]);
 const coreTargetLocks=['realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','designAllowed','normVerified','combinationTransferAllowed','verticalSpecialModalVerified','localAdequacyConfirmed','combinedContactVerified','simultaneousVector','completeModeSetVerified','omittedStationForceBoundVerified'];
 const targetLocked=v=>v&&coreTargetLocks.every(k=>v[k]===false)&&lockKeys().every(k=>!(k in v)||v[k]===false)&&Object.keys(diagnosticLocks).every(k=>!(k in v)||v[k]===false);
 const residual=v=>finite(v)&&v>=0&&v<1e-7;
 const expectedCases=[
  {id:'GQ_S',weights:{G:1,Q:1,S:.2,H:0},verticalSign:.3},
  {id:'G09_H',weights:{G:.9,Q:0,S:0,H:1},verticalSign:-.3}
 ];
 const weightsEqual=(v,w)=>v&&Object.keys(w).every(k=>v[k]===w[k])&&Object.keys(v).length===Object.keys(w).length;
 const frameOrder=['N','Vy','Vz','T','My','Mz'],frameUnits=['kN','kN','kN','kNm','kNm','kNm'];
 const horizontalCases=['X','Y'].flatMap(main=>[-1,1].flatMap(sx=>[-1,1].map(sy=>({id:main+(sx>0?'+':'-')+(sy>0?'+':'-'),cx:(main==='X'?1:.3)*sx,cy:(main==='Y'?1:.3)*sy}))));
 const correlation=(C,periods,maxCount)=>{
  need(Array.isArray(periods)&&periods.length>0&&periods.length<=maxCount&&periods.every(v=>finite(v)&&v>0)&&Array.isArray(C)&&C.length===periods.length&&C.every(r=>Array.isArray(r)&&r.length===periods.length),'Modal periyot/korelasyon boyutu');
  const rebuilt=periods.map(a=>periods.map(b=>spectrum63gRho(a,b)));
  need(C.every((r,i)=>r.every((v,j)=>finite(v)&&v>=0&&v<=1+1e-8&&close(v,rebuilt[i][j],1e-10))),'Modal CQC korelasyonu uyuşmuyor');
  return rebuilt;
 };
 const cqc=(v,C,reported)=>{
  need(Array.isArray(v)&&v.length===C.length&&v.every(finite)&&finite(reported)&&reported>=0,'İşaretli modal vektör/genlik');
  const z=spectrum63gCombine(v,C).cqc;
  need(finite(z)&&z>=0&&close(z,reported),'Yeniden hesaplanan CQC genliği uyuşmuyor');
  return z;
 };
 try{
  need(req&&hashes.every(k=>str(req[k]))&&locks&&requiredLocks.every(k=>locks[k]===false)&&lockKeys().every(k=>locks[k]===false)&&typeof matches==='function'&&typeof contactPattern==='function'&&typeof componentCandidates==='function','Kimlik, kilit veya hesap yordamı eksik');
  need(special?.status==='PARTIAL_SPECIAL_VERTICAL_SPECTRUM_DIAGNOSTIC'&&actions?.status==='SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC'&&['MATCHED_PARTIAL_ELASTIC_COMPONENT_CANDIDATES','PARTIAL_CASES_AVAILABLE'].includes(combinations?.status)&&staticBaselines?.status==='SPECIAL_VERTICAL_STATIC_BASELINES'&&staticBaselines.approximateVerticalApplied===false&&staticBaselines.verticalMethod==='SPECIAL_MODAL_STATIC_BASELINES','Özel düşey, işaretli yatay veya S/H statik kapsamı eksik');
  need([special,actions,combinations,staticBaselines].every(v=>identity(v)&&locked(v))&&actions.directionCombinationApplied===false&&actions.scaleApplied===false,'İstek kimliği veya tasarım kilidi uyuşmazlığı');
  const contactHash=combinations.contactHash,geometryHash=combinations.geometryHash;
  need(str(contactHash)&&str(geometryHash)&&[special,actions,staticBaselines].every(v=>v.contactHash===contactHash)&&special.geometryHash===geometryHash&&(!actions.geometryHash||actions.geometryHash===geometryHash)&&(!staticBaselines.geometryHash||staticBaselines.geometryHash===geometryHash),'Temas/geometri teğeti kimliği uyuşmuyor');
  need(Array.isArray(special.systems)&&special.systems.length>0&&special.systems.length<=4&&special.systems.every(s=>str(s.seed))&&new Set(special.systems.map(s=>s.seed)).size===special.systems.length,'Ayrı özel düşey sistem kimliği');
  need(Number.isInteger(actions.modeCount)&&actions.modeCount>=2&&actions.modeCount<=32&&actions.periodsS?.length===actions.modeCount,'Yatay modal arama boyutu');
  const Cxy=correlation(actions.correlation,actions.periodsS,32);
  need(Array.isArray(actions.parts)&&actions.parts.length>0&&actions.parts.length<=30000&&Array.isArray(combinations.records)&&combinations.records.length===actions.parts.length,'Fiziksel parça kapsamı');
  const actionMap=new Map(actions.parts.map(v=>[v.id,v])),comboMap=new Map(combinations.records.map(v=>[v.id,v]));
  need(actionMap.size===actions.parts.length&&comboMap.size===combinations.records.length&&actions.parts.every(v=>str(v.id)&&str(v.element)&&comboMap.get(v.id)?.element===v.element),'Fiziksel parça kimliği tekrarlı veya eksik');
  const gq=combinations.cases?.find(c=>c.id==='GQ');
  need(gq?.status==='MATCHED_PARTIAL_ELASTIC_CANDIDATES'&&gq.contactHash===contactHash,'Yatay aday G+Q temas karşılaştırması gerekli');
  need(Array.isArray(staticBaselines.cases)&&staticBaselines.cases.length===2&&new Set(staticBaselines.cases.map(c=>c.id)).size===2,'İki ayrı S/H statik durum kimliği');
  const caseRows=new Map();
  result.cases=expectedCases.map(spec=>{
   const c=staticBaselines.cases.find(v=>v.id===spec.id),summary={...spec,status:'BLOCKED'};
   try{
    need(c&&identity(c)&&locked(c)&&weightsEqual(c.weights,spec.weights)&&c.verticalSign===spec.verticalSign,'Statik ağırlık/düşey işaret uyuşmazlığı');
    need(c.status==='STATIC_EFFECTS_CONTACT_MATCHED','Statik durum G+Q temas teğetinde değil');
    const v=c.staticResult;
    need(identity(v)&&locked(v)&&c.contactHash===contactHash&&v.contactHash===contactHash&&v.scope==='LIVE_ADDITIONAL_EFFECTS_STATIC_DIAGNOSTIC'&&v.approximateVerticalApplied===false&&weightsEqual(v.weights,spec.weights)&&(!v.geometryHash||v.geometryHash===geometryHash),'S/H statik istek/temas/ağırlık kimliği');
    need([v.equilibriumError,v.nodalError,v.assemblyResidual,v.globalAudit?.maxRelativeResidual,v.globalAudit?.maxSourceRelativeResidual].every(residual),'S/H statik denge/ kaynak dengesi');
    need(Number.isInteger(v.displacements?.length)&&v.displacements.length>0&&v.displacements.length<=100000&&Array.from(v.displacements).every(finite),'S/H statik DOF kapsamı');
    const state=contactPattern(v,v.displacements.length);
    need(state?.hash===contactHash&&Array.isArray(state.active)&&state.active.length>0,'Yeniden hesaplanan statik temas farklı');
    need(Array.isArray(v.frames)&&Array.isArray(v.shells)&&v.frames.length+v.shells.length===actionMap.size,'S/H statik fiziksel parça kapsamı');
    const rows=new Map([...v.frames,...v.shells].map(f=>[f.id,f]));
    need(rows.size===actionMap.size&&v.frames.every(f=>actionMap.get(f.id)?.kind==='frame'&&actionMap.get(f.id)?.element===f.element)&&v.shells.every(f=>actionMap.get(f.id)?.kind==='shell'&&actionMap.get(f.id)?.element===f.element),'S/H statik fiziksel parça kimliği');
    caseRows.set(spec.id,rows);return {...summary,status:'STATIC_EFFECTS_CONTACT_MATCHED',contactHash};
   }catch(err){return {...summary,reason:c?.reason||err.message}}
  });
  need(caseRows.size>0,'Hiçbir S/H statik durum aynı temasla eşleşmedi');
  result.matchedCaseCount=caseRows.size;
  let total=0;
  result.systems=special.systems.map(sys=>{
   const summary={seed:sys.seed,status:'BLOCKED',records:[],candidateCount:0,matchedCaseCount:0};
   try{
    const t=sys.targetedModes;
    need(sys.status==='PARTIAL_RETAINED_GLOBAL_MODES'&&locked(sys)&&sys.geometryHash===geometryHash&&sys.contactHash===contactHash&&t?.status==='MATCHED_RITZ_PARTIAL_SPECTRUM'&&identity(t)&&targetLocked(t)&&t.geometryHash===geometryHash&&t.contactHash===contactHash,'Hedeflenmiş eşleşmiş Ritz sistemi/istek/temas kimliği eksik');
    need(Array.isArray(t.modes)&&t.modes.length>0&&t.modes.length<=40&&new Set(t.modes.map(v=>v.mode)).size===t.modes.length&&t.modes.every(m=>Number.isInteger(m.mode)&&m.mode>0&&finite(m.lambda)&&m.lambda>0&&finite(m.residual)&&m.residual>=0&&m.residual<1e-6&&m.periodS>0&&m.periodS<=3&&close(m.periodS,2*Math.PI/Math.sqrt(m.lambda),1e-8)),'Hedeflenmiş mod/özdeğer kapsamı');
    const Cz=correlation(t.correlation,t.modes.map(m=>m.periodS),40);
    const expected=actions.parts.filter(v=>v.kind==='frame'&&v.element===sys.seed),byId=new Map(expected.map(v=>[v.id,v]));
    need(expected.length>0&&Array.isArray(t.records)&&t.records.length===expected.length&&new Set(t.records.map(v=>v.id)).size===expected.length&&t.records.every(v=>byId.has(v.id)),'Hedeflenmiş tüm fiziksel çubuk parçaları eşleşmedi');
    const count=expected.length*12*caseRows.size*16;
    need(total+count<=300000,'Özel düşey bileşen aday çıktı sınırı');
    const records=t.records.map(f=>{
     const a=byId.get(f.id),b=comboMap.get(f.id),dof=a.dofs;
     need(a.element===f.element&&f.element===sys.seed&&str(a.parent)&&a.parent===f.parent&&a.kind==='frame'&&['beam','column'].includes(a.cls)&&a.cls===b.cls&&b.kind==='frame'&&b.element===f.element&&Array.isArray(dof)&&dof.length===12&&new Set(dof).size===12&&dof.every(v=>Number.isInteger(v)&&v>0),'Hedeflenmiş çubuk/kaynak/DOF kimliği');
     need(equal(a.order,frameOrder)&&equal(f.order,a.order)&&equal(a.units,frameUnits)&&equal(f.units,a.units)&&Array.isArray(a.axes)&&a.axes.length===3&&a.axes.every(v=>Array.isArray(v)&&v.length===3&&v.every(finite))&&[a.stations,b.stations,f.stations].every(v=>Array.isArray(v)&&v.length===2),'Çubuk bileşen/birim/eksen/istasyon kapsamı');
     const length=Math.hypot(...a.stations[1].xyzM.map((v,i)=>v-a.stations[0].xyzM[i]));
     need(finite(length)&&length>0,'Fiziksel istasyon aralığı');
     for(const rows of caseRows.values()){
      const st=rows.get(f.id);
      need(st?.element===f.element&&close(st.sectionLoad?.lengthM,length,1e-8)&&[st.I,st.J].every(v=>Array.isArray(v)&&v.length===6&&v.every(finite)),'S/H statik çubuk ucu/uzunluğu');
     }
     return {id:f.id,parent:f.parent,element:f.element,cls:a.cls,kind:'frame',order:f.order.slice(),units:f.units.slice(),stations:f.stations.map((s,i)=>{
      const x=a.stations[i],y=b.stations[i];
      need(s.at===['I','J'][i]&&x.at===s.at&&y.at===s.at&&coords(s.xyzM,x.xyzM)&&Array.isArray(s.components)&&s.components.length===6&&Array.isArray(y.components)&&y.components.length===6&&Array.isArray(x.directions)&&x.directions.length===2,'Hedeflenmiş fiziksel I/J istasyonu');
      const directions=x.directions.map((v,j)=>{
       need(v.axis===['X','Y'][j]&&Array.isArray(v.vectors)&&v.vectors.length===actions.modeCount&&v.vectors.every(row=>Array.isArray(row)&&row.length===6&&row.every(finite))&&Array.isArray(v.cqc)&&v.cqc.length===6&&Array.isArray(v.covariance)&&v.covariance.length===6&&v.covariance.every(row=>Array.isArray(row)&&row.length===6&&row.every(finite)),'İşaretli yatay istasyon/CQC kapsamı');return v;
      });
      return {at:s.at,xyzM:s.xyzM.slice(),components:s.components.map((c,j)=>{
       const q=y.components[j],key=a.order[j],unit=a.units[j];
       need(c.key===key&&c.unit===unit&&q.key===key&&q.unit===unit&&Array.isArray(q.baselines)&&q.baselines.some(v=>v.caseId==='GQ'),'Fiziksel bileşen ve G+Q kaynak eşleşmesi');
       const [EX,EY]=directions.map(v=>{const z=cqc(v.vectors.map(row=>row[j]),Cxy,v.cqc[j]);need(close(z*z,v.covariance[j][j]),'Yatay kovaryans genliği');return z});
       need(q.baselines.every(v=>finite(v.staticValue)&&close(v.EX,EX)&&close(v.EY,EY)),'Yatay aday genliği kaynak uyuşmazlığı');
       const EZ=cqc(c.fullVectors,Cz,c.fullCqc); // ONLY whole excitation on this targeted set.
       const baselines=[...caseRows].map(([caseId,rows])=>{
        const spec=expectedCases.find(v=>v.id===caseId),st=rows.get(f.id),staticValue=(i===0?st.I:st.J)[j],h=componentCandidates(staticValue,EX,EY);
        need(Array.isArray(h.values)&&h.values.length===8&&h.values.every((v,k)=>close(v,staticValue+horizontalCases[k].cx*EX+horizontalCases[k].cy*EY)),'İşaretli 100/30 yatay aday kimliği');
        const values=horizontalCases.flatMap((v,k)=>[-1,1].map(zSign=>({id:v.id+'/Z'+(zSign>0?'+':'-'),horizontalCaseId:v.id,zSign,value:h.values[k]+spec.verticalSign*zSign*EZ})));
        need(values.every(v=>finite(v.value)),'Özel düşey bileşen aday taşması');
        const min=Math.min(...values.map(v=>v.value)),max=Math.max(...values.map(v=>v.value)),radius=Math.max(EX+.3*EY,.3*EX+EY)+.3*EZ;
        need(close(min,staticValue-radius)&&close(max,staticValue+radius),'Özel düşey bileşen zarf kapanışı');
        return {caseId,staticValue,EX,EY,EZ,verticalSign:spec.verticalSign,values,min,max,minCase:values.find(v=>v.value===min).id,maxCase:values.find(v=>v.value===max).id};
       });
       return {key,unit,EX,EY,EZ,baselines};
      })};
     })};
    });
    total+=count;return {...summary,status:'MATCHED_SYSTEM_PARTIAL_COMPONENT_CANDIDATES',records,candidateCount:count,matchedCaseCount:caseRows.size,modeCount:t.modes.length};
   }catch(err){return {...summary,reason:err.message}}
  });
  result.candidateCount=total;
  if(!total)return {...result,reason:'Hiçbir özel düşey sistemin hedeflenmiş Ritz adayı güvenle eşleşmedi'};
  return {...result,status:'CONDITIONAL_SPECIAL_VERTICAL_PARTIAL_COMPONENT_CANDIDATES',contactHash,geometryHash,matchedSystemCount:result.systems.filter(v=>v.status==='MATCHED_SYSTEM_PARTIAL_COMPONENT_CANDIDATES').length};
 }catch(err){return {...result,reason:err.message}}
}
// A prefix SEARCH PLAN from verified represented-pencil gap endpoints.
// It requests two finite global Ritz prefixes with a guard beyond every
// targeted upper rank. Neither a count nor a requested prefix proves
// recovered eigenvector identity, completeness, tail force or design.
function specialVerticalGapPlan({inertia,dimension,maxModes=40}={}){
 const locks={designAllowed:false,realDesignAllowed:false,rcDesignAllowed:false,dynamicDesignAllowed:false,combinationTransferAllowed:false,normVerified:false,verticalSpecialModalVerified:false,localAdequacyConfirmed:false,combinedContactVerified:false,simultaneousVector:false,clusterCompleteMultiplicityVerified:false,completeModeSetVerified:false,omittedStationForceBoundVerified:false,eigenvectorLocalizationVerified:false};
 const result={...locks,status:'BLOCKED',scope:'VERIFIED_REPRESENTED_GAP_GLOBAL_PREFIX_SEARCH_PLAN_ONLY',gaps:[],lowCount:null,highCount:null,cutoffHigh:null,targetedGapCount:0,deferredGapCount:0,targetedMultiplicity:0,deferredMultiplicity:0};
 const need=(ok,reason)=>{if(!ok)throw Error(reason)},finite=Number.isFinite,int=Number.isSafeInteger;
 try{
  need(int(dimension)&&dimension>0&&dimension<=2400&&int(maxModes)&&maxModes>=1&&maxModes<=40,'Boşluk önek arama boyut/bütçe sınırı');
  need(inertia?.scope==='REPRESENTED_GLOBAL_PENCIL_COUNTS_NOT_LOCAL_DESIGN'&&['OBSERVED_INTERVAL_COUNTS_MATCHED','PARTIAL_INTERVAL_COUNTS','UNRESOLVED'].includes(inertia.status)&&['designAllowed','clusterCompleteMultiplicityVerified','completeModeSetVerified','omittedStationForceBoundVerified'].every(k=>inertia[k]===false),'Temsil edilen inertia kapsamı/kilidi');
  const counts=new Map();
  const check=(row,shift)=>{
   need(row&&finite(shift)&&shift>=0,'Inertia sayım ucu');
   if(row.intervalVerified===false){
    need(row.status==='UNRESOLVED'&&row.negative===null&&row.positive===null,'Belirsiz inertia sayısı sayı içeriyor');return null;
   }
   need(row.intervalVerified===true&&row.status==='INTERVAL_COUNT'&&row.scope==='REPRESENTED_FLOATING_PENCIL_ONLY'&&int(row.negative)&&int(row.positive)&&row.negative>=0&&row.positive>=0&&row.negative+row.positive===dimension&&int(row.singlePivots)&&int(row.doublePivots)&&row.singlePivots>=0&&row.doublePivots>=0&&row.singlePivots+2*row.doublePivots===dimension&&row.doublePivots<=Math.min(row.negative,row.positive)&&finite(row.minimumPivotMargin)&&row.minimumPivotMargin>0&&(row.doublePivots?finite(row.minimumDoubleDeterminantMargin)&&row.minimumDoubleDeterminantMargin>0:row.minimumDoubleDeterminantMargin===null),'Inertia uç pivot/sayım doğrulaması');
   need(!counts.has(shift)||counts.get(shift)===row.negative,'Aynı inertia ucunda çelişkili sayım');counts.set(shift,row.negative);return row.negative;
  };
  need(check(inertia.stiffness,0)===0&&inertia.stiffness.positive===dimension,'Temsil edilen K pozitifliği doğrulanmadı');
  const c=inertia.cutoff,cut=(2*Math.PI/3)**2;
  need(c&&inertia.cutoffLambda===cut&&c.lowerLambda===cut*(1-1e-12)&&c.upperLambda===cut*(1+1e-12)&&c.lowerLambda<cut&&cut<c.upperLambda,'3 s spektrum kesim bandı');
  const ca=check(c.lower,c.lowerLambda),cb=check(c.upper,c.upperLambda);
  need(ca!==null&&ca===cb&&c.count===cb&&inertia.outsideSpectrumLongPeriodCount===cb,'3 s kesim sayımı belirsiz');
  need(Array.isArray(inertia.brackets)&&inertia.brackets.length<=40&&Array.isArray(inertia.gaps)&&inertia.gaps.length<=40,'Inertia aralık/boşluk kapsamı');
  const seen=new Set(),seenClusters=new Set(),reconstructed=[];let previousUpper=0,previousCount=null,checked=0,matched=0;
  for(const b of inertia.brackets){
   need(b&&finite(b.lowerLambda)&&finite(b.upperLambda)&&b.lowerLambda>previousUpper&&b.upperLambda>b.lowerLambda&&Array.isArray(b.modes)&&b.modes.length>=1&&b.expected===b.modes.length&&b.eigenvectorLocalizationVerified===false,'Inertia sıralı ayrık aralıklar');
   for(const id of b.modes){need(int(id)&&id>0&&!seen.has(id),'Inertia mod kimliği tekrarı');seen.add(id)}
   need(seen.size<=40,'Inertia gözlenen mod sınırı');
   if(b.clusterId!=null){need(typeof b.clusterId==='string'&&b.clusterId.length>0&&!seenClusters.has(b.clusterId),'Inertia küme kimliği tekrarı');seenClusters.add(b.clusterId)}
   else need(b.modes.length===1,'Tekil inertia aralığı');
   const a=check(b.lower,b.lowerLambda),z=check(b.upper,b.upperLambda),valid=a!==null&&z!==null;
   need(!valid||z>=a,'Inertia aralık sayım sırası');
   const n=valid?z-a:null,status=!valid?'UNRESOLVED':n===b.expected?'MATCHED_INTERVAL_MULTIPLICITY':'MULTIPLICITY_MISMATCH';
   need(b.status===status&&b.multiplicity===n,'Inertia aralık özeti uçlardan farklı');
   if(valid)checked++;if(status==='MATCHED_INTERVAL_MULTIPLICITY')matched++;
   const lowerLambda=Math.max(previousUpper,c.upperLambda);
   if(b.lowerLambda>lowerLambda){
    const lowerNegative=lowerLambda===c.upperLambda?cb:previousCount,upperNegative=a,ok=lowerNegative!==null&&upperNegative!==null;
    need(!ok||upperNegative>=lowerNegative,'Inertia boşluk sayım sırası');
    reconstructed.push({lowerLambda,upperLambda:b.lowerLambda,lowerNegative,upperNegative,multiplicity:ok?upperNegative-lowerNegative:null,status:ok?'INTERVAL_GAP_COUNT':'UNRESOLVED'});
   }
   previousUpper=b.upperLambda;previousCount=z;
  }
  // Validate also counts whose endpoint is not itself a selected gap. A
  // nonmonotonic verified prefix rank is inconsistent with SPD K, PSD M.
  const sorted=[...counts].sort((a,b)=>a[0]-b[0]);
  for(let i=1;i<sorted.length;i++)need(sorted[i][1]>=sorted[i-1][1],'Inertia global sayım sırası');
  const outer=inertia.brackets.length&&matched===inertia.brackets.length?'OBSERVED_INTERVAL_COUNTS_MATCHED':checked?'PARTIAL_INTERVAL_COUNTS':'UNRESOLVED';
  need(inertia.status===outer&&inertia.intervalVerified===(checked>0)&&inertia.checkedBracketCount===checked&&inertia.matchedBracketCount===matched,'Inertia aralık sayım özeti');
  need(inertia.gaps.length===reconstructed.length&&reconstructed.every((g,i)=>Object.keys(g).every(k=>inertia.gaps[i]?.[k]===g[k])),'Inertia boşluk özeti özgün uçlardan farklı');
  const verified=reconstructed.filter(g=>g.status==='INTERVAL_GAP_COUNT');
  need(inertia.minimumEigenvaluesInVerifiedGaps===(verified.length?verified.reduce((s,g)=>s+g.multiplicity,0):null),'Inertia boşluk çokluk özeti');
  const cap=Math.min(dimension,maxModes,40);
  const gaps=verified.filter(g=>g.multiplicity>0).map(g=>({...g,status:g.upperNegative+2<=cap?'TARGETED':'DEFERRED'}));
  const targeted=gaps.filter(g=>g.status==='TARGETED'),deferred=gaps.filter(g=>g.status==='DEFERRED');
  const summary={...result,gaps,cutoffHigh:c.upperLambda,targetedGapCount:targeted.length,deferredGapCount:deferred.length,targetedMultiplicity:targeted.reduce((s,g)=>s+g.multiplicity,0),deferredMultiplicity:deferred.reduce((s,g)=>s+g.multiplicity,0)};
  if(!gaps.length)return {...summary,status:'NO_VERIFIED_GAPS',reason:'Sınırları sayılmış, spektrum içinde ve pozitif çokluklu boşluk yok.'};
  if(!targeted.length)return {...summary,status:'BLOCKED',reason:'Doğrulanmış boşluklar iki ayrı önek ve sınır ötesi koruma modu bütçesini aşıyor.'};
  const rank=Math.max(...targeted.map(g=>g.upperNegative));
  const lowCount=Math.min(cap-1,Math.max(8,rank+2)),highCount=Math.min(cap,lowCount+6);
  need(rank<lowCount&&lowCount<highCount&&highCount<=cap,'Boşluk önek sayısı/koruma modu');
  return {...summary,status:'GAP_PREFIX_SEARCH_PLANNED',lowCount,highCount,reason:deferred.length?'Bazı doğrulanmış boşluklar önek bütçesi dışında; arama eksik kalabilir.':null};
 }catch(err){return {...result,reason:err.message}}
}
// A separate bounded global low-prefix search may numerically identify modes
// in inertia-counted gaps. Exact represented-pencil interval counts are not
// rigorous numerical eigenvector localization. Never union independently
// recovered sets (or their CQC amplitudes) with targeted Ritz diagnostics.
function specialVerticalGapRecovery({plan,d,K,M,fLocal,fFull,low,high,profile,g,physicalUpper,fullPhysicalUpper,selected,parts,operator,onMatched}={}){
 const locks={designAllowed:false,realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,normVerified:false,adequacyConfirmed:false,fullShiftAuthorized:false,verticalSpecialModalVerified:false,localAdequacyConfirmed:false,combinedContactVerified:false,simultaneousVector:false,completeModeSetVerified:false,eigenvectorLocalizationVerified:false,omittedStationForceBoundVerified:false,clusterCompleteMultiplicityVerified:false};
 const result={...locks,status:'BLOCKED',gaps:[],recoveredCount:0,recoveredGapCount:0,scope:'Yalnız sayımı doğrulanan açık spektral boşluk içinde iki ayrı global düşük-mod önek aramasının sayısal eşleşmesi. Her boşluğun kendi işaretli CQC altkümesi ayrıdır; hedeflenmiş Ritz modları veya başka boşluklarla toplanmaz. Özvektörün kesin aralıkta bulunması, tam mod kapsamı, tasarım ve kalan kuvvet doğrulanmadı.'};
 const finite=Number.isFinite,need=(v,m)=>{if(!v)throw Error(m)},dot=(a,b)=>sparse63eDot(a,b),norm=v=>Math.sqrt(dot(v,v)),mv=(A,v)=>sparse63eMV(A,v);
 const close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),rel=(a,b)=>Math.abs(a-b)/Math.max(Math.abs(a),Math.abs(b),1e-30);
 const vector=(v,n)=>v?.length===n&&typeof v.every==='function'&&v.every(finite),equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
 const sameLocks=v=>v&&Object.keys(locks).every(k=>!(k in v)||v[k]===false);
 try{
  need(plan?.status==='GAP_PREFIX_SEARCH_PLANNED'&&sameLocks(plan)&&d?.realDesignAllowed===false&&d.dynamicDesignAllowed===false&&d.rcDesignAllowed===false,'Kilitli boşluk arama planı gerekli');
  const n=d.reducedDofs,N=d.fullDofs,T=d.T;
  need(Number.isInteger(n)&&n>0&&n<=12000&&Number.isInteger(N)&&N>=n&&N<=100000&&Array.isArray(T)&&T.length===N&&vector(d.fullMassDiagonal,N)&&vector(d.translationAxes,N)&&d.fullMassDiagonal.every(v=>v>=0)&&d.translationAxes.every(v=>[-1,0,1,2].includes(v)),'Tam/kısıtlı model boyutu');
  need(Number.isInteger(plan.lowCount)&&Number.isInteger(plan.highCount)&&plan.lowCount>0&&plan.highCount>plan.lowCount&&plan.highCount<=Math.min(n,40)&&(!('dimension' in plan)||plan.dimension===n)&&finite(plan.cutoffHigh)&&plan.cutoffHigh>0,'İki farklı sınırlı global arama');
  need(profile?.TLD===3&&profile.RoverI===1&&profile.D===1&&profile.damping===.05&&finite(g)&&g>0,'Düşey spektrum profili');
  const p=vertical69j.parameters(profile.SDS,profile.SD1);
  need(close(p.TAD,profile.TAD,1e-12)&&close(p.TBD,profile.TBD,1e-12)&&plan.cutoffHigh>=(2*Math.PI/p.TLD)**2&&rel(plan.cutoffHigh,(2*Math.PI/p.TLD)**2)<1e-8,'Düşey spektrum köşeleri/alt özdeğer sınırı');
  need(vector(fLocal,n)&&vector(fFull,n)&&norm(fLocal)>0&&finite(physicalUpper)&&physicalUpper>0&&finite(fullPhysicalUpper)&&fullPhysicalUpper>=physicalUpper,'Yerel ve tam düşey uyarı kapsamı');
  const expectedFull=new Float64Array(n);let upperFull=0,work=0;
  for(let i=0;i<N;i++){
   const row=T[i],a=d.fullMassDiagonal[i];
   need(Array.isArray(row)&&row.every(v=>Array.isArray(v)&&v.length===2&&Number.isInteger(v[0])&&v[0]>=0&&v[0]<n&&finite(v[1]))&&new Set(row.map(v=>v[0])).size===row.length,'Kısıt dönüşüm satırı');
   work+=row.length+1;need(work<=10000000,'Kısıt dönüşüm işlem sınırı');
   if(d.translationAxes[i]===2){upperFull+=a;for(const [j,c] of row)expectedFull[j]+=a*c}
  }
  need(close(upperFull,fullPhysicalUpper,1e-8)&&expectedFull.every((v,i)=>close(v,fFull[i],1e-8)),'Tam düşey uyarı/kütle kimliği');
  const matchMatrix=(A,source)=>{
   need(Array.isArray(A)&&A.length===n&&A.every(row=>row instanceof Map),'Seyrek özdeğer matrisi');
   const rows=sparse63eRows(source,n);
   for(let i=0;i<n;i++)for(const j of new Set([...A[i].keys(),...rows[i].keys()])){
    const v=A[i].get(j)??0,w=rows[i].get(j)??0;
    need(Number.isInteger(j)&&j>=0&&j<n&&finite(v)&&v===w&&v===(A[j].get(i)??0),'Kısıtlı özdeğer matrisi kimliği/simetri');
   }
  };
  matchMatrix(K,d.K);matchMatrix(M,d.M);
  need(Array.isArray(selected)&&selected.length<=40&&selected.every(m=>finite(m.lambda)&&m.lambda>0),'Önceki hedeflenmiş özdeğerler');
  need(Array.isArray(plan.gaps)&&plan.gaps.length>0&&plan.gaps.length<=40,'Sayılmış boşluk kapsamı');
  let prevUpper=0,prevNegative=0;
  for(const a of plan.gaps){
   need(['TARGETED','DEFERRED'].includes(a.status)&&finite(a.lowerLambda)&&finite(a.upperLambda)&&a.lowerLambda>=plan.cutoffHigh&&a.upperLambda>a.lowerLambda&&a.lowerLambda>=prevUpper&&Number.isInteger(a.lowerNegative)&&Number.isInteger(a.upperNegative)&&a.lowerNegative>=prevNegative&&a.upperNegative>a.lowerNegative&&a.upperNegative<=n&&a.multiplicity===a.upperNegative-a.lowerNegative,'Plan boşluğu/sayım kimliği');
   if(a.status==='TARGETED')need(plan.lowCount>a.upperNegative&&plan.highCount>a.upperNegative,'Boşluk üstündeki bağımsız kontrol özmodu eksik');
   prevUpper=a.upperLambda;prevNegative=a.upperNegative;
  }
  const checkSearch=(search,count)=>{
   need(search&&search.realDesignAllowed===false&&search.dynamicDesignAllowed===false&&sameLocks(search)&&search.fullDofs===N&&search.reducedDofs===n&&search.requested===count&&search.signature===(d.signature??null)&&Array.isArray(search.modes)&&search.modes.length===count,'Global önek arama kimliği/boyutu');
   const checked=[];let capturedLocal=0,capturedFull=0;
   for(const [i,m] of search.modes.entries()){
    const v=m.reducedVector;
    need(m.mode===i+1&&vector(v,n)&&vector(m.fullVector,N)&&finite(m.lambda)&&m.lambda>0&&finite(m.residual)&&m.residual>=0&&m.residual<1e-6,'Global özvektör kimliği/yakınsama');
    const vm=mv(M,v),vk=mv(K,v),massNorm=dot(v,vm),lambda=dot(v,vk)/massNorm;
    need(close(massNorm,1,1e-6)&&finite(lambda)&&lambda>0&&rel(lambda,m.lambda)<1e-6,'Global özvektör kütle normu/özdeğer');
    const periodS=2*Math.PI/Math.sqrt(lambda),residual=norm(vk.map((x,k)=>x-lambda*vm[k]))/Math.max(Number.MIN_VALUE,norm(vk)+lambda*norm(vm)),gammaLocal=dot(v,fLocal),gammaFull=dot(v,fFull);
    need([periodS,residual,gammaLocal,gammaFull].every(finite)&&residual<1e-6&&rel(periodS,m.periodS)<1e-6&&close(m.residual,residual,1e-7)&&m.participation?.length===3&&m.participation.every(finite)&&close(gammaFull,m.participation[2],1e-6),'Yeniden hesaplanan global özçift/katılım');
    const full=T.map(row=>row.reduce((s,[j,c])=>s+c*v[j],0));
    need(full.every(finite)&&full.every((x,k)=>close(x,m.fullVector[k],1e-7))&&norm(full.map((x,k)=>x-m.fullVector[k]))<=1e-6*Math.max(1e-30,norm(full),norm(m.fullVector)),'Tam özvektör dönüşüm kimliği');
    need(!checked.length||lambda>=checked.at(-1).lambda*(1-1e-8),'Global özdeğer sırası');
    for(const prev of checked)need(Math.abs(dot(prev.v,vm))<1e-6&&Math.abs(dot(prev.v,vk))/Math.sqrt(prev.lambda*lambda)<1e-6,'Global kütle/rijitlik dikliği');
    capturedLocal+=gammaLocal**2;capturedFull+=gammaFull**2;
    checked.push({mode:m.mode,lambda,periodS,residual,gammaLocal,gammaFull,gammaExternal:gammaFull-gammaLocal,v,vm,full});
   }
   need(capturedLocal<=physicalUpper*(1+1e-5)+1e-10&&capturedFull<=fullPhysicalUpper*(1+1e-5)+1e-10,'Global uyarı katılım kütlesi aşımı');
   return checked;
  };
  const L=checkSearch(low,plan.lowCount),H=checkSearch(high,plan.highCount);
  const extract=(modes,a)=>{
   need(!modes.some(v=>v.lambda===a.lowerLambda||v.lambda===a.upperLambda),'Özdeğer boşluk sınırında');
   const below=modes.filter(v=>v.lambda<a.lowerLambda),through=modes.filter(v=>v.lambda<a.upperLambda),inside=modes.filter(v=>v.lambda>a.lowerLambda&&v.lambda<a.upperLambda);
   need(below.length===a.lowerNegative&&through.length===a.upperNegative&&inside.length===a.multiplicity&&inside.every((v,i)=>v.mode===a.lowerNegative+i+1&&v.periodS<=profile.TLD)&&modes[a.upperNegative]?.lambda>a.upperLambda,'Global önek ve sayılmış aralığın sırası/çokluğu uyuşmuyor');
   return inside;
  };
  const lowerMAC=B=>{
   const C=B[0].map((_,j)=>B.map(row=>row[j])),lower=A=>Math.min(...A.map((a,i)=>dot(a,a)-A.reduce((s,b,j)=>s+(i===j?0:Math.abs(dot(a,b))),0)));
   return Math.min(lower(B),lower(C));
  };
  const order=['N','Vy','Vz','T','My','Mz'],units=['kN','kN','kN','kNm','kNm','kNm'];
  need(Array.isArray(parts)&&parts.length>0&&new Set(parts.map(f=>f.id)).size===parts.length&&typeof operator==='function','Fiziksel boşluk modal çubuk kapsamı');
  const meta=parts.map(f=>{
   need(typeof f.id==='string'&&f.id.length>0&&f.kind==='frame'&&Array.isArray(f.dofs)&&f.dofs.length===12&&new Set(f.dofs).size===12&&f.dofs.every(i=>Number.isInteger(i)&&i>=1&&i<=N),'Fiziksel boşluk çubuk kimliği');
   const op=operator(f),xyz=[f.from,f.to];
   need(equal(op.order,order)&&equal(op.units,units)&&Array.isArray(op.stations)&&op.stations.length===2&&op.stations.every((s,i)=>s.at===['I','J'][i]&&s.xyzM?.length===3&&s.xyzM.every((v,k)=>close(v,xyz[i]?.[k],1e-9)))&&op.axes?.length===3&&op.axes.every((row,i)=>row.length===3&&row.every((v,k)=>close(v,f.axes?.[i]?.[k],1e-9))),'Fiziksel boşluk çubuk eksen/istasyon kapsamı');
   return {f,op};
  });
  let workOut=0;
  result.gaps=plan.gaps.map(a=>{
   const summary={...a,plannedStatus:a.status,status:a.status==='DEFERRED'?'DEFERRED':'BLOCKED',modes:[],records:[],recoveredCount:0,eigenvectorLocalizationVerified:false};
   if(a.status==='DEFERRED')return {...summary,reason:'Sınırlı global önek planı dışında'};
   try{
    need(!selected.some(v=>v.lambda>=a.lowerLambda&&v.lambda<=a.upperLambda),'Boşluk önceki hedeflenmiş Ritz özdeğeriyle çakışıyor');
    const l=extract(L,a),h=extract(H,a);
    const change=Math.max(...l.map((v,i)=>rel(v.lambda,h[i].lambda)));
    need(change<=1e-5,'İki global arama özdeğerleri kararlı değil');
    const B=l.map(v=>h.map(w=>dot(v.v,w.vm))),lower=lowerMAC(B);
    need(finite(lower)&&lower>=.999&&lower<=1+1e-6&&B.every(row=>row.every(v=>finite(v)&&Math.abs(v)<=1+1e-6)),'İki global arama kütle özuzayı kararlı değil');
    const projectionChecks=['gammaLocal','gammaFull'].map((key,i)=>{
     const u=l.map(v=>v[key]),v=h.map(w=>w[key]),massLow=dot(u,u),massHigh=dot(v,v),forward=norm(v.map((gamma,j)=>gamma-B.reduce((s,row,k)=>s+row[j]*u[k],0))),reverse=norm(u.map((gamma,k)=>gamma-dot(B[k],v))),tolerance=(Math.sqrt(Math.max(0,1-lower)+1e-6)+1e-6)*Math.sqrt(i?fullPhysicalUpper:physicalUpper)+1e-10;
     need([massLow,massHigh,forward,reverse,tolerance].every(finite)&&forward<=tolerance&&reverse<=tolerance,'Boşluk uyarı özuzayı kapanışı');
     return {key,massLow,massHigh,forward,reverse,tolerance};
    });
    const output=meta.length*h.length*12;
    need(workOut+output<=100000,'Boşluk modal istasyon çıktı sınırı');
    const modes=h.map(v=>({...v,SaG:vertical69j.ordinate(profile,v.periodS)})),correlation=modes.map(v=>modes.map(w=>spectrum63gRho(v.periodS,w.periodS)));
    const records=meta.map(({f,op})=>{
     const q=modes.map(v=>op.evaluate(f.dofs.map(id=>v.full[id-1])).values);
     need(q.every(v=>v?.length===2&&v.every(row=>row.length===6&&row.every(finite))),'Boşluk modal işaretli çubuk uçları');
     return {id:f.id,parent:f.parent??f.id,element:f.element,order:op.order,units:op.units,stations:op.stations.map((s,i)=>({...s,components:op.order.map((key,k)=>{
      const localVectors=modes.map((v,j)=>q[j][i][k]*v.gammaLocal*v.SaG*g/v.lambda),fullVectors=modes.map((v,j)=>q[j][i][k]*v.gammaFull*v.SaG*g/v.lambda);
      need(localVectors.every(finite)&&fullVectors.every(finite),'Boşluk işaretli spektral kuvvet taşması');
      const localCqc=spectrum63gCombine(localVectors,correlation).cqc,fullCqc=spectrum63gCombine(fullVectors,correlation).cqc;
      need([localCqc,fullCqc].every(v=>finite(v)&&v>=0),'Boşluk CQC genliği');
      return {key,unit:op.units[k],localVectors,fullVectors,localCqc,fullCqc};
     })}))};
    });
    if(typeof onMatched==='function')onMatched(modes.map(v=>({...v,gapLower:a.lowerLambda,gapUpper:a.upperLambda})));
    workOut+=output;
    return {...summary,status:'MATCHED_GAP_MODES_DIAGNOSTIC',recoveredCount:modes.length,modes:modes.map(({v,vm,full,...m})=>m),lowModes:l.map(v=>v.mode),highModes:h.map(v=>v.mode),correlation,records,minMassMACLowerBound:Math.min(1,lower),lambdaRelativeChange:change,projectionChecks,capturedLocalMassT:projectionChecks[0].massHigh,capturedFullMassT:projectionChecks[1].massHigh};
   }catch(err){return {...summary,reason:err.message}}
  });
  const recovered=result.gaps.filter(a=>a.status==='MATCHED_GAP_MODES_DIAGNOSTIC');
  result.recoveredCount=recovered.reduce((s,a)=>s+a.recoveredCount,0);
  result.recoveredGapCount=recovered.length;
  if(recovered.length)return {...result,status:'MATCHED_GAP_MODES_DIAGNOSTIC',lowCount:plan.lowCount,highCount:plan.highCount};
  return {...result,reason:'Hiçbir sayılmış spektral boşluk iki global önekte güvenle eşleşmedi'};
 }catch(err){return {...result,reason:err.message}}
}
// Unified retained-mode diagnosis: the actual signed eigenvectors, not the
// reported scalar CQC magnitudes, must belong to the same constrained problem.
// All cross correlations are recomputed. A failed joint check preserves the
// separate diagnoses and blocks this optional result; it never feeds design.
function specialVerticalUnifiedDiagnostic({d,K,M,fLocal,fFull,selected,recovered,recovery,profile,g,physicalUpper,fullPhysicalUpper,localEstimate,parts,operator}={}){
 const locks={designAllowed:false,realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,normVerified:false,verticalSpecialModalVerified:false,localAdequacyConfirmed:false,combinedContactVerified:false,simultaneousVector:false,completeModeSetVerified:false,omittedStationForceBoundVerified:false,eigenvectorLocalizationVerified:false,clusterCompleteMultiplicityVerified:false};
 const result={...locks,status:'BLOCKED',modes:[],records:[],scope:'Aynı donmuş teğette iki doğrulanmış arama kaynağının ortak kısmi özmod tanısı; diğer sistemlerle toplanmaz. Kalan kütle/kuvvet yeterliliği, tasarım zarfı ve aktarım doğrulanmadı.'};
 const finite=Number.isFinite,need=(v,m)=>{if(!v)throw Error(m)},dot=sparse63eDot,mv=sparse63eMV,norm=v=>Math.sqrt(dot(v,v));
 const close=(a,b,t=1e-7)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),rel=(a,b)=>Math.abs(a-b)/Math.max(Math.abs(a),Math.abs(b),1e-30);
 try{
  const n=d.reducedDofs,N=d.fullDofs,T=d.T;
  need(d.realDesignAllowed===false&&d.dynamicDesignAllowed===false&&d.rcDesignAllowed===false&&['MATCHED_GAP_MODES_DIAGNOSTIC','NO_VERIFIED_GAPS'].includes(recovery?.status)&&Object.keys(locks).every(k=>!(k in recovery)||recovery[k]===false),'Ortak tanı güvenlik kilidi');
  need(Number.isInteger(n)&&n>0&&n<=12000&&Number.isInteger(N)&&N>=n&&N<=100000&&T?.length===N&&K?.length===n&&M?.length===n,'Ortak model boyutu');
  need(profile?.TLD===3&&profile.RoverI===1&&profile.D===1&&profile.damping===.05&&finite(g)&&g>0,'Spektrum profili');
  const p=vertical69j.parameters(profile.SDS,profile.SD1);need(close(p.TAD,profile.TAD,1e-12)&&close(p.TBD,profile.TBD,1e-12),'Spektrum köşeleri');
  need([physicalUpper,fullPhysicalUpper,localEstimate].every(finite)&&physicalUpper>0&&localEstimate>0&&localEstimate<=physicalUpper*(1+1e-6)&&fullPhysicalUpper>=physicalUpper&&fLocal?.length===n&&fFull?.length===n&&fLocal.every(finite)&&fFull.every(finite),'Kütle sınırı');
  need(Array.isArray(selected)&&Array.isArray(recovered)&&selected.length>0&&recovered.length===recovery.recoveredCount&&((recovery.status==='NO_VERIFIED_GAPS'&&recovered.length===0&&recovery.gaps?.length===0)||(recovery.status==='MATCHED_GAP_MODES_DIAGNOSTIC'&&recovered.length>0))&&selected.length+recovered.length<=Math.min(n,80),'Ortak mod sayısı');
  const expected=recovery.gaps.filter(v=>v.status==='MATCHED_GAP_MODES_DIAGNOSTIC').flatMap(gap=>gap.modes.map(m=>({...m,gapLower:gap.lowerLambda,gapUpper:gap.upperLambda})));
  need(expected.length===recovered.length&&recovered.every((v,i)=>v.mode===expected[i].mode&&v.gapLower===expected[i].gapLower&&v.gapUpper===expected[i].gapUpper&&close(v.lambda,expected[i].lambda,1e-12)),'Boşluk özmodu kimliği');
  const inputs=[...selected.map(v=>({...v,source:'RITZ'})),...recovered.map(v=>({...v,source:'GAP'}))].sort((a,b)=>a.lambda-b.lambda);
  const checked=[];let maxResidual=0,maxMassCross=0,maxStiffnessCross=0,capturedLocal=0,capturedFull=0;
  // Independent pairwise validation, including across the two solvers.
  for(const h of inputs){
   const v=h.v;need(v?.length===n&&v.every(finite)&&finite(h.lambda)&&h.lambda>0&&h.residual>=0&&h.residual<1e-6,'Ortak mod özvektörü/özdeğeri');
   const vm=mv(M,v),vk=mv(K,v),massNorm=dot(v,vm),lambda=dot(v,vk)/massNorm;
   need(close(massNorm,1,1e-6)&&finite(lambda)&&lambda>0&&rel(lambda,h.lambda)<1e-6,'Ortak mod kütle normu/özdeğeri');
   const residual=norm(vk.map((x,k)=>x-lambda*vm[k]))/(norm(vk)+lambda*norm(vm)),periodS=2*Math.PI/Math.sqrt(lambda),gammaLocal=dot(v,fLocal),gammaFull=dot(v,fFull);
   need([residual,periodS,gammaLocal,gammaFull].every(finite)&&residual<1e-6&&periodS<=profile.TLD&&rel(periodS,h.periodS)<1e-6&&close(residual,h.residual,1e-7)&&close(gammaLocal,h.gammaLocal,1e-6)&&close(gammaFull,h.gammaFull,1e-6),'Ortak mod yeniden hesaplama');
   if(h.source==='GAP')need(lambda>h.gapLower&&lambda<h.gapUpper,'Ortak boşluk sınırı');
   for(const a of checked){
    const mc=Math.abs(dot(a.v,vm)),kc=Math.abs(dot(a.v,vk))/Math.sqrt(a.lambda*lambda);
    need(finite(mc)&&finite(kc)&&mc<1e-6&&kc<1e-6,'Ortak mod kümesi kütle/rijitlik dikliği');
    // Repeated roots are valid within one audited eigenspace, but a
    // cross-source near-root must be recovered together, not split here.
    need(a.source===h.source||rel(a.lambda,lambda)>1e-5,'Aramalar arası çakışan/yakın özdeğer');
    maxMassCross=Math.max(maxMassCross,mc);maxStiffnessCross=Math.max(maxStiffnessCross,kc);
   }
   const full=T.map(row=>row.reduce((s,[j,c])=>s+c*v[j],0));need(full.every(finite),'Ortak fiziksel dönüşüm');
   capturedLocal+=gammaLocal**2;capturedFull+=gammaFull**2;maxResidual=Math.max(maxResidual,residual);
   checked.push({mode:checked.length+1,source:h.source,sourceMode:h.mode,gapLower:h.gapLower??null,gapUpper:h.gapUpper??null,v,vm,full,lambda,periodS,residual,gammaLocal,gammaFull,SaG:vertical69j.ordinate(profile,periodS)});
  }
  need(capturedLocal<=localEstimate*(1+1e-5)+1e-10&&capturedFull<=fullPhysicalUpper*(1+1e-5)+1e-10,'Ortak katılım kütlesi aşımı');
  const correlation=checked.map(a=>checked.map(b=>spectrum63gRho(a.periodS,b.periodS)));
  const order=['N','Vy','Vz','T','My','Mz'],units=['kN','kN','kN','kNm','kNm','kNm'];
  need(Array.isArray(parts)&&parts.length>0&&new Set(parts.map(f=>f.id)).size===parts.length&&parts.length*checked.length*12<=100000&&typeof operator==='function','Ortak fiziksel kapsam/çıktı sınırı');
  const ritzIndexes=checked.map((v,i)=>v.source==='RITZ'?i:-1).filter(i=>i>=0);
  const records=parts.map(f=>{
   need(f.kind==='frame'&&typeof f.id==='string'&&Array.isArray(f.dofs)&&f.dofs.length===12&&new Set(f.dofs).size===12&&f.dofs.every(i=>Number.isInteger(i)&&i>=1&&i<=N),'Ortak çubuk kimliği');
   const op=operator(f),xyz=[f.from,f.to];need(op.order?.join()===order.join()&&op.units?.join()===units.join()&&op.stations?.length===2&&op.stations.every((s,i)=>s.at===['I','J'][i]&&s.xyzM?.length===3&&s.xyzM.every((v,k)=>close(v,xyz[i]?.[k],1e-9)))&&op.axes?.length===3&&op.axes.every((row,i)=>row.length===3&&row.every((v,k)=>close(v,f.axes?.[i]?.[k],1e-9))),'Ortak fiziksel istasyon/eksen');
   const q=checked.map(v=>op.evaluate(f.dofs.map(i=>v.full[i-1])).values);
   need(q.every(v=>v?.length===2&&v.every(a=>a.length===6&&a.every(finite))),'Ortak işaretli modal kuvvet');
   const ritzCorrelation=ritzIndexes.map(i=>ritzIndexes.map(j=>correlation[i][j]));
   const combine=x=>spectrum63gCombine(x,correlation).cqc,ritz=x=>ritzIndexes.length?spectrum63gCombine(ritzIndexes.map(i=>x[i]),ritzCorrelation).cqc:0;
   return {id:f.id,element:f.element,parent:f.parent??f.id,order,units,stations:op.stations.map((s,i)=>({...s,components:order.map((key,k)=>{
    const localVectors=checked.map((v,j)=>q[j][i][k]*v.gammaLocal*v.SaG*g/v.lambda),fullVectors=checked.map((v,j)=>q[j][i][k]*v.gammaFull*v.SaG*g/v.lambda);
    need(localVectors.every(finite)&&fullVectors.every(finite),'Ortak işaretli spektral kuvvet taşması');
    const localCqc=combine(localVectors),fullCqc=combine(fullVectors),ritzLocalCqc=ritz(localVectors),ritzFullCqc=ritz(fullVectors);
    need([localCqc,fullCqc,ritzLocalCqc,ritzFullCqc].every(v=>finite(v)&&v>=0),'Ortak CQC genliği');
    return {key,unit:units[k],localVectors,fullVectors,localCqc,fullCqc,ritzLocalCqc,ritzFullCqc};
   })}))};
  });
  return {...result,status:'UNIFIED_PARTIAL_SPECTRUM_DIAGNOSTIC',ritzCount:selected.length,gapCount:recovered.length,count:checked.length,maxResidual,maxMassCross,maxStiffnessCross,capturedLocalMassT:capturedLocal,capturedFullMassT:capturedFull,localEstimateT:localEstimate,fullPhysicalUpperT:fullPhysicalUpper,observedLocalMassRatio:capturedLocal/localEstimate,observedFullPhysicalMassRatio:capturedFull/fullPhysicalUpper,modes:checked.map(({v,vm,full,...m})=>m),correlation,records};
 }catch(err){return {...result,reason:err.message}}
}
// Inventory the represented pencil, not the engineering model's adequacy.
// For SPD K, K^-1/2 M K^-1/2 has one positive reciprocal eigenvalue
// per finite positive root. Exact zero rows and an interval-positive
// active principal mass block certify rank for this represented pencil.
// A singular *nonzero* block is intentionally unresolved (no guessed rank).
function specialVerticalMassRank({M,budget={work:0,limit:12000000}}={}){
 const result={status:'UNRESOLVED',scope:'REPRESENTED_MASS_RANK_ONLY',rank:null,rankUpper:null,intervalVerified:false,designAllowed:false};
 const finite=Number.isFinite,need=(v,m)=>{if(!v)throw Error(m)};
 try{
  const n=M?.length;need(Array.isArray(M)&&Number.isInteger(n)&&n>0&&n<=2400&&M.every(r=>r instanceof Map),'Kütle rank boyutu');
  const active=[];let nnz=0;
  for(let i=0;i<n;i++){let nonzero=false;for(const [j,v] of M[i]){
   need(Number.isInteger(j)&&j>=0&&j<n&&finite(v)&&v===(M[j].get(i)??0)&&++nnz<=600000,'Kütle simetri/sonluluk');if(v!==0)nonzero=true;
  }if(nonzero)active.push(i);}
  const upper=active.length;result.rankUpper=upper;result.activeDofs=upper;result.zeroRows=n-upper;
  if(!upper)return {...result,status:'INTERVAL_MASS_RANK',rank:0,intervalVerified:true};
  // A PSD matrix cannot have nonzero off-diagonal entries on a zero
  // diagonal; no regularization or tolerance-based zeroing is allowed.
  need(active.every(i=>(M[i].get(i)??0)>0),'Sıfır/negatif köşegenli etkin kütle');
  const indices=new Map(active.map((j,i)=>[j,i]));
  const A=active.map(j=>new Map([...M[j]].filter(([k,v])=>v!==0&&indices.has(k)).map(([k,v])=>[indices.get(k),v])));
  const count=specialVerticalInertiaCount({K:A,M:A.map(()=>new Map()),shift:0,budget});
  if(!(count.intervalVerified&&count.negative===0&&count.positive===upper))return {...result,reason:count.reason??'Etkin kütle bloğu pozitifliği/rankı doğrulanamadı',count};
  return {...result,status:'INTERVAL_MASS_RANK',rank:upper,intervalVerified:true,count};
 }catch(err){return {...result,reason:err.message}}
}
// Only modes above a verified positive lambda checkpoint fall in the
// short-period band. Sa(T)*T is nondecreasing on the existing 0<T<=TLD
// profile. No subtraction of approximate retained modal mass or energy.
// The cap remains conditional on exact physical PSD stiffness domination.
function specialVerticalHighFrequencyBound({profile,g,checkpointLambda,physicalUpper,fullPhysicalUpper,localStiffnessDiagonal}={}){
 const total=specialVerticalPhysicalForceBound({profile,g,localMassUpper:physicalUpper,fullMassUpper:fullPhysicalUpper,localStiffnessDiagonal});
 if(!Number.isFinite(checkpointLambda)||checkpointLambda<=(2*Math.PI/profile.TLD)**2)throw Error('Yüksek frekans sınırı');
 const maxPeriodS=Math.min(profile.TLD,2*Math.PI/Math.sqrt(checkpointLambda)),Sa=vertical69j.ordinate(profile,maxPeriodS);
 // Small outward numerical padding is not an interval certificate.
 const factor=Math.min(total.spectralVelocityFactor,g*Sa*maxPeriodS/(2*Math.PI))*(1+1e-12);
 if(!Number.isFinite(factor)||factor<=0)throw Error('Yüksek frekans spektral çarpanı');
 const localUpper=factor*Math.sqrt(physicalUpper*localStiffnessDiagonal),fullUpper=factor*Math.sqrt(fullPhysicalUpper*localStiffnessDiagonal);
 if(![localUpper,fullUpper].every(Number.isFinite))throw Error('Yüksek frekans kuvvet sınırı taşması');
 return {scope:'CONDITIONAL_ABOVE_CHECKPOINT_ONLY',maxPeriodS,checkpointLambda,spectralVelocityFactor:factor,localUpper,fullUpper,omittedStationForceBoundVerified:false};
}
function specialVerticalUnifiedCoverage({K,M,profile,g,inertia,recovery,unified,parts,operator,physicalUpper,fullPhysicalUpper}={}){
 const locks={designAllowed:false,realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,completeModeSetVerified:false,omittedStationForceBoundVerified:false,eigenvectorLocalizationVerified:false,clusterCompleteMultiplicityVerified:false,localAdequacyConfirmed:false,verticalSpecialModalVerified:false};
 const result={...locks,status:'UNRESOLVED',scope:'REPRESENTED_ROOT_INVENTORY_AND_CONDITIONAL_HIGH_FREQUENCY_ONLY',rank:null,intervals:[],records:[]};
 const need=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,int=Number.isSafeInteger;
 try{
  const n=K?.length;
  need(int(n)&&n>0&&n<=2400&&M?.length===n&&profile?.TLD===3,'Ortak sayım boyutu');
  need(unified?.status==='UNIFIED_PARTIAL_SPECTRUM_DIAGNOSTIC'&&['MATCHED_GAP_MODES_DIAGNOSTIC','NO_VERIFIED_GAPS'].includes(recovery?.status)&&[unified,recovery].every(v=>Object.keys(locks).every(k=>!(k in v)||v[k]===false)),'Ortak sayım güvenlik kilidi');
  const plan=specialVerticalGapPlan({inertia,dimension:n,maxModes:40});
  need(['GAP_PREFIX_SEARCH_PLANNED','NO_VERIFIED_GAPS'].includes(plan.status)&&((recovery.status==='NO_VERIFIED_GAPS')===(plan.status==='NO_VERIFIED_GAPS')),'Özgün aralık sayımları doğrulanmadı');
  const modes=unified.modes;
  need(Array.isArray(modes)&&modes.length===unified.count&&modes.length<=80&&new Set(modes.map(v=>v.mode)).size===modes.length&&modes.every(m=>int(m.mode)&&int(m.sourceMode)&&m.sourceMode>0&&finite(m.lambda)&&m.lambda>plan.cutoffHigh&&['RITZ','GAP'].includes(m.source)),'Ortak mod kimlikleri');
  const ritz=modes.filter(m=>m.source==='RITZ'),gap=modes.filter(m=>m.source==='GAP');
  need(ritz.length===unified.ritzCount&&gap.length===unified.gapCount&&gap.length===recovery.recoveredCount&&new Set(ritz.map(m=>m.sourceMode)).size===ritz.length&&new Set(gap.map(m=>m.sourceMode)).size===gap.length,'Ortak mod sayıları / kaynak kimliği tekrarı');
  const cp=inertia.largestVerifiedCheckpoint;
  // The largest verified endpoint can be a lower bracket edge when the
  // interval budget was exhausted. Do not promote unresolved later edges.
  const endpoints=inertia.brackets.flatMap(b=>[[b.lowerLambda,b.lower],[b.upperLambda,b.upper]]).filter(([x,r])=>x>plan.cutoffHigh&&r.intervalVerified===true).sort((a,b)=>a[0]-b[0]);
  const maximal=endpoints.at(-1),outside=inertia.outsideSpectrumLongPeriodCount;
  const rank=specialVerticalMassRank({M});result.rank=rank;
  need(rank.rankUpper!==null&&outside<=rank.rankUpper&&(rank.rank===null||outside<=rank.rank),'Kütle rankı/spektrum kesim sayımı çelişkisi');
  // No later certified endpoint: still expose independent mass rank and
  // the cutoff count, but never invent a prefix or a tail frequency bound.
  if(!maximal&&!cp)return {...result,status:'RANK_ONLY_ROOT_INVENTORY',finiteRootCount:rank.rank,finiteInSpectrumCount:rank.rank===null?null:rank.rank-outside,possibleFiniteInSpectrumCountUpper:rank.rankUpper-outside,outsideSpectrumCount:outside,observedModeCount:modes.length,reason:'Son temsil edilen sayım ucu belirsiz; aralık aidiyeti ve yüksek frekans sınırı hesaplanmadı.'};
  need(maximal&&cp&&cp.lambda===maximal[0]&&cp.negative===maximal[1].negative&&cp.lambda>plan.cutoffHigh&&int(cp.negative)&&cp.negative>=outside,'Son temsil edilen sayım ucu belirsiz');
  const through=cp.negative-outside;
  need(cp.negative<=rank.rankUpper&&(rank.rank===null||cp.negative<=rank.rank),'Kütle rankı/sayım çelişkisi');
  const seen=new Set();
  // A matched interval is an arithmetic occupancy match, not localization.
  for(const b of inertia.brackets){
   const h=ritz.filter(v=>b.modes.includes(v.sourceMode));
   need(h.length===b.modes.length&&h.every(m=>m.lambda>b.lowerLambda&&m.lambda<b.upperLambda&&!seen.has(m.mode)),'Ritz aralık / ortak mod eşleşmesi');
   h.forEach(m=>seen.add(m.mode));
   const matched=b.status==='MATCHED_INTERVAL_MULTIPLICITY'&&b.lowerLambda>plan.cutoffHigh;
   result.intervals.push({kind:'RITZ',lowerLambda:b.lowerLambda,upperLambda:b.upperLambda,representedCount:b.multiplicity,modeCount:h.length,matched,localized:false});
  }
  need(Array.isArray(recovery.gaps)&&recovery.gaps.length===plan.gaps.length,'Boşluk kayıt kapsamı');
  for(const p of plan.gaps){
   const r=recovery.gaps.find(v=>v.lowerLambda===p.lowerLambda&&v.upperLambda===p.upperLambda);
   need(r&&r.multiplicity===p.multiplicity&&r.plannedStatus===p.status,'Boşluk sayımı/plan kimliği');
   const h=gap.filter(v=>v.gapLower===p.lowerLambda&&v.gapUpper===p.upperLambda);
   const matched=r.status==='MATCHED_GAP_MODES_DIAGNOSTIC';
   need(matched?h.length===p.multiplicity&&r.recoveredCount===h.length&&h.every(m=>m.lambda>p.lowerLambda&&m.lambda<p.upperLambda&&r.modes.some(v=>v.mode===m.sourceMode)&&!seen.has(m.mode)):h.length===0,'Boşluk aralık / ortak mod eşleşmesi');
   h.forEach(m=>seen.add(m.mode));
   result.intervals.push({kind:'GAP',lowerLambda:p.lowerLambda,upperLambda:p.upperLambda,representedCount:p.multiplicity,modeCount:h.length,matched,localized:false});
  }
  need(seen.size===modes.length,'Ortak mod aralık aidiyeti eksik');
  const matchedRoots=result.intervals.reduce((s,v)=>s+(v.matched&&v.upperLambda<=cp.lambda?v.representedCount:0),0);
  const observedModesAboveCheckpoint=modes.filter(v=>v.lambda>cp.lambda).length;
  need(matchedRoots<=through,'Ortak aralık çokluk aşımı');
  const finiteRootCount=rank.intervalVerified?rank.rank:null,above=finiteRootCount===null?null:finiteRootCount-cp.negative;
  const countOutsideMatchedIntervalsThroughCheckpoint=through-matchedRoots;
  const tailPossible=above===null||above>0;
  need(Array.isArray(parts)&&parts.length>0&&parts.length<=8333,'Yüksek frekans kesit kaynak sınırı');
  // Separate cap for roots strictly above checkpoint, even when lower
  // interval occupancy is incomplete. It does NOT bound those lower roots.
  const records=tailPossible?parts.map(f=>{
   let diagonal=null;try{diagonal=specialVerticalFrameDiagonal(f,operator(f))}catch(_){}
   return {id:f.id,element:f.element,stations:['I','J'].map((at,i)=>({at,components:['N','Vy','Vz','T','My','Mz'].map((key,k)=>({key,unit:k<3?'kN':'kNm',highFrequencyBound:diagonal?specialVerticalHighFrequencyBound({profile,g,checkpointLambda:cp.lambda,physicalUpper,fullPhysicalUpper,localStiffnessDiagonal:diagonal[i*6+k]}):null}))}))};
  }):[];
  return {...result,status:'REPRESENTED_ROOT_INVENTORY',highestCheckpointLambda:cp.lambda,outsideSpectrumCount:outside,rootCountThroughCheckpoint:through,matchedIntervalRootCount:matchedRoots,countOutsideMatchedIntervalsThroughCheckpoint,finiteRootCount,finiteInSpectrumCount:finiteRootCount===null?null:finiteRootCount-outside,rootsAboveCheckpoint:above,possibleRootsAboveCheckpointUpper:rank.rankUpper-cp.negative,observedModesAboveCheckpoint,intervalInventoryClosesThroughCheckpoint:countOutsideMatchedIntervalsThroughCheckpoint===0,records};
 }catch(err){return {...result,reason:err.message}}
}
// Conditional reduction + physical-base beta on X/Y alone. Static S/H
// baselines and original matched targeted E_Z are reused without alteration.
// The additional gap diagnostic is NOT merged; no design or shifted claims.
function specialVerticalScaledCandidates({partial,special,physicalBase,scaled,reduction,actions,req,locks,matches,componentCandidates}={}){
 const required=['realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','fullShiftAuthorized','adequacyConfirmed','designAllowed','normVerified'];
 const safe={...Object.fromEntries(required.map(k=>[k,false])),verticalSpecialModalVerified:false,localAdequacyConfirmed:false,combinedContactVerified:false,simultaneousVector:false,completeModeSetVerified:false,omittedStationForceBoundVerified:false,verticalEarthquakeVerified:false,designSpectrumVerified:false,designScaleVerified:false,normativeCombinationVerified:false,clusterCompleteMultiplicityVerified:false,fullShiftVerified:false,verticalScaleApplied:false,verticalReductionApplied:false,approximateVerticalApplied:false,gapRecoveryIncluded:false};
 const identity={modelHash:req?.modelHash??null,inputHash:req?.inputHash??null,optionHash:req?.optionHash??null};
 const result={...identity,...safe,status:'BLOCKED',systems:[],cases:[],branches:[],candidateCount:0,matchedCaseCount:0,matchedSystemCount:0,scaleApplied:false,reductionApplied:false,scope:'Ayrı koşullu fiziksel taban β ve beyanlı R/D/I yalnız kaydırılmamış X/Y tek bileşen CQC genliklerine uygulanır. G+Q+0,2S / 0,9G+H işaretli statik değerler ve özgün eşleşmiş hedeflenmiş düşey Ritz genliği değiştirilmez. Yeni boşluk modları eklenmez; tam dışmerkezlik, birleşik temas, normatif birleşim ve tasarım doğrulanmadı.'};
 const need=(v,m)=>{if(!v)throw Error(m)},finite=Number.isFinite,close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),str=v=>typeof v==='string'&&v.trim().length>0;
 const eq=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]),vec=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(finite),nearVec=(a,b)=>vec(a,b?.length)&&vec(b,b?.length)&&a.every((v,i)=>close(v,b[i])),matrix=(A,n,m)=>Array.isArray(A)&&A.length===n&&A.every(v=>vec(v,m));
 const id=v=>v&&matches(v,req)&&Object.keys(identity).every(k=>v[k]===req[k]),locked=(v,strict=true)=>v&&Object.keys(locks).every(k=>strict?v[k]===false:!(k in v)||v[k]===false)&&Object.keys(safe).every(k=>!(k in v)||v[k]===false);
 const weightsEqual=(a,b)=>a&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>a[k]===b[k]);
 const specs=[{id:'GQ_S',weights:{G:1,Q:1,S:.2,H:0},verticalSign:.3},{id:'G09_H',weights:{G:.9,Q:0,S:0,H:1},verticalSign:-.3}];
 const order=['N','Vy','Vz','T','My','Mz'],units=['kN','kN','kN','kNm','kNm','kNm'];
 const horizontal=['X','Y'].flatMap(main=>[-1,1].flatMap(sx=>[-1,1].map(sy=>({id:main+(sx>0?'+':'-')+(sy>0?'+':'-'),cx:(main==='X'?1:.3)*sx,cy:(main==='Y'?1:.3)*sy}))));
 const correlation=(C,P,limit)=>{
  need(Array.isArray(P)&&P.length>=1&&P.length<=limit&&P.every(v=>finite(v)&&v>0)&&matrix(C,P.length,P.length),'CQC periyot/korelasyon kapsamı');
  const R=P.map(a=>P.map(b=>spectrum63gRho(a,b)));
  need(C.every((r,i)=>r.every((v,j)=>v>=0&&v<=1+1e-8&&close(v,R[i][j],1e-10))),'Yeniden hesaplanan CQC korelasyonu');return R;
 };
 const cqc=(v,C,declared)=>{
  need(vec(v,C.length)&&finite(declared)&&declared>=0,'İşaretli modal vektör/genlik');
  const a=spectrum63gCombine(v,C).cqc;need(finite(a)&&a>=0&&close(a,declared),'CQC genlik farkı');return a;
 };
 const extrema=(s,x,y,z,sign)=>{
  const h=componentCandidates(s,x,y);
  need(vec(h.values,8)&&h.values.every((v,i)=>close(v,s+horizontal[i].cx*x+horizontal[i].cy*y)),'100/30 yatay aday aritmetiği');
  const values=horizontal.flatMap((v,i)=>[-1,1].map(zSign=>({id:v.id+'/Z'+(zSign>0?'+':'-'),horizontalCaseId:v.id,zSign,value:h.values[i]+sign*zSign*z})));
  need(values.every(v=>finite(v.value)),'Koşullu aday taşması');
  const min=Math.min(...values.map(v=>v.value)),max=Math.max(...values.map(v=>v.value)),rad=Math.max(x+.3*y,.3*x+y)+.3*z;
  need(close(min,s-rad)&&close(max,s+rad),'Özel düşey zarf kapanışı');
  return {min,max,minCase:values.find(v=>v.value===min).id,maxCase:values.find(v=>v.value===max).id,values};
 };
 try{
  if(partial?.status==='NOT_REQUESTED'||physicalBase?.status==='NOT_REQUESTED'||reduction?.status==='NOT_REQUESTED'||scaled?.status==='NOT_REQUESTED')return {...result,status:'NOT_REQUESTED'};
  need(Object.values(identity).every(str)&&locks&&required.every(k=>locks[k]===false)&&Object.values(locks).every(v=>v===false)&&typeof matches==='function'&&typeof componentCandidates==='function','İstek/güvenlik kilidi');
  const red=reduction?.elementActions;
  need(partial?.status==='CONDITIONAL_SPECIAL_VERTICAL_PARTIAL_COMPONENT_CANDIDATES'&&special?.status==='PARTIAL_SPECIAL_VERTICAL_SPECTRUM_DIAGNOSTIC'&&physicalBase?.status==='DECLARED_NO_BASEMENT_PHYSICAL_CUT'&&scaled?.status==='CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES'&&reduction?.status==='DECLARED_REDUCED_HORIZONTAL_DIAGNOSTIC'&&red?.status==='REDUCED_MODAL_ELEMENT_STATISTICS'&&actions?.status==='SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC'&&[partial,special,physicalBase,scaled,reduction,red,actions].every(v=>id(v)&&locked(v)),'Aynı özel düşey ve azaltılmış fiziksel taban verileri gerekli');
  need(partial.scaleApplied===false&&partial.reductionApplied===false&&physicalBase.scaleApplied===false&&reduction.scaleApplied===false&&red.scaleApplied===false&&actions.scaleApplied===false&&actions.directionCombinationApplied===false&&scaled.scaleApplied===true,'Ayrı kaydırılmamış ölçek durumları');
  const contactHash=partial.contactHash,geometryHash=partial.geometryHash;
  need(str(contactHash)&&str(geometryHash)&&[special,scaled].every(v=>v.contactHash===contactHash&&v.geometryHash===geometryHash)&&actions.contactHash===contactHash&&[actions,physicalBase,reduction,red].every(v=>(!('contactHash'in v)||v.contactHash===contactHash)&&(!('geometryHash'in v)||v.geometryHash===geometryHash)),'Temas/geometri kimliği uyuşmuyor');
  const n=actions.modeCount,P=actions.periodsS;
  need(Number.isInteger(n)&&n>=2&&n<=32&&P?.length===n&&red.modeCount===n,'Yatay ortak mod boyutu');
  const C=correlation(actions.correlation,P,32);
  const p=reduction.parameters,profile=reduction.profile,scaleProfile=profile?.scale;
  need(p&&profile?.confirm===true&&str(profile.source)&&[1,1.2,1.5].includes(profile.I)&&p.I===profile.I&&finite(p.SDS)&&p.SDS>0&&finite(p.SD1)&&p.SD1>0&&p.TB>0&&p.TB<=6&&close(p.TB,p.SD1/p.SDS,1e-12)&&close(p.TA,.2*p.TB,1e-12)&&p.TL===6&&p.damping===.05&&special.profile?.SDS===p.SDS&&special.profile?.SD1===p.SD1,'Yatay/düşey ortak beyanlı spektrum');
  need(scaleProfile?.confirm===true&&str(scaleProfile.source)&&['A1_B2_B3_DECLARED','NONE_TABLE36_DECLARED','UNKNOWN'].includes(scaleProfile.irregularity)&&scaleProfile.base?.confirm===true&&scaleProfile.base.kind==='NO_BASEMENT_DECLARED'&&str(scaleProfile.base.source)&&finite(scaleProfile.base.baseZM)&&physicalBase.declaration?.confirm===true&&physicalBase.declaration.kind===scaleProfile.base.kind&&physicalBase.declaration.source===scaleProfile.base.source&&physicalBase.declaration.baseZM===scaleProfile.base.baseZM&&close(physicalBase.baseZ,scaleProfile.base.baseZM)&&finite(physicalBase.massT)&&physicalBase.massT>0,'Açık fiziksel taban ve ölçek beyanı');
  const gammas=scaleProfile.irregularity==='A1_B2_B3_DECLARED'?[.9]:scaleProfile.irregularity==='NONE_TABLE36_DECLARED'?[.8]:[.8,.9];
  need(Array.isArray(reduction.directions)&&reduction.directions.length===2&&Array.isArray(physicalBase.directions)&&physicalBase.directions.length===2,'Yatay iki yön');
  let gravity=null;
  const factors=['X','Y'].map((axis,k)=>{
   const param=p[axis],decl=profile[axis],dr=reduction.directions[k],phys=physicalBase.directions[k],sc=phys.scale,period=scaleProfile[axis];
   need(param&&decl&&param.R===decl.R&&param.D===decl.D&&finite(param.R)&&param.R/p.I>=1&&finite(param.D)&&param.D>=1&&dr.axis===axis&&phys.axis===axis&&Array.isArray(dr.modes)&&dr.modes.length===n&&Array.isArray(phys.modes)&&phys.modes.length===n,'Yönsel R/D/I veya mod kapsamı');
   const f=dr.modes.map((m,i)=>{
    const s=spectrum68uh.ordinate(p,P[i],axis);
    need(m.mode===i+1&&close(m.periodS,P[i])&&close(m.T,P[i])&&s.Ra>=1&&close(m.Ra,s.Ra)&&close(m.Sae,s.Sae)&&close(m.SaR,s.SaR)&&close(m.factor,1/s.Ra,1e-10)&&finite(m.elasticInertiaKN)&&m.elasticInertiaKN>=0&&close(m.reducedInertiaKN,m.elasticInertiaKN/s.Ra),'Azaltma mod katsayısı/ordinat uyuşmazlığı');return 1/s.Ra;
   });
   cqc(dr.modes.map(v=>v.reducedInertiaKN),C,dr.totalModelInertiaCqcKN);
   const inertia=phys.modes.map((v,i)=>{need(v.mode===i+1&&close(v.periodS,P[i])&&finite(v.gammaPart)&&finite(v.inertiaKN)&&finite(v.restoringKN)&&finite(v.error)&&v.error>=0&&v.error<2e-5&&close(v.inertiaKN,v.restoringKN,2e-5),'Fiziksel taban mod dengesi');return v.inertiaKN});
   cqc(inertia,C,phys.modalKN);cqc(phys.modes.map(v=>v.restoringKN),C,phys.restoringCqcKN);
   need(close(phys.modalKN,phys.restoringCqcKN,2e-5)&&finite(phys.maxConstraintError)&&phys.maxConstraintError>=0&&phys.maxConstraintError<1e-9&&phys.modalKN>0&&sc?.status==='CONDITIONAL_PHYSICAL_BASE_SCALE'&&sc.axis===axis&&locked(sc)&&sc.scaleApplied===false&&close(sc.massT,physicalBase.massT)&&close(sc.modalKN,phys.modalKN)&&sc.irregularity===scaleProfile.irregularity,'Fiziksel taban denetimi');
   need(period&&finite(period.Tp)&&period.Tp>0&&finite(period.TpA)&&period.TpA>0&&sc.Tp===period.Tp&&sc.TpA===period.TpA,'Fiziksel taban periyot beyanı');
   const limit=1.4*period.TpA,T=Math.min(period.Tp,limit),spec=spectrum68uh.ordinate(p,T,axis);
   need(close(sc.limitS,limit)&&close(sc.periodS,T)&&sc.periodClipped===(period.Tp>limit)&&Object.keys(spec).every(key=>close(sc.spec?.[key],spec[key]))&&finite(sc.minKN)&&sc.minKN>0&&finite(sc.spectralKN)&&sc.spectralKN>0,'Fiziksel ölçek spektrum aritmetiği');
   const g=sc.minKN/(.04*physicalBase.massT*p.I*p.SDS);
   need(finite(g)&&g>0&&(gravity===null||close(g,gravity))&&close(sc.spectralKN,physicalBase.massT*g*spec.SaR)&&close(sc.equivalentKN,Math.max(sc.minKN,sc.spectralKN))&&sc.equivalentKN>0,'Fiziksel eşdeğer taban aritmetiği');
   gravity=g;
   need(Array.isArray(sc.candidates)&&eq(sc.candidates.map(v=>v.gammaE),gammas)&&sc.candidates.every(v=>close(v.beta,Math.max(1,v.gammaE*sc.equivalentKN/phys.modalKN),1e-9)&&close(v.scaledModalKN,v.beta*phys.modalKN)&&v.beta>=1),'Fiziksel β aday aritmetiği');return f;
  });
  const branches=gammas.map((gammaE,i)=>({id:'gamma-'+gammaE,gammaE,betaX:Math.max(1,gammaE*physicalBase.directions[0].scale.equivalentKN/physicalBase.directions[0].modalKN),betaY:Math.max(1,gammaE*physicalBase.directions[1].scale.equivalentKN/physicalBase.directions[1].modalKN)}));
  need(Array.isArray(scaled.branches)&&scaled.branches.length===branches.length&&branches.every((v,i)=>v.id===scaled.branches[i].id&&v.gammaE===scaled.branches[i].gammaE&&close(v.betaX,scaled.branches[i].betaX,1e-9)&&close(v.betaY,scaled.branches[i].betaY,1e-9)),'Fiziksel ölçek dal kimliği');
  const byId=(a,label)=>{need(Array.isArray(a)&&a.length>0&&a.length<=30000&&a.every(v=>str(v?.id)),label);const m=new Map(a.map(v=>[v.id,v]));need(m.size===a.length,label+' tekrarı');return m};
  const orig=byId(actions.parts,'Özgün parça'),reduced=byId(red.parts,'Azaltılmış parça'),scaledMap=byId(scaled.records,'Ölçekli parça');
  need(Array.isArray(physicalBase.upperPartIds)&&physicalBase.upperPartIds.length>0&&physicalBase.upperPartIds.length<=orig.size,'Üstyapı fiziksel parça kapsamı');
  const upper=new Set(physicalBase.upperPartIds);
  need(upper.size===physicalBase.upperPartIds.length&&upper.size===scaledMap.size&&reduced.size===orig.size&&[...orig].every(([k,v])=>reduced.get(k)?.cls===v.cls&&upper.has(k)===(v.cls!=='raft')&&(!upper.has(k)||scaledMap.get(k)?.element===v.element&&scaledMap.get(k)?.cls===v.cls)),'Aynı tam üstyapı/fiziksel parça kapsamı');
  const geo=hash65a(center65a.canonical(actions.parts.map(v=>({id:v.id,element:v.element,kind:v.kind,cls:v.cls,dofs:v.dofs,axes:v.axes,stations:v.stations.map(s=>({at:s.at,...(s.barycentric?{barycentric:s.barycentric}:{}),xyzM:s.xyzM})),order:v.order,units:v.units}))));
  need(geo===geometryHash,'Fiziksel modal geometri özeti uyuşmuyor');
  need(Array.isArray(scaled.cases)&&scaled.cases.length===2&&new Set(scaled.cases.map(v=>v.id)).size===2,'Ölçekli kaynak statik durum kapsamı');
  const scaledCases=scaled.cases.filter(c=>c.status==='MATCHED_PARTIAL_ELASTIC_CANDIDATES');
  need(scaledCases.some(v=>v.id==='GQ')&&scaledCases.every(v=>v.contactHash===contactHash&&['GQ','G09'].includes(v.id)&&weightsEqual(v.weights,v.id==='GQ'?{G:1,Q:1}:{G:.9,Q:0})),'Ölçekli kaynak temas durumu');
  const scaledIds=scaledCases.map(v=>v.id);
  need(Array.isArray(partial.cases)&&partial.cases.length===2&&new Set(partial.cases.map(v=>v.id)).size===2,'Özel düşey iki statik durum');
  const cases=specs.map(v=>{const row=partial.cases.find(c=>c.id===v.id);need(row&&weightsEqual(row.weights,v.weights)&&row.verticalSign===v.verticalSign&&locked(row,false),'Özel düşey statik ağırlık/işaret');need(row.status==='BLOCKED'||row.status==='STATIC_EFFECTS_CONTACT_MATCHED'&&row.contactHash===contactHash,'Özel düşey ayrı temas durumu');return {...v,status:row.status,contactHash:row.contactHash??null,reason:row.reason??null}});
  const accepted=cases.filter(v=>v.status==='STATIC_EFFECTS_CONTACT_MATCHED');
  need(accepted.length>0&&partial.matchedCaseCount===accepted.length,'Özel düşey eşleşmiş statik durum sayısı');
  const ids=accepted.map(v=>v.id);
  need(Array.isArray(special.systems)&&special.systems.length>0&&special.systems.length<=4&&Array.isArray(partial.systems)&&partial.systems.length===special.systems.length&&new Set(special.systems.map(v=>v.seed)).size===special.systems.length&&new Set(partial.systems.map(v=>v.seed)).size===partial.systems.length&&partial.systems.every(v=>special.systems.some(s=>s.seed===v.seed)),'Ayrı özel düşey sistem eşleşmesi');
  result.cases=cases;result.branches=branches;result.matchedCaseCount=accepted.length;
  let total=0,work=0;
  result.systems=partial.systems.map(sys=>{
   const summary={seed:sys.seed,status:'BLOCKED',records:[],candidateCount:0,matchedCaseCount:0};
   try{
    need(sys.status==='MATCHED_SYSTEM_PARTIAL_COMPONENT_CANDIDATES'&&locked(sys,false),'Özgün özel düşey sistem eşleşmedi');
    const v=special.systems.find(v=>v.seed===sys.seed),t=v.targetedModes;
    need(v.status==='PARTIAL_RETAINED_GLOBAL_MODES'&&locked(v)&&v.contactHash===contactHash&&v.geometryHash===geometryHash&&t?.status==='MATCHED_RITZ_PARTIAL_SPECTRUM'&&id(t)&&locked(t,false)&&['verticalSpecialModalVerified','completeModeSetVerified','omittedStationForceBoundVerified','localAdequacyConfirmed','combinedContactVerified','simultaneousVector'].every(k=>t[k]===false)&&t.contactHash===contactHash&&t.geometryHash===geometryHash,'Özgün hedeflenmiş Ritz kimliği/kilidi');
    const modes=t.modes;
    need(Array.isArray(modes)&&modes.length>=1&&modes.length<=40&&sys.modeCount===modes.length&&new Set(modes.map(m=>m.mode)).size===modes.length&&modes.every(m=>Number.isInteger(m.mode)&&m.mode>0&&finite(m.lambda)&&m.lambda>0&&finite(m.residual)&&m.residual>=0&&m.residual<1e-6&&finite(m.periodS)&&m.periodS>0&&m.periodS<=3&&close(m.periodS,2*Math.PI/Math.sqrt(m.lambda))),'Özgün hedeflenmiş mod kapsamı');
    const Cz=correlation(t.correlation,modes.map(m=>m.periodS),40),target=byId(t.records,'Hedeflenmiş çubuk'),prior=byId(sys.records,'Özgün özel düşey çubuk');
    const expected=actions.parts.filter(f=>f.kind==='frame'&&f.element===sys.seed);
    need(expected.length>0&&target.size===expected.length&&prior.size===expected.length&&expected.every(f=>target.has(f.id)&&prior.has(f.id)&&upper.has(f.id)&&['beam','column'].includes(f.cls)),'Özel düşey üstyapı fiziksel çubuk kapsamı');
    const count=expected.length*12*16*accepted.length*branches.length;
    need(sys.matchedCaseCount===accepted.length&&sys.candidateCount===count/branches.length&&total+count<=300000,'Özel düşey ölçekli çıktı/adet sınırı');
    const records=sys.records.map(f=>{
     const a=orig.get(f.id),b=reduced.get(f.id),q=scaledMap.get(f.id),z=target.get(f.id);
     need(a&&b&&q&&z&&str(a.parent)&&a.parent===f.parent&&a.parent===z.parent&&a.element===f.element&&f.element===z.element&&f.element===sys.seed&&a.cls===f.cls&&b.cls===f.cls&&q.cls===f.cls&&q.element===f.element&&f.kind==='frame'&&a.kind==='frame'&&eq(f.order,order)&&eq(z.order,order)&&eq(a.order,order)&&eq(f.units,units)&&eq(z.units,units)&&eq(a.units,units)&&[a,b,q,z,f].every(v=>Array.isArray(v.stations)&&v.stations.length===2),'Fiziksel özel düşey parça/bileşen kimliği');
     return {id:f.id,parent:f.parent,element:f.element,cls:f.cls,kind:f.kind,order:f.order.slice(),units:f.units.slice(),stations:f.stations.map((s,i)=>{
      const A=a.stations[i],B=b.stations[i],Q=q.stations[i],Z=z.stations[i];
      need(s.at===['I','J'][i]&&[A,B,Q,Z].every(v=>v.at===s.at)&&vec(s.xyzM,3)&&nearVec(A.xyzM,s.xyzM)&&nearVec(Z.xyzM,s.xyzM)&&[s,Q,Z].every(v=>Array.isArray(v.components)&&v.components.length===6)&&Array.isArray(A.directions)&&A.directions.length===2&&Array.isArray(B.directions)&&B.directions.length===2,'Aynı fiziksel I/J istasyon');
      work+=4*n*n*21;need(work<=180000000,'Azaltılmış istasyon denetim kaynak sınırı');
      const xy=A.directions.map((d,k)=>{
       const rd=B.directions[k];need(d.axis===['X','Y'][k]&&rd.axis===d.axis&&matrix(d.vectors,n,6)&&vec(d.cqc,6)&&vec(d.srss,6)&&matrix(d.covariance,6,6)&&vec(rd.cqc,6)&&vec(rd.srss,6)&&matrix(rd.covariance,6,6),'İşaretli/azaltılmış yatay istasyon kapsamı');
       const V=d.vectors.map((row,j)=>row.map(x=>x*factors[k][j])),old=actions68to.statistics(d.vectors,C),next=actions68to.statistics(V,C);
       for(const [decl,calc] of [[d,old],[rd,next]])need(nearVec(decl.cqc,calc.cqc)&&nearVec(decl.srss,calc.srss)&&decl.covariance.every((r,j)=>nearVec(r,calc.covariance[j])),'İşaretli modal vektör CQC/azaltılmış kovaryans farkı');return {elastic:old.cqc,reduced:next.cqc};
      });
      return {at:s.at,xyzM:s.xyzM.slice(),components:s.components.map((c,j)=>{
       const zz=Z.components[j],qq=Q.components[j],key=order[j],unit=units[j];
       need([c,zz,qq].every(v=>v.key===key&&v.unit===unit)&&close(c.EX,xy[0].elastic[j])&&close(c.EY,xy[1].elastic[j]),'Özgün işaretli yatay bileşen');
       const EZ=cqc(zz.fullVectors,Cz,zz.fullCqc);need(close(c.EZ,EZ),'Özgün tam düşey uyarı CQC farkı');
       need(Array.isArray(qq.baselines)&&eq(qq.baselines.map(v=>v.caseId),scaledIds)&&qq.baselines.every(v=>finite(v.staticValue)&&Array.isArray(v.branches)&&v.branches.length===branches.length),'Ölçekli kaynak bileşen durumları');
       const X=xy[0].reduced[j],Y=xy[1].reduced[j];
       for(const b of qq.baselines)for(const [k,br] of branches.entries()){
        const row=b.branches[k],EX=X*br.betaX,EY=Y*br.betaY,e=componentCandidates(b.staticValue,EX,EY);
        need(row.branchId===br.id&&close(row.EX,EX)&&close(row.EY,EY)&&close(row.min,e.min)&&close(row.max,e.max)&&row.minCase===e.minCase&&row.maxCase===e.maxCase,'Ölçekli yatay kayıt bağımsız azaltma/β farkı');
       }
       need(Array.isArray(c.baselines)&&eq(c.baselines.map(v=>v.caseId),ids),'Özgün özel düşey statik durum sırası');
       const baselines=c.baselines.map((b,k)=>{
        const spec=accepted[k],s=b.staticValue;
        need(b.caseId===spec.id&&finite(s)&&b.verticalSign===spec.verticalSign&&close(b.EZ,EZ)&&close(b.EX,c.EX)&&close(b.EY,c.EY),'Özgün statik/düşey genlik ve işaret');
        const old=extrema(s,c.EX,c.EY,EZ,spec.verticalSign);
        need(close(b.min,old.min)&&close(b.max,old.max)&&b.minCase===old.minCase&&b.maxCase===old.maxCase&&Array.isArray(b.values)&&b.values.length===16&&b.values.every((v,i)=>v.id===old.values[i].id&&v.horizontalCaseId===old.values[i].horizontalCaseId&&v.zSign===old.values[i].zSign&&close(v.value,old.values[i].value)),'Özgün özel düşey aday aritmetiği');
        return {caseId:b.caseId,staticValue:s,EZ,verticalSign:spec.verticalSign,branches:branches.map(br=>{
         const EX=br.betaX*X,EY=br.betaY*Y,z=extrema(s,EX,EY,EZ,spec.verticalSign);
         return {branchId:br.id,EX,EY,EZ,min:z.min,max:z.max,minCase:z.minCase,maxCase:z.maxCase};
        })};
       });
       return {key,unit,EZ,baselines};
      })};
     })};
    });
    total+=count;return {...summary,status:'MATCHED_SYSTEM_SCALED_PARTIAL_COMPONENT_CANDIDATES',records,candidateCount:count,matchedCaseCount:accepted.length,modeCount:modes.length};
   }catch(err){return {...summary,reason:err.message}}
  });
  result.candidateCount=total;
  if(!total)return {...result,reason:'Hiçbir özgün özel düşey sistemin azaltılmış ölçekli adayı güvenle eşleşmedi'};
  return {...result,status:'CONDITIONAL_SPECIAL_VERTICAL_SCALED_COMPONENT_CANDIDATES',contactHash,geometryHash,scaleApplied:true,reductionApplied:true,matchedSystemCount:result.systems.filter(v=>v.status==='MATCHED_SYSTEM_SCALED_PARTIAL_COMPONENT_CANDIDATES').length};
 }catch(err){return {...result,reason:err.message}}
}
// Separate conditional horizontal eccentric directions for the SAME
// targeted special vertical frame. The Z amplitude is the unchanged
// unshifted whole-excitation targeted Ritz CQC. No shifted Z solution,
// summing systems, simultaneous action vector or design force transfer.
function specialVerticalEccentricCandidates({specialScaled,fullEccentric,physicalBase,scaled,actions,req,locks,matches,componentCandidates}={}){
 const core=['realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','fullShiftAuthorized','adequacyConfirmed','designAllowed','normVerified'];
 const diagnostic={...Object.fromEntries(core.map(k=>[k,false])),verticalSpecialModalVerified:false,localAdequacyConfirmed:false,combinedContactVerified:false,simultaneousVector:false,completeModeSetVerified:false,omittedStationForceBoundVerified:false,normativeCombinationVerified:false,designSpectrumVerified:false,designScaleVerified:false,verticalEarthquakeVerified:false,clusterCompleteMultiplicityVerified:false,fullShiftVerified:false,approximateVerticalApplied:false,gapRecoveryIncluded:false,shiftedVerticalApplied:false,verticalShiftApplied:false,verticalScaleApplied:false,verticalReductionApplied:false};
 const result={...req,...diagnostic,status:'BLOCKED',systems:[],cases:[],candidateCount:0,recordedEnvelopeCandidateCount:0,evaluatedDirectionPairs:0,matchedCaseCount:0,scaleApplied:false,reductionApplied:false,scope:'Aynı özel düşey çubuk istasyonunda dört ayrı X ve dört ayrı Y kökeninin azaltılmış ve kendi koşullu β ölçekli yatay CQC büyüklükleri. Z, kaydırılmamış hedeflenmiş global Ritz modlarında tüm kütle uyarısının değişmeyen elastik CQC değeridir. 100/30 ve ±0,3 Z tek bileşen Kartezyen adayları; kaydırılmış Z, eşzamanlı vektör, birleşik temas, modal yeterlilik ve normatif tasarım doğrulanmadı.'};
 if(specialScaled?.status==='NOT_REQUESTED'||fullEccentric?.status==='NOT_REQUESTED')return {...result,status:'NOT_REQUESTED'};
 const need=(x,m)=>{if(!x)throw Error(m)},finite=Number.isFinite,nn=x=>finite(x)&&x>=0,str=x=>typeof x==='string'&&x.length>0,
  close=(a,b,t=1e-8)=>finite(a)&&finite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b)),
  equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]),
  vec=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>close(v,b[i],1e-9));
 const hashKeys=['modelHash','inputHash','optionHash'],ident=v=>v&&matches(v,req)&&hashKeys.every(k=>v[k]===req[k]);
 const locked=v=>v&&Object.keys(locks).every(k=>v[k]===false)&&Object.keys(diagnostic).every(k=>!(k in v)||v[k]===false);
 const safe=v=>ident(v)&&locked(v);
 const index=(rows,label)=>{
  need(Array.isArray(rows)&&rows.every(v=>v&&str(v.id)),label+' kimliği');const map=new Map(rows.map(v=>[v.id,v]));need(map.size===rows.length,label+' yinelenen kimlik');return map;
 };
 const originMap=new Map([['EX0','X'],['EX+','X'],['EX-','X'],['EY0','Y'],['EY+','Y'],['EY-','Y']]);
 const horizontalCases=['X','Y'].flatMap(main=>[-1,1].flatMap(sx=>[-1,1].map(sy=>({id:main+(sx>0?'+':'-')+(sy>0?'+':'-'),cx:(main==='X'?1:.3)*sx,cy:(main==='Y'?1:.3)*sy}))));
 const staticSpecs=[{id:'GQ_S',weights:{G:1,Q:1,S:.2,H:0},verticalSign:.3},{id:'G09_H',weights:{G:.9,Q:0,S:0,H:1},verticalSign:-.3}];
 const order=['N','Vy','Vz','T','My','Mz'],units=['kN','kN','kN','kNm','kNm','kNm'];
 const weightsEqual=(v,w)=>v&&Object.keys(v).length===Object.keys(w).length&&Object.keys(w).every(k=>v[k]===w[k]);
 const cqc=(v,C,reported)=>{
  need(Array.isArray(v)&&v.length===C.length&&v.every(finite)&&nn(reported),'İşaretli dışmerkezlik modal vektörü');
  const x=spectrum63gCombine(v,C).cqc;need(nn(x)&&close(x,reported),'Dışmerkezlik CQC yeniden hesaplanan genlik uyuşmuyor');return x;
 };
 const horizontal=(value,EX,EY)=>{
  const h=componentCandidates(value,EX,EY);
  need(Array.isArray(h.values)&&h.values.length===8&&h.values.every((x,i)=>close(x,value+horizontalCases[i].cx*EX+horizontalCases[i].cy*EY)),'100/30 adayları yeniden hesaplanamadı');
  return h.values;
 };
 const envelope=(value,EX,EY,EZ,zFactor)=>{
  need(finite(value)&&[EX,EY,EZ].every(nn)&&[.3,-.3].includes(zFactor),'Özel düşey bileşen/işaret kapsamı');
  const h=horizontal(value,EX,EY),all=horizontalCases.flatMap((a,i)=>[-1,1].map(s=>({id:a.id+'/Z'+(s>0?'+':'-'),value:h[i]+zFactor*s*EZ})));
  const min=Math.min(...all.map(v=>v.value)),max=Math.max(...all.map(v=>v.value)),radius=Math.max(EX+.3*EY,.3*EX+EY)+.3*EZ;
  need(close(min,value-radius)&&close(max,value+radius),'Özel düşey aday zarfı aritmetiği');
  return {min,max,minCase:all.find(v=>v.value===min).id,maxCase:all.find(v=>v.value===max).id};
 };
 try{
  need(req&&hashKeys.every(k=>str(req[k]))&&locks&&core.every(k=>locks[k]===false)&&Object.values(locks).every(x=>x===false)&&typeof matches==='function'&&typeof componentCandidates==='function','Dışmerkezlik istek/güvenlik kimliği');
  need(specialScaled?.status==='CONDITIONAL_SPECIAL_VERTICAL_SCALED_COMPONENT_CANDIDATES'&&fullEccentric?.status==='CONDITIONAL_FULL_LEVEL_ECCENTRIC_DIAGNOSTIC'&&physicalBase?.status==='DECLARED_NO_BASEMENT_PHYSICAL_CUT'&&scaled?.status==='CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES'&&actions?.status==='SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC','Özel düşey ölçekli/esnek ve altı rijit yön kapsamı eksik');
  need([specialScaled,fullEccentric,physicalBase,scaled,actions].every(safe)&&specialScaled.scaleApplied===true&&specialScaled.reductionApplied===true&&scaled.scaleApplied===true&&actions.scaleApplied===false&&actions.directionCombinationApplied===false,'Dışmerkezlik istek/kilit/ölçek kimliği');
  const contactHash=scaled.contactHash,geometryHash=scaled.geometryHash;
  need(str(contactHash)&&str(geometryHash)&&actions.contactHash===contactHash&&specialScaled.contactHash===contactHash&&specialScaled.geometryHash===geometryHash&&(!actions.geometryHash||actions.geometryHash===geometryHash)&&(!fullEccentric.contactHash||fullEccentric.contactHash===contactHash)&&(!fullEccentric.geometryHash||fullEccentric.geometryHash===geometryHash),'Dışmerkezlik temas/geometri kimliği');
  const branches=scaled.branches;
  need(Array.isArray(branches)&&branches.length>0&&branches.length<=2&&new Set(branches.map(v=>v.id)).size===branches.length&&branches.every(v=>[.8,.9].includes(v.gammaE)&&v.id==='gamma-'+v.gammaE&&finite(v.betaX)&&v.betaX>=1&&finite(v.betaY)&&v.betaY>=1)&&Array.isArray(specialScaled.branches)&&specialScaled.branches.length===branches.length&&specialScaled.branches.every((v,i)=>v.id===branches[i].id&&v.gammaE===branches[i].gammaE&&close(v.betaX,branches[i].betaX)&&close(v.betaY,branches[i].betaY)),'Aynı koşullu gamma/beta dalı gerekli');
  const g=fullEccentric.gravity,p=fullEccentric.parameters;
  need(finite(g)&&g>0&&p&&[p.SDS,p.SD1,p.TA,p.TB,p.TL,p.I].every(v=>finite(v)&&v>0)&&p.damping===.05&&[p.X,p.Y].every(v=>v&&finite(v.R)&&finite(v.D)&&v.R/p.I>=1&&v.D>=1),'Aynı azaltılmış spektrum/yerçekimi parametreleri');
  need(close(p.TA,.2*p.SD1/p.SDS,1e-12)&&close(p.TB,p.SD1/p.SDS,1e-12)&&p.TL===6&&[1,1.2,1.5].includes(p.I),'Yatay spektrum köşe/önem parametreleri');
  const scaleMap=(s,axis,status)=>{
   need(s?.status===status&&locked(s)&&s.scaleApplied===false&&s.axis===axis&&[s.massT,s.modalKN,s.equivalentKN,s.Tp,s.TpA,s.periodS,s.limitS,s.minKN,s.spectralKN].every(v=>finite(v)&&v>0)&&close(s.massT,physicalBase.massT)&&close(s.limitS,1.4*s.TpA)&&close(s.periodS,Math.min(s.Tp,s.limitS))&&s.periodClipped===(s.Tp>s.limitS),'Yatay fiziksel kesit/ölçek kaynağı');
   const spec=spectrum68uh.ordinate(p,s.periodS,axis);
   need(s.spec&&['Sae','SaR','Ra'].every(k=>close(s.spec[k],spec[k]))&&close(s.minKN,.04*s.massT*g*p.I*p.SDS)&&close(s.spectralKN,s.massT*g*spec.SaR)&&close(s.equivalentKN,Math.max(s.minKN,s.spectralKN)),'Yatay eşdeğer taban ölçeği aritmetiği');
   const expected=s.irregularity==='A1_B2_B3_DECLARED'?[.9]:s.irregularity==='NONE_TABLE36_DECLARED'?[.8]:s.irregularity==='UNKNOWN'?[.8,.9]:[];
   need(equal(branches.map(v=>v.gammaE),expected)&&Array.isArray(s.candidates)&&s.candidates.length===branches.length,'Yatay ortak gamma koşulu');
   const map=new Map(s.candidates.map(v=>[v.gammaE,v]));
   need(map.size===branches.length&&branches.every(b=>{
    const v=map.get(b.gammaE);return v&&finite(v.beta)&&v.beta>=1&&close(v.beta,Math.max(1,v.gammaE*s.equivalentKN/s.modalKN))&&close(v.scaledModalKN,v.beta*s.modalKN);
   }),'Yatay fiziksel β aritmetiği');
   return map;
  };
  need(finite(physicalBase.massT)&&physicalBase.massT>0&&Array.isArray(physicalBase.directions)&&physicalBase.directions.length===2&&physicalBase.directions.every((v,i)=>v.axis===['X','Y'][i]),'Esnek fiziksel taban yönleri');
  for(const [i,v] of physicalBase.directions.entries()){
   const map=scaleMap(v.scale,v.axis,'CONDITIONAL_PHYSICAL_BASE_SCALE');
   need(close(v.modalKN,v.scale.modalKN)&&branches.every(b=>close(map.get(b.gammaE).beta,i===0?b.betaX:b.betaY)),'Esnek fiziksel β yönü');
  }
  const caseMap=index(fullEccentric.caseDirections,'Rijit yön durumu');
  need(caseMap.size===6&&[...originMap].every(([id,axis])=>{
   const v=caseMap.get(id);return safe(v)&&v.axis===axis&&v.contactHash===contactHash&&v.geometryHash===geometryHash&&v.specialPartsStatus==='SIGNED_SPECIAL_FRAME_HORIZONTAL_CASE';
  }),'Altı bağımsız rijit yön/special-çubuk kimliği');
  const correlations=new Map(),betas=new Map(),partsByCase=new Map();
  need(Number.isInteger(fullEccentric.modeCount)&&fullEccentric.modeCount>=2&&fullEccentric.modeCount<=32,'Rijit modal önek sayısı');
  for(const [id,axis] of originMap){
   const c=caseMap.get(id),unshifted=physicalBase.directions[axis==='X'?0:1].scale,s=c.scale;
   const map=scaleMap(s,axis,'CONDITIONAL_GEOMETRIC_BASE_SCALE');
   need(close(s.Tp,unshifted.Tp)&&close(s.TpA,unshifted.TpA)&&s.irregularity===unshifted.irregularity&&close(s.equivalentKN,unshifted.equivalentKN),'Rijit ve esnek aynı beyanlı kesit/ölçek parametreleri');
   const modes=c.modes,n=fullEccentric.modeCount;
   need(Array.isArray(modes)&&modes.length===n&&modes.every((m,i)=>m.mode===i+1&&finite(m.periodS)&&m.periodS>0&&(!i||m.periodS<=modes[i-1].periodS*(1+1e-8))),'Rijit özmod periyot/sırası');
   const C=modes.map(a=>modes.map(b=>spectrum63gRho(a.periodS,b.periodS)));
   need(Array.isArray(c.correlation)&&c.correlation.length===n&&c.correlation.every((row,i)=>Array.isArray(row)&&row.length===n&&row.every((x,j)=>close(x,C[i][j],1e-10))),'Rijit korelasyon uyuşmazlığı');
   for(const m of modes){
    const spec=spectrum68uh.ordinate(p,m.periodS,axis),lam=(2*Math.PI/m.periodS)**2,acc=m.participation*spec.SaR*g;
    need([m.Ra,m.SaR,m.participation,m.gammaPart,m.coef,m.inertiaKN,m.restoringKN,m.error,m.eigenError].every(finite)&&close(m.Ra,spec.Ra)&&close(m.SaR,spec.SaR)&&finite(lam)&&lam>0&&close(m.coef,acc/lam)&&close(m.inertiaKN,m.gammaPart*acc)&&m.error>=0&&m.error<2e-5&&m.eigenError>=0&&m.eigenError<2e-5&&close(m.error,Math.abs(m.inertiaKN-m.restoringKN)/Math.max(1,Math.abs(m.inertiaKN),Math.abs(m.restoringKN)),1e-8),'Rijit modal spektrum/işaretli katsayı/denge uyuşmazlığı');
   }
   const modal=cqc(modes.map(m=>m.inertiaKN),C,s.modalKN),restoring=cqc(modes.map(m=>m.restoringKN),C,c.restoringCqcKN);
   need(close(modal,restoring,2e-5),'Rijit fiziksel kesit CQC dengesi');
   correlations.set(id,C);betas.set(id,map);partsByCase.set(id,index(c.specialParts,'Rijit özel '+id+' çubuk'));
  }
  const orig=index(actions.parts,'Fiziksel parça'),flex=index(scaled.records,'Esnek ölçekli parça');
  const upper=new Set(physicalBase.upperPartIds);
  need(Array.isArray(physicalBase.upperPartIds)&&upper.size===physicalBase.upperPartIds.length&&upper.size>0&&flex.size===upper.size&&[...upper].every(id=>orig.has(id)&&flex.has(id)),'Aynı fiziksel üstyapı parça kapsamı');
  need(Array.isArray(specialScaled.systems)&&specialScaled.systems.length>0&&specialScaled.systems.length<=4&&specialScaled.systems.every(s=>str(s.seed))&&new Set(specialScaled.systems.map(s=>s.seed)).size===specialScaled.systems.length,'Ayrı özel düşey sistem kimliği');
  const matchedSystems=specialScaled.systems.filter(s=>s.status==='MATCHED_SYSTEM_SCALED_PARTIAL_COMPONENT_CANDIDATES'),wantedIds=new Set(matchedSystems.flatMap(s=>Array.isArray(s.records)?s.records.map(f=>f.id):[]));
  need(matchedSystems.length>0&&wantedIds.size>0&&wantedIds.size<=10000&&[...wantedIds].every(id=>upper.has(id)&&orig.get(id)?.kind==='frame'&&['beam','column'].includes(orig.get(id).cls)),'Özel dışmerkezlik istenen fiziksel çubuk kapsamı');
  for(const map of partsByCase.values())need(map.size===wantedIds.size&&[...map.keys()].every(id=>wantedIds.has(id)),'Rijit özel dışmerkezlik parça kapsamı tam değil');
  need(Array.isArray(specialScaled.cases)&&specialScaled.cases.length===2&&new Set(specialScaled.cases.map(v=>v.id)).size===2,'İki özel statik durum kaynağı');
  const accepted=new Map();
  result.cases=staticSpecs.map(spec=>{
   const c=specialScaled.cases.find(v=>v.id===spec.id);
   need(c&&weightsEqual(c.weights,spec.weights)&&c.verticalSign===spec.verticalSign,'Özel statik durum ağırlık/işaret kimliği');
   if(c.status==='STATIC_EFFECTS_CONTACT_MATCHED'){
    need(c.contactHash===contactHash,'Özel statik temas kimliği');
    accepted.set(spec.id,spec);
   }
   return {...spec,status:c.status,reason:c.reason??null,contactHash:c.contactHash??null};
  });
  need(accepted.size>0&&specialScaled.matchedCaseCount===accepted.size,'Eşleşmiş özel statik durum kapsamı');
  result.matchedCaseCount=accepted.size;
  let total=0,recorded=0,pairs=0;
  result.systems=specialScaled.systems.map(sys=>{
   const summary={seed:sys.seed,status:'BLOCKED',records:[],candidateCount:0,recordedEnvelopeCandidateCount:0,evaluatedDirectionPairs:0,matchedCaseCount:0};
   try{
    need(sys.status==='MATCHED_SYSTEM_SCALED_PARTIAL_COMPONENT_CANDIDATES'&&Array.isArray(sys.records)&&sys.records.length>0&&new Set(sys.records.map(f=>f.id)).size===sys.records.length&&sys.matchedCaseCount===accepted.size,'Özel ölçekli sistem kayıtları gerekli');
    const n=sys.records.length*12*accepted.size*branches.length;
    need(sys.candidateCount===n*16&&Object.keys(diagnostic).every(k=>!(k in sys)||sys[k]===false)&&pairs+n<=100000,'Özel dışmerkezlik bileşen çıktı/adet/kilit sınırı');
    const records=sys.records.map(f=>{
     const a=orig.get(f.id),b=flex.get(f.id);
     need(a&&b&&a.kind==='frame'&&f.kind==='frame'&&f.element===sys.seed&&a.element===f.element&&b.element===f.element&&a.cls===b.cls&&a.cls===f.cls&&['beam','column'].includes(a.cls)&&str(a.parent)&&a.parent===f.parent&&equal(a.order,order)&&equal(f.order,order)&&equal(a.units,units)&&equal(f.units,units)&&Array.isArray(a.dofs)&&a.dofs.length===12&&new Set(a.dofs).size===12&&a.dofs.every(v=>Number.isInteger(v)&&v>0)&&Array.isArray(a.axes)&&a.axes.length===3&&a.axes.every(v=>Array.isArray(v)&&v.length===3&&v.every(finite)),'Özel fiziksel çubuk/bileşen kimliği');
     need([a.stations,b.stations,f.stations].every(v=>Array.isArray(v)&&v.length===2),'Özel çubuk I/J istasyonları');
     const rigid=new Map([...partsByCase.entries()].map(([id,map])=>{
      const p=map.get(f.id);
      need(p&&p.id===a.id&&p.parent===a.parent&&p.element===a.element&&p.cls===a.cls&&p.kind===a.kind&&equal(p.order,a.order)&&equal(p.units,a.units)&&equal(p.dofs,a.dofs)&&Array.isArray(p.axes)&&p.axes.length===a.axes.length&&p.axes.every((v,i)=>vec(v,a.axes[i]))&&Array.isArray(p.stations)&&p.stations.length===2,'Rijit özel fiziksel çubuk/DOF/yerel eksen kimliği');return [id,p];
     }));
     return {id:f.id,parent:f.parent,element:f.element,cls:f.cls,kind:f.kind,order:f.order.slice(),units:f.units.slice(),stations:f.stations.map((s,i)=>{
      const u=a.stations[i],w=b.stations[i];
      need(s.at===['I','J'][i]&&u.at===s.at&&w.at===s.at&&u.xyzM?.length===3&&s.xyzM?.length===3&&vec(u.xyzM,s.xyzM)&&Array.isArray(s.components)&&s.components.length===6&&Array.isArray(w.components)&&w.components.length===6,'Özel fiziksel istasyon kimliği');
      const amp=new Map([...rigid].map(([id,p])=>{
       const st=p.stations[i],C=correlations.get(id);
       need(st.at===s.at&&st.xyzM?.length===3&&vec(st.xyzM,u.xyzM)&&Array.isArray(st.vectors)&&st.vectors.length===C.length&&st.vectors.every(row=>Array.isArray(row)&&row.length===6&&row.every(finite))&&Array.isArray(st.cqc)&&st.cqc.length===6,'Rijit özel işaretli istasyon vektör kapsamı');
       return [id,a.order.map((_,j)=>cqc(st.vectors.map(row=>row[j]),C,st.cqc[j]))];
      }));
      return {at:s.at,xyzM:s.xyzM.slice(),components:s.components.map((c,j)=>{
       const q=w.components[j],key=a.order[j],unit=a.units[j];
       need(c.key===key&&c.unit===unit&&q.key===key&&q.unit===unit&&nn(c.EZ)&&Array.isArray(c.baselines)&&c.baselines.length===accepted.size&&new Set(c.baselines.map(v=>v.caseId)).size===accepted.size&&Array.isArray(q.baselines)&&q.baselines.length>0&&q.baselines.every(v=>Array.isArray(v.branches)&&v.branches.length===branches.length),'Özel istasyon bileşen/statik/ölçek kapsamı');
       const EZ=c.EZ;
       return {key,unit,EZ,baselines:c.baselines.map(base=>{
        const spec=accepted.get(base.caseId);
        need(spec&&finite(base.staticValue)&&base.verticalSign===spec.verticalSign&&close(base.EZ,EZ)&&Array.isArray(base.branches)&&base.branches.length===branches.length,'Özel S/H statik ve değişmeyen Z genliği');
        return {caseId:base.caseId,staticValue:base.staticValue,EZ,verticalSign:spec.verticalSign,branches:base.branches.map((v,k)=>{
         const br=branches[k];
         need(v.branchId===br.id&&nn(v.EX)&&nn(v.EY)&&close(v.EZ,EZ)&&q.baselines.every(x=>x.branches[k].branchId===br.id&&close(x.branches[k].EX,v.EX)&&close(x.branches[k].EY,v.EY)),'Özel esnek yatay/Z kaynak ve ortak gamma dalı');
         const original=envelope(base.staticValue,v.EX,v.EY,EZ,spec.verticalSign);
         need(close(v.min,original.min)&&close(v.max,original.max)&&v.minCase===original.minCase&&v.maxCase===original.maxCase,'Özel esnek aday zarfı uyuşmuyor');
         const dir={X:[{id:'FLEX_X',value:v.EX}],Y:[{id:'FLEX_Y',value:v.EY}]};
         for(const [id,axis] of originMap){
          const value=amp.get(id)[j]*betas.get(id).get(br.gammaE).beta;need(nn(value),'Rijit özel β genliği taşması');dir[axis].push({id,value});
         }
         // The scalar radius is monotone in nonnegative X and Y. Taking
         // their independent maxima encloses EXACTLY the 4×4×8×2 set.
         const x=dir.X.reduce((a,b)=>b.value>a.value?b:a),y=dir.Y.reduce((a,b)=>b.value>a.value?b:a);
         const z=envelope(base.staticValue,x.value,y.value,EZ,spec.verticalSign);
         return {branchId:br.id,EX:x.value,EY:y.value,EZ,EXCase:x.id,EYCase:y.id,...z};
        })};
       })};
      })};
     })};
    });
    total+=n*256;recorded+=n*16;pairs+=n;
    return {...summary,status:'MATCHED_SYSTEM_ECCENTRIC_PARTIAL_COMPONENT_ENVELOPE',records,candidateCount:n*256,recordedEnvelopeCandidateCount:n*16,evaluatedDirectionPairs:n,matchedCaseCount:accepted.size};
   }catch(err){return {...summary,reason:err.message}}
  });
  result.candidateCount=total;result.recordedEnvelopeCandidateCount=recorded;result.evaluatedDirectionPairs=pairs;
  if(!total)return {...result,reason:'Hiçbir özel dışmerkezlik çubuk sistemi güvenle eşleşmedi'};
  return {...result,status:'CONDITIONAL_SPECIAL_VERTICAL_ECCENTRIC_COMPONENT_ENVELOPE',scaleApplied:true,reductionApplied:true,geometryHash,contactHash,branches,matchedSystemCount:result.systems.filter(v=>v.status==='MATCHED_SYSTEM_ECCENTRIC_PARTIAL_COMPONENT_ENVELOPE').length,directionOrigins:{X:['FLEX_X','EX0','EX+','EX-'],Y:['FLEX_Y','EY0','EY+','EY-']},basis:'UNSHIFTED_TARGETED_ELASTIC_VERTICAL_WITH_SEPARATE_HORIZONTAL_ECCENTRIC_CASES'};
 }catch(err){return {...result,reason:err.message}}
}
