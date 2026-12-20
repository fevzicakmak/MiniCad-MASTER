import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const source=read('./special_vertical_modes.js');
const run=new Function('assert',source+String.raw`
{
 const diag=xs=>xs.map((v,i)=>new Map(v===0?[]:[[i,v]]));
 const profile={TLD:3,SDS:1,SD1:.4,TAD:.4/15,TBD:.4/3,RoverI:1,D:1,damping:.05};
 const mode=(mode,lambda,clusterId=null)=>({mode,lambda,clusterId});
 const coverage=(lambdas,selected,clusters=[],nullMass=0,budget=undefined)=>specialVerticalInertiaCoverage({K:diag([...lambdas,...Array(nullMass).fill(11)]),M:diag([...lambdas.map(()=>1),...Array(nullMass).fill(0)]),selected,clusters,profile,...(budget?{budget}:{})});
 const plan=(inertia,dimension,maxModes=40)=>specialVerticalGapPlan({inertia,dimension,maxModes});
 const lock=v=>{
  for(const k of ['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed','normVerified','verticalSpecialModalVerified','localAdequacyConfirmed','combinedContactVerified','simultaneousVector','clusterCompleteMultiplicityVerified','completeModeSetVerified','omittedStationForceBoundVerified','eigenvectorLocalizationVerified'])assert.equal(v[k],false,k);
  assert.equal(v.scope,'VERIFIED_REPRESENTED_GAP_GLOBAL_PREFIX_SEARCH_PLAN_ONLY');
 };
 let comparisons=0;const negatives=[],cases=[];
 const verify=(v,lambdas,n,cap)=>{
  lock(v);
  let before=0,targeted=0,deferred=0,tm=0,dm=0;
  for(const g of v.gaps){
   assert.ok(g.lowerLambda>=v.cutoffHigh&&g.upperLambda>g.lowerLambda&&g.lowerLambda>before);before=g.upperLambda;
   const lower=lambdas.filter(x=>x<g.lowerLambda).length,upper=lambdas.filter(x=>x<g.upperLambda).length;
   assert.ok(lambdas.every(x=>x!==g.lowerLambda&&x!==g.upperLambda));
   assert.equal(g.lowerNegative,lower);assert.equal(g.upperNegative,upper);
   assert.equal(g.multiplicity,upper-lower);assert.ok(g.multiplicity>0);comparisons+=3;
   if(g.status==='TARGETED'){assert.ok(upper<v.lowCount&&v.lowCount<v.highCount&&v.highCount<=Math.min(n,cap,40));targeted++;tm+=g.multiplicity}
   else{assert.equal(g.status,'DEFERRED');assert.ok(upper+2>Math.min(n,cap,40));deferred++;dm+=g.multiplicity}
  }
  assert.equal(v.targetedGapCount,targeted);assert.equal(v.deferredGapCount,deferred);assert.equal(v.targetedMultiplicity,tm);assert.equal(v.deferredMultiplicity,dm);comparisons+=4;
  if(!targeted)assert.equal(v.lowCount,null),assert.equal(v.highCount,null);
 };
 // Exact diagonal represented singular-M pencil. The omitted intervals'
 // roots are counted directly, not via production inertia.
 const eigen=[1,2,8,8,16,25,100],sel=[mode(1,8,'repeat'),mode(2,8,'repeat'),mode(4,100)],clusters=[{clusterId:'repeat',status:'MATCHED',highModes:[1,2]}];
 const original=coverage(eigen,sel,clusters,2),v=plan(original,9);
 assert.equal(original.status,'OBSERVED_INTERVAL_COUNTS_MATCHED');
 assert.equal(v.status,'GAP_PREFIX_SEARCH_PLANNED',v.reason);verify(v,eigen,9,40);
 assert.equal(v.gaps.length,1);assert.equal(v.gaps[0].multiplicity,2);
 assert.equal(v.lowCount,8);assert.equal(v.highCount,9);
 cases.push({name:'repeat and omitted two in-domain modes, singular M',status:v.status,low:v.lowCount,high:v.highCount,gaps:v.gaps});
 // Count a missing gap even though a separate observed singleton interval
 // contains a hidden repeated eigenvalue. Completeness stays false.
 const hidden=coverage(eigen,[mode(1,8),mode(3,100)],[],2),hp=plan(hidden,9);
 assert.equal(hidden.status,'PARTIAL_INTERVAL_COUNTS');assert.equal(hidden.brackets[0].status,'MULTIPLICITY_MISMATCH');
 assert.equal(hp.status,'GAP_PREFIX_SEARCH_PLANNED',hp.reason);verify(hp,eigen,9,40);assert.equal(hp.gaps[0].multiplicity,2);
 cases.push({name:'hidden repeated eigenvalue outside a verified omitted interval',status:hp.status,gaps:hp.gaps});
 // Larger exact spectrum: target all feasible global ranks using one
 // deterministic prefix pair, and explicitly defer gaps beyond cap.
 const large=Array.from({length:44},(_,i)=>i+1),largeReport=coverage(large,[mode(1,8),mode(2,16),mode(3,32),mode(4,44)]),lp=plan(largeReport,44);
 assert.equal(lp.status,'GAP_PREFIX_SEARCH_PLANNED',lp.reason);verify(lp,large,44,40);
 assert.equal(lp.targetedGapCount,3);assert.equal(lp.deferredGapCount,1);assert.equal(lp.lowCount,33);assert.equal(lp.highCount,39);
 cases.push({name:'several feasible gaps and rank beyond forty',status:lp.status,low:lp.lowCount,high:lp.highCount,gaps:lp.gaps});
 const smallBudget=plan(largeReport,44,10);
 assert.equal(smallBudget.status,'GAP_PREFIX_SEARCH_PLANNED',smallBudget.reason);verify(smallBudget,large,44,10);
 assert.equal(smallBudget.targetedGapCount,1);assert.equal(smallBudget.deferredGapCount,3);assert.equal(smallBudget.lowCount,9);assert.equal(smallBudget.highCount,10);
 const tooSmall=plan(largeReport,44,8);
 assert.equal(tooSmall.status,'BLOCKED');verify(tooSmall,large,44,8);assert.equal(tooSmall.deferredGapCount,4);
 cases.push({name:'explicit prefix budget',status:tooSmall.status,deferred:tooSmall.deferredGapCount});
 const boundary=coverage(large,[mode(1,39),mode(2,40)]),bp=plan(boundary,44);
 assert.equal(bp.status,'GAP_PREFIX_SEARCH_PLANNED',bp.reason);verify(bp,large,44,40);
 assert.equal(bp.lowCount,39);assert.equal(bp.highCount,40);
 const no=coverage([1,8,16],[mode(1,8),mode(2,16)]),np=plan(no,3);
 verify(np,[1,8,16],3,40);assert.equal(np.status,'NO_VERIFIED_GAPS');assert.equal(np.gaps.length,0);
 const noBrackets=coverage([1,8,16],[]),nb=plan(noBrackets,3);
 assert.equal(nb.status,'NO_VERIFIED_GAPS',nb.reason);
 // The first observed bracket can straddle the cutoff band even when the
 // band itself has zero roots. Only the later gap is eligible.
 const cut=(2*Math.PI/3)**2,near=cut*(1+2e-5),straddling=[1,near,8,16,25],sc=coverage(straddling,[mode(1,near),mode(2,16)],[],2),sp=plan(sc,7);
 assert.equal(sp.status,'GAP_PREFIX_SEARCH_PLANNED',sp.reason);verify(sp,straddling,7,40);
 assert.equal(sp.gaps.length,1);assert.equal(sp.gaps[0].lowerLambda,sc.brackets[0].upperLambda);
 cases.push({name:'cutoff-straddling observed interval, later verified gap only',status:sp.status,gaps:sp.gaps});
 // Genuine limited-work inertia returns only a highest checkpoint (and
 // possibly a lower endpoint); it does not fabricate an interval plan.
 const limit=original.stiffness.work+original.cutoff.lower.work+original.cutoff.upper.work+original.brackets.at(-1).upper.work;
 const limited=coverage(eigen,sel,clusters,2,{work:0,limit}),limitedPlan=plan(limited,9);
 assert.equal(limitedPlan.status,'NO_VERIFIED_GAPS',limitedPlan.reason);verify(limitedPlan,eigen,9,40);
 cases.push({name:'uncertified gap endpoints under inertia budget',status:limitedPlan.status});
 const bad=(label,change,dim=44,cap=40)=>{
  const r=structuredClone(largeReport);change(r);
  const q=plan(r,dim,cap);lock(q);assert.equal(q.status,'BLOCKED',label+': '+JSON.stringify(q));assert.equal(q.gaps.length,0,label);assert.equal(q.lowCount,null);assert.equal(q.highCount,null);negatives.push({label,reason:q.reason});
 };
 bad('forged gap multiplicity',r=>r.gaps[0].multiplicity++);
 bad('forged upper count',r=>r.gaps[0].upperNegative++);
 bad('mismatching endpoint',r=>r.gaps[0].upperLambda+=.01);
 bad('gap omitted from summary',r=>r.gaps.shift());
 bad('spurious gap appended',r=>r.gaps.push({...r.gaps[0]}));
 bad('unverified gap endpoint',r=>r.brackets[0].lower.intervalVerified=false);
 bad('unverified endpoint with numeric count',r=>Object.assign(r.brackets[0].lower,{intervalVerified:false,status:'UNRESOLVED'}));
 bad('inertia count dimension',r=>r.brackets[0].lower.positive--);
 bad('pivot dimension',r=>r.brackets[0].lower.singlePivots--);
 bad('zero pivot margin',r=>r.brackets[0].lower.minimumPivotMargin=0);
 bad('impossible 2x2 inertia',r=>Object.assign(r.brackets[0].lower,{singlePivots:0,doublePivots:22,minimumDoubleDeterminantMargin:1}));
 bad('wrong cutoff count',r=>r.cutoff.count++);
 bad('wrong cutoff endpoint',r=>r.cutoff.upperLambda*=1.001);
 bad('nonpositive K',r=>Object.assign(r.stiffness,{negative:1,positive:43}));
 bad('stale bracket summary',r=>r.brackets[0].multiplicity++);
 bad('inconsistent interval status',r=>r.brackets[0].status='MULTIPLICITY_MISMATCH');
 bad('overlapping intervals',r=>r.brackets[1].lowerLambda=r.brackets[0].upperLambda);
 bad('duplicate mode',r=>r.brackets[1].modes=[r.brackets[0].modes[0]]);
 bad('nonmonotone independently verified counts',r=>{
  const b=r.brackets[0],q=b.upper;q.negative=30;q.positive=14;b.multiplicity=q.negative-b.lower.negative;b.status='MULTIPLICITY_MISMATCH';
  r.gaps[1].lowerNegative=30;r.gaps[1].multiplicity=r.gaps[1].upperNegative-30;
 });
 bad('invalid global summary',r=>r.minimumEigenvaluesInVerifiedGaps++);
 bad('unsafe certificate',r=>r.completeModeSetVerified=true);
 bad('wrong dimension',r=>{},43);
 bad('oversized mode cap',r=>{},44,41);
 bad('fractional mode cap',r=>{},44,10.5);
 const exactCut=coverage([cut,8,16],[mode(1,16)]),ec=plan(exactCut,3);lock(ec);assert.equal(ec.status,'BLOCKED');assert.equal(ec.lowCount,null);
 cases.push({name:'uncertain cutoff count',status:ec.status});
 assert.ok(comparisons>50&&negatives.length>=24);
 return {cases,comparisons,negatives};
}`);
const result=run(assert);console.log(JSON.stringify(result,null,2));
