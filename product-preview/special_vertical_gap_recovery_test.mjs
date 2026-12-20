import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const js=read('./special_vertical_modes.js');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const run=new Function('self','postMessage','assert',worker+'\n'+js+String.raw`
{
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 const locks={designAllowed:false,realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,verticalSpecialModalVerified:false,completeModeSetVerified:false,eigenvectorLocalizationVerified:false,omittedStationForceBoundVerified:false};
 const profile={SDS:1,SD1:.4,TAD:.4/15,TBD:.4/3,TLD:3,RoverI:1,D:1,damping:.05},g=9.80665;
 const n=9,N=n*6,mass=[2,3,5,7,11,13,17,19,23],localMass=[1,1.4,2,2.3,4,6,7,8,9],lambda=[2,10,25,25,40,60,80,100,160];
 const order=['N','Vy','Vz','T','My','Mz'],units=['kN','kN','kN','kNm','kNm','kNm'],axes=[[1,0,0],[0,1,0],[0,0,1]];
 const coefficients=[[[2,-3],[-2,5],[7,2],[3,6],[-3,-4],[1,-5]],[[-3,4],[3,-5],[-6,-2],[-3,-6],[4,5],[-1,5]]];
 const frame=(id,a,b)=>({id,parent:'seed',element:'seed',kind:'frame',from:[a*2,0,0],to:[b*2,0,0],axes,dofs:[...Array.from({length:6},(_,j)=>6*a+j+1),...Array.from({length:6},(_,j)=>6*b+j+1)]});
 const physicalFrames=[frame('seed.0',2,3),frame('seed.1',5,6)],endNodes=[[2,3],[5,6]];
 const operator=f=>({order,units,axes,stations:[{at:'I',xyzM:f.from},{at:'J',xyzM:f.to}],evaluate:u=>({values:coefficients.map(A=>A.map(v=>v[0]*u[2]+v[1]*u[8]))})});
 function fixture(){
  const T=Array.from({length:N},(_,i)=>i%6===2?[[Math.floor(i/6),1]]:[]),translationAxes=Array.from({length:N},(_,i)=>i%6<3?i%6:-1),fullMassDiagonal=translationAxes.map((a,i)=>a<0?0:mass[Math.floor(i/6)]);
  const d={...locks,signature:'fixture',name:'analytic gap test',reducedDofs:n,fullDofs:N,T,translationAxes,fullMassDiagonal,K:lambda.map((v,i)=>[i+1,i+1,v*mass[i]]),M:mass.map((v,i)=>[i+1,i+1,v])};
  const cutoffHigh=(2*Math.PI/profile.TLD)**2*(1+1e-12);
  const plan={...locks,status:'GAP_PREFIX_SEARCH_PLANNED',dimension:n,cutoffHigh,lowCount:7,highCount:8,gaps:[
   {lowerLambda:20,upperLambda:30,lowerNegative:2,upperNegative:4,multiplicity:2,status:'TARGETED'},
   {lowerLambda:50,upperLambda:70,lowerNegative:5,upperNegative:6,multiplicity:1,status:'TARGETED'},
   {lowerLambda:90,upperLambda:110,lowerNegative:7,upperNegative:8,multiplicity:1,status:'DEFERRED'}
  ]};
  const selected=[{lambda:10},{lambda:40},{lambda:80}],K=sparse63eRows(d.K,n),M=sparse63eRows(d.M,n);
  const basis=mass.map((v,i)=>mass.map((_,j)=>i===j?1/Math.sqrt(v):0)),mix=(a,b,c,s)=>a.map((x,i)=>c*x+s*b[i]);
  const rotate=basis.map(v=>v.slice());rotate[2]=mix(basis[2],basis[3],.6,.8);rotate[3]=mix(basis[2],basis[3],.8,-.6);rotate[5]=rotate[5].map(v=>-v);
  const search=(vectors,count,indexes=Array.from({length:count},(_,i)=>i))=>({...locks,signature:d.signature,reducedDofs:n,fullDofs:N,requested:count,modes:indexes.map((i,j)=>{
   const v=vectors[i],fullVector=T.map(row=>row.reduce((s,[k,c])=>s+c*v[k],0)),gamma=dot(v,mass);
   return {mode:j+1,lambda:lambda[i],periodS:2*Math.PI/Math.sqrt(lambda[i]),residual:0,reducedVector:v.slice(),fullVector,participation:[0,0,gamma]};
  })});
  const low=search(basis,plan.lowCount),high=search(rotate,plan.highCount);
  return {plan,d,K,M,low,high,profile:{...profile},g,physicalUpper:localMass.reduce((s,x,i)=>s+x*x/mass[i],0),fullPhysicalUpper:mass.reduce((s,x)=>s+x,0),selected,parts:physicalFrames,operator,fLocal:localMass.slice(),fFull:mass.slice(),basis,rotate,search};
 }
 let checks=0,maxError=0;
 const near=(a,b,t=1e-8)=>{const e=Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&e<=t,a+' != '+b+' error '+e);checks++;maxError=Math.max(maxError,e)};
 const verify=(input,result)=>{
  assert.equal(result.status,'MATCHED_GAP_MODES_DIAGNOSTIC',JSON.stringify(result));
  assert.equal(result.recoveredCount,3);assert.equal(result.recoveredGapCount,2);assert.equal(result.gaps.length,3);
  for(const k of [...Object.keys(locks),'localAdequacyConfirmed','combinedContactVerified','normVerified','simultaneousVector','clusterCompleteMultiplicityVerified'])assert.equal(result[k],false,k);
  assert.equal(result.gaps[2].status,'DEFERRED');assert.equal(result.gaps[2].records.length,0);
  for(const [gi,group] of [[0,[2,3]],[1,[5]]]){
   const gap=result.gaps[gi];
   assert.equal(gap.status,'MATCHED_GAP_MODES_DIAGNOSTIC');assert.equal(gap.recoveredCount,group.length);
   assert.deepEqual(gap.modes.map(m=>m.mode),group.map(i=>i+1));assert.deepEqual(gap.lowModes,gap.highModes);
   assert.equal(gap.records.length,2);assert.equal(gap.eigenvectorLocalizationVerified,false);
   near(gap.minMassMACLowerBound,1);near(gap.lambdaRelativeChange,0);
   near(gap.capturedLocalMassT,group.reduce((s,i)=>s+localMass[i]**2/mass[i],0));near(gap.capturedFullMassT,group.reduce((s,i)=>s+mass[i],0));
   for(const [f,r] of gap.records.entries())for(const [i,station] of r.stations.entries())for(const [j,c] of station.components.entries()){
    const lam=lambda[group[0]],T=2*Math.PI/Math.sqrt(lam),Sa=.8*profile.TBD/T,coef=coefficients[i][j],nodes=endNodes[f],factor=Sa*g/lam;
    // Equal roots have perfect CQC correlation. The projection of the
    // signed force onto the analytic eigenspace is basis-independent.
    const localExpected=Math.abs(nodes.reduce((s,k,p)=>s+(group.includes(k)?coef[p]*localMass[k]/mass[k]*factor:0),0));
    const fullExpected=Math.abs(nodes.reduce((s,k,p)=>s+(group.includes(k)?coef[p]*factor:0),0));
    near(c.localCqc,localExpected);near(c.fullCqc,fullExpected);
    assert.equal(c.localVectors.length,group.length);assert.equal(c.fullVectors.length,group.length);
    near(Math.abs(c.localVectors.reduce((s,v)=>s+v,0)),localExpected);near(Math.abs(c.fullVectors.reduce((s,v)=>s+v,0)),fullExpected);
   }
  }
 };
 const input=fixture(),snapshot=JSON.stringify(input.low),out=specialVerticalGapRecovery(input);
 assert.equal(JSON.stringify(input.low),snapshot,'recovery mutated source');verify(input,out);
 const second=fixture();second.high=second.search(second.basis,second.plan.highCount);verify(second,specialVerticalGapRecovery(second));
 // Use the actual sparse prefix solver too, not merely injected eigenpairs.
 const actual=fixture();actual.low=sparse68tnSolve(actual.d,actual.plan.lowCount);actual.high=sparse68tnSolve(actual.d,actual.plan.highCount);
 verify(actual,specialVerticalGapRecovery(actual));
 // Retain the genuine checked gap eigenvectors, including rotated
 // repeated-root basis; recompute the mixed spectrum from a single basis.
 const jointCases=[];
 for(const rotated of [true,false]){
  const x=fixture(),recovered=[];
  if(!rotated)x.high=x.search(x.basis,x.plan.highCount);
  const recovery=specialVerticalGapRecovery({...x,onMatched:v=>recovered.push(...v)});
  const selected=[1,4,6].map(i=>({mode:i+1,lambda:lambda[i],periodS:2*Math.PI/Math.sqrt(lambda[i]),residual:0,v:x.basis[i],gammaLocal:dot(x.basis[i],localMass),gammaFull:dot(x.basis[i],mass)}));
  const input={...x,selected,recovered,recovery,localEstimate:x.physicalUpper};
  const u=specialVerticalUnifiedDiagnostic(input);
  assert.equal(u.status,'UNIFIED_PARTIAL_SPECTRUM_DIAGNOSTIC',u.reason);
  assert.deepEqual(u.modes.map(v=>v.lambda).map(Math.round),[10,25,25,40,60,80]);
  assert.equal(u.count,6);assert.equal(u.ritzCount,3);assert.equal(u.gapCount,3);
  assert.equal(u.completeModeSetVerified,false);assert.equal(u.omittedStationForceBoundVerified,false);assert.equal(u.combinationTransferAllowed,false);
  near(u.capturedLocalMassT,[1,2,3,4,5,6].reduce((s,i)=>s+localMass[i]**2/mass[i],0));
  near(u.capturedFullMassT,[1,2,3,4,5,6].reduce((s,i)=>s+mass[i],0));
  assert.ok(u.observedLocalMassRatio<1&&u.observedFullPhysicalMassRatio<1);
  const rho=(T,U)=>{const q=Math.min(T,U)/Math.max(T,U);return 8*.05**2*(1+q)*q**1.5/((1-q*q)**2+4*.05**2*q*(1+q)**2)};
  const cqc=(a,b,Ta,Tb)=>Math.sqrt(Math.max(0,a*a+b*b+2*a*b*rho(Ta,Tb)));
  for(const [f,r] of u.records.entries())for(const [i,st] of r.stations.entries())for(const [j,c] of st.components.entries()){
   const nodes=endNodes[f],coef=coefficients[i][j],T=nodes.map(k=>2*Math.PI/Math.sqrt(lambda[k]));
   const full=nodes.map((k,p)=>coef[p]*.8*profile.TBD/T[p]*g/lambda[k]),local=full.map((w,p)=>w*localMass[nodes[p]]/mass[nodes[p]]);
   near(c.fullCqc,cqc(...full,...T));near(c.localCqc,cqc(...local,...T));
   near(c.ritzFullCqc,f===0?0:Math.abs(full[1]));near(c.ritzLocalCqc,f===0?0:Math.abs(local[1]));
  }
  const negatives=[];
  const reject=(name,obj)=>{const v=specialVerticalUnifiedDiagnostic(obj);assert.equal(v.status,'BLOCKED',name+': '+v.reason);assert.equal(v.records.length,0);negatives.push(name)};
  reject('duplicate eigenvector across sources',{...input,selected:[...selected,{...recovered[0]}]});
  reject('bad recovery identity',{...input,recovered:recovered.slice(1)});
  reject('open design lock',{...input,recovery:{...recovery,completeModeSetVerified:true}});
  reject('bad mass cap',{...input,localEstimate:.00001});
  reject('bad participation',{...input,selected:[{...selected[0],gammaFull:99},...selected.slice(1)]});
  reject('bad station data',{...input,operator:f=>({...operator(f),stations:[]})});
  jointCases.push({rotated,modes:u.count,negativeTests:negatives.length,localRatio:u.observedLocalMassRatio,physicalFullRatio:u.observedFullPhysicalMassRatio});
 }
 const tamper=[];
 function check(name,edit,expected='BLOCKED',count=0){
  const x=fixture();edit(x);const a=specialVerticalGapRecovery(x);
  assert.equal(a.status,expected,name+': '+JSON.stringify({reason:a.reason,gaps:a.gaps.map(q=>({reason:q.reason,status:q.status}))}));
  assert.equal(a.recoveredCount,count,name);assert.ok(a.gaps.filter(g=>g.status!=='MATCHED_GAP_MODES_DIAGNOSTIC').every(g=>g.records.length===0),name);
  if(expected==='BLOCKED')assert.ok(a.reason,name);
  tamper.push({name,status:a.status,recoveredCount:a.recoveredCount,reason:a.reason??null,gaps:a.gaps.map(q=>({status:q.status,reason:q.reason??null}))});
 }
 const matched='MATCHED_GAP_MODES_DIAGNOSTIC';
 check('invalid global status',a=>a.plan.status='BLOCKED');
 check('plan budget guard missing',a=>a.plan.lowCount=6);
 check('plan wrong ordinal cardinality',a=>a.plan.gaps[0].multiplicity=1);
 check('plan dimension stale',a=>a.plan.dimension=10);
 check('plan cutoff stale',a=>a.plan.cutoffHigh=1);
 check('overlapping plan intervals',a=>a.plan.gaps[1].lowerLambda=29);
 check('plan lock open',a=>a.plan.completeModeSetVerified=true);
 check('first gap has old selected eigenvalue',a=>a.selected.push({lambda:25}),matched,1);
 check('second gap has old selected eigenvalue',a=>a.selected.push({lambda:60}),matched,2);
 check('both gaps overlap old target',a=>a.selected.push({lambda:25},{lambda:60}));
 check('wrong low prefix request',a=>a.low.requested=8);
 check('wrong signature',a=>a.high.signature='other');
 check('incomplete prefix',a=>a.low.modes.pop());
 check('wrong reduced matrix identity',a=>a.K[0].set(0,999));
 check('wrong full influence',a=>a.fFull[0]+=1);
 check('wrong full physical mass',a=>a.fullPhysicalUpper+=1);
 check('wrong physical upper bound',a=>a.physicalUpper=.0001);
 check('tampered reported eigenvalue',a=>a.low.modes[2].lambda*=1.01);
 check('tampered reduced eigenvector',a=>a.high.modes[2].reducedVector[2]*=2);
 check('tampered full eigenvector',a=>a.high.modes[2].fullVector[14]+=1);
 check('tampered reported residual',a=>a.high.modes[2].residual=1e-3);
 check('tampered reported participation',a=>a.high.modes[2].participation[2]+=1);
 check('missing low-order eigenpair despite individually valid vectors',a=>a.low=a.search(a.basis,a.plan.lowCount,[0,2,3,4,5,6,7]));
 check('reused eigendirection despite valid eigenpair',a=>a.high=a.search(a.basis,a.plan.highCount,[0,1,2,2,4,5,6,7]));
 check('invalid actual operator station metadata',a=>a.operator=f=>({...operator(f),stations:[{at:'I',xyzM:[1,2,3]},{at:'J',xyzM:f.to}]}));
 check('nonfinite signed station operator',a=>a.operator=f=>({...operator(f),evaluate:()=>({values:[[NaN,0,0,0,0,0],[0,0,0,0,0,0]]})}));
 // Fabricated count plan plus omitted direction: both individually valid
 // searches contain a two-direction subset of a true 3-dimensional repeated
 // eigenspace, but the subsets disagree. The mass-subspace check must reject.
 check('mismatched observed repeated subspaces',a=>{
  a.d.K[4][2]=25*mass[4];a.K=sparse63eRows(a.d.K,n);
  function m(i,j){const v=a.basis[i],lam=i===4?25:lambda[i];return {mode:j+1,lambda:lam,periodS:2*Math.PI/Math.sqrt(lam),residual:0,reducedVector:v.slice(),fullVector:a.d.T.map(row=>row.reduce((s,[k,c])=>s+c*v[k],0)),participation:[0,0,dot(v,mass)]}}
  a.plan.gaps=[{lowerLambda:20,upperLambda:30,lowerNegative:2,upperNegative:4,multiplicity:2,status:'TARGETED'}];a.plan.lowCount=5;a.plan.highCount=6;
  a.low={...a.low,requested:5,modes:[0,1,2,3,5].map(m)};
  a.high={...a.high,requested:6,modes:[0,1,2,4,5,6].map(m)};
 });
 return {comparisons:checks,maxError,recoveredCount:out.recoveredCount,recoveredGapCount:out.recoveredGapCount,realSparsePrefixSolverCompared:true,jointCases,tamperTests:tamper.length,tamper};
}`);
console.log(JSON.stringify(run({},()=>{},assert),null,2));
