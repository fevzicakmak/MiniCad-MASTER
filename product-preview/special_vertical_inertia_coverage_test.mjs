import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const test=new Function('assert',read('./special_vertical_modes.js')+String.raw`
{
 const eq=(ok,msg)=>assert.ok(ok,msg);
 const sparse=A=>A.map(row=>new Map(row.flatMap((v,j)=>v===0?[]:[[j,v]])));
 const diag=a=>a.map((v,i)=>a.map((_,j)=>i===j?v:0));
 const transpose=A=>A[0].map((_,j)=>A.map(row=>row[j]));
 const mul=(A,B)=>A.map(row=>transpose(B).map(col=>row.reduce((s,x,i)=>s+x*col[i],0)));
 const profile={TLD:3,SDS:1,SD1:.4,TAD:.4/15,TBD:.4/3,RoverI:1,D:1,damping:.05};
 const countReference=(lambdas,s)=>lambdas.filter(x=>x<s).length;
 const finitePositive=[1,2,8,8,16,25,100];
 // The exact represented pair is an integer congruence of a diagonal
 // pencil with seven positive finite values and one massless coordinate.
 // No numerical eigenvalue solver or implementation inertia arithmetic is
 // used to establish the known multiplicities.
 const mass=[2,3,1,5,2,1,4,0],stiff=finitePositive.map((x,i)=>x*mass[i]).concat(11);
 const P=diag(Array(8).fill(1));
 for(const [i,j,x] of [[0,1,1],[1,2,-2],[2,3,1],[3,4,1],[4,5,-1],[5,6,1],[6,7,2],[0,7,-1]])P[i][j]=x;
 const K=sparse(mul(transpose(P),mul(diag(stiff),P))),M=sparse(mul(transpose(P),mul(diag(mass),P)));
 const input={K,M,profile};
 const lock=v=>{
  eq(v.designAllowed===false&&v.clusterCompleteMultiplicityVerified===false&&v.completeModeSetVerified===false&&v.omittedStationForceBoundVerified===false,'Unsafe certification');
  eq(v.scope==='REPRESENTED_GLOBAL_PENCIL_COUNTS_NOT_LOCAL_DESIGN','Counts only represented global pencil');
  for(const b of v.brackets)eq(b.eigenvectorLocalizationVerified===false,'Eigenvector localization was inferred from a count');
 };
 const mode=(mode,lambda,clusterId=null)=>({mode,lambda,clusterId});
 const cluster=(clusterId,highModes)=>({clusterId,status:'MATCHED',highModes});
 let checked=0;
 const verifyCounts=(v,lambdas)=>{
  lock(v);
  eq(v.stiffness?.status==='INTERVAL_COUNT'&&v.stiffness.negative===0&&v.stiffness.positive===8,'Positive represented K not verified');
  eq(v.cutoff.lowerLambda<v.cutoffLambda&&v.cutoffLambda<v.cutoff.upperLambda,'Enclosing 3s cutoff');
  eq(v.cutoff.lower.status==='INTERVAL_COUNT'&&v.cutoff.upper.status==='INTERVAL_COUNT','Cutoff endpoint count failed');
  assert.equal(v.cutoff.lower.negative,countReference(lambdas,v.cutoff.lowerLambda));
  assert.equal(v.cutoff.upper.negative,countReference(lambdas,v.cutoff.upperLambda));
  assert.equal(v.cutoff.count,countReference(lambdas,v.cutoff.lowerLambda));checked+=3;
  let previous=0;
  for(const b of v.brackets){
   eq(b.lowerLambda>previous&&b.upperLambda>b.lowerLambda,'Disjoint ordered brackets');previous=b.upperLambda;
   eq(b.lower.status==='INTERVAL_COUNT'&&b.upper.status==='INTERVAL_COUNT','Endpoint count failed');
   const a=countReference(lambdas,b.lowerLambda),z=countReference(lambdas,b.upperLambda);
   assert.equal(b.lower.negative,a);assert.equal(b.upper.negative,z);assert.equal(b.multiplicity,z-a);
   assert.equal(b.status,(z-a===b.expected)?'MATCHED_INTERVAL_MULTIPLICITY':'MULTIPLICITY_MISMATCH');
   checked+=3;
  }
 };
 const cases=[];
 const matched= specialVerticalInertiaCoverage({...input,selected:[mode(1,8,'repeat'),mode(2,8,'repeat'),mode(4,25)],clusters:[cluster('repeat',[1,2])]});
 verifyCounts(matched,finitePositive);
 assert.equal(matched.status,'OBSERVED_INTERVAL_COUNTS_MATCHED');assert.equal(matched.intervalVerified,true);
 assert.equal(matched.outsideSpectrumLongPeriodCount,2);
 assert.equal(matched.representationCountThroughHighestBracket,6);
 assert.equal(matched.inDomainCountThroughHighestBracket,4);
 assert.equal(matched.observedModeCountInDomainBrackets,3);
 assert.equal(matched.unrepresentedInDomainThroughHighestBracket,1);assert.equal(matched.minimumUnrepresentedByModeCount,1);
 assert.equal(matched.minimumEigenvaluesInVerifiedGaps,1);assert.equal(matched.largestVerifiedCheckpoint.negative,6);
 assert.equal(matched.matchedBracketCount,2);assert.equal(matched.checkedBracketCount,2);
 cases.push({name:'exact repeated cluster + omitted interior mode, singular non-diagonal pencil',status:matched.status,represented:matched.representationCountThroughHighestBracket,omitted:matched.unrepresentedInDomainThroughHighestBracket,outside:matched.outsideSpectrumLongPeriodCount});

 // Both observed Ritz searches can miss one true mode in a repeated
 // eigenspace. A single returned vector may have zero residual and MAC=1;
 // exact interval occupancy catches the hidden dimension independently.
 const hidden=specialVerticalInertiaCoverage({...input,selected:[mode(1,8),mode(2,25)],clusters:[]});
 verifyCounts(hidden,finitePositive);
 assert.equal(hidden.status,'PARTIAL_INTERVAL_COUNTS');
 assert.equal(hidden.brackets[0].multiplicity,2);assert.equal(hidden.brackets[0].expected,1);
 assert.equal(hidden.brackets[0].status,'MULTIPLICITY_MISMATCH');
 assert.equal(hidden.brackets[1].status,'MATCHED_INTERVAL_MULTIPLICITY');assert.equal(hidden.minimumEigenvaluesInVerifiedGaps,1);
 assert.equal(hidden.unrepresentedInDomainThroughHighestBracket,null);assert.equal(hidden.minimumUnrepresentedByModeCount,2);
 cases.push({name:'hidden repeated mode in a reported singleton',status:hidden.status,multiplicity:hidden.brackets[0].multiplicity});

 const omitted=specialVerticalInertiaCoverage({...input,selected:[mode(3,16),mode(5,100)],clusters:[]});
 verifyCounts(omitted,finitePositive);
 assert.equal(omitted.status,'OBSERVED_INTERVAL_COUNTS_MATCHED');
 assert.equal(omitted.representationCountThroughHighestBracket,7);
 assert.equal(omitted.inDomainCountThroughHighestBracket,5);
 assert.equal(omitted.observedModeCountInDomainBrackets,2);
 assert.equal(omitted.unrepresentedInDomainThroughHighestBracket,3);assert.equal(omitted.minimumEigenvaluesInVerifiedGaps,3);assert.equal(omitted.minimumUnrepresentedByModeCount,3);
 cases.push({name:'omitted lower and interior in-domain gaps',status:omitted.status,omitted:omitted.unrepresentedInDomainThroughHighestBracket});

 // Deliberately budget only for K, both cutoff endpoints and the highest
 // bracket endpoint. The remaining brackets cannot be certified, but their
 // unresolved state cannot hide the independently known cardinality gap.
 const  priorityBudget=omitted.stiffness.work+omitted.cutoff.lower.work+omitted.cutoff.upper.work+omitted.brackets.at(-1).upper.work;
 const limited=specialVerticalInertiaCoverage({...input,selected:[mode(3,16),mode(5,100)],clusters:[],budget:{work:0,limit:priorityBudget}});
 lock(limited);assert.equal(limited.representationCountThroughHighestBracket,7);
 assert.equal(limited.inDomainCountThroughHighestBracket,5);
 assert.equal(limited.minimumUnrepresentedByModeCount,3);
 assert.equal(limited.unrepresentedInDomainThroughHighestBracket,null);assert.equal(limited.minimumEigenvaluesInVerifiedGaps,null);
 eq(limited.brackets.some(v=>v.status==='UNRESOLVED'),'Limited budget fabricated complete counts');
 cases.push({name:'highest-endpoint priority under partial interval budget',status:limited.status,minimumOmitted:limited.minimumUnrepresentedByModeCount});

 const emptyBracket=specialVerticalInertiaCoverage({...input,selected:[mode(1,12)],clusters:[]});
 verifyCounts(emptyBracket,finitePositive);
 assert.equal(emptyBracket.status,'PARTIAL_INTERVAL_COUNTS');assert.equal(emptyBracket.brackets[0].multiplicity,0);
 assert.equal(emptyBracket.unrepresentedInDomainThroughHighestBracket,null);assert.equal(emptyBracket.minimumUnrepresentedByModeCount,1);
 cases.push({name:'reported eigenvalue lacks represented interval root',status:emptyBracket.status,multiplicity:0});

 // An in-domain observed bracket can straddle the TLD cutoff band. Its
 // exact occupancy does not justify classifying every represented root
 // inside that interval as above/below the cutoff.
 const cut=(2*Math.PI/3)**2;
 const near=cut*(1+2e-5),cutStraddle=specialVerticalInertiaCoverage({K:sparse([[near]]),M:sparse([[1]]),selected:[mode(1,near)],clusters:[],profile});
 lock(cutStraddle);
 assert.equal(cutStraddle.outsideSpectrumLongPeriodCount,0);
 assert.equal(cutStraddle.brackets[0].status,'MATCHED_INTERVAL_MULTIPLICITY');
 assert.equal(cutStraddle.inDomainCountThroughHighestBracket,null);
 assert.equal(cutStraddle.unrepresentedInDomainThroughHighestBracket,null);assert.equal(cutStraddle.minimumUnrepresentedByModeCount,null);
 cases.push({name:'observed bracket straddles 3s cutoff',status:cutStraddle.status,omitted:null});

 // The exact represented eigenvalue is a binary64 number from the rounded
 // approximation to the mathematical 3s cutoff. No floating threshold
 // claim must classify it when an enclosing cutoff band straddles it.
 const exactCutoff=specialVerticalInertiaCoverage({K:sparse([[cut]]),M:sparse([[1]]),selected:[mode(1,cut)],clusters:[],profile});
 lock(exactCutoff);
 assert.equal(exactCutoff.outsideSpectrumLongPeriodCount,null);
 assert.equal(exactCutoff.inDomainCountThroughHighestBracket,null);
 assert.equal(exactCutoff.unrepresentedInDomainThroughHighestBracket,null);assert.equal(exactCutoff.minimumUnrepresentedByModeCount,null);
 cases.push({name:'represented eigenvalue in cutoff uncertainty band',status:exactCutoff.status,outside:null});


 // An actual bracket endpoint requiring a two-coordinate indefinite
 // pivot, not merely a synthetic block-helper call. The selected λ=10
 // has singleton bracket lower endpoint 9.98 in the 0.2% bracket policy.
 // K=(s-b)I+b*11^T, M=I has exact eigenvalues s-b twice and s+2b=10.
 // At shift=s every diagonal of K-sM is zero, with all offdiagonals b.
 // A 1×1-only LDL must stop; one 2×2 indefinite pivot and a nonempty
 // Schur update certify two negative and one positive directions.
 const blockShift=9.98,blockB=(10-blockShift)/2;
 const blockK=sparse(Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>i===j?blockShift:blockB))),
       blockM=sparse(diag([1,1,1])),blockLambdas=[blockShift-blockB,blockShift-blockB,10];
 const singleOnly=specialVerticalInertiaCount({K:blockK,M:blockM,shift:blockShift,allowTwoPivot:false});
 assert.equal(singleOnly.status,'UNRESOLVED');assert.equal(singleOnly.intervalVerified,false);
 assert.equal(singleOnly.negative,null);
 const blockCount=specialVerticalInertiaCount({K:blockK,M:blockM,shift:blockShift,allowTwoPivot:true});
 assert.equal(blockCount.status,'INTERVAL_COUNT');assert.equal(blockCount.intervalVerified,true);
 assert.equal(blockCount.negative,2);assert.equal(blockCount.positive,1);
 assert.equal(blockCount.doublePivots,1);assert.equal(blockCount.singlePivots,1);
 const blockCoverage=specialVerticalInertiaCoverage({K:blockK,M:blockM,selected:[mode(1,10)],clusters:[],profile});
 lock(blockCoverage);assert.equal(blockCoverage.status,'OBSERVED_INTERVAL_COUNTS_MATCHED');
 assert.equal(blockCoverage.brackets[0].lowerLambda,blockShift);
 assert.equal(blockCoverage.brackets[0].lower.doublePivots,1);
 for(const endpoint of ['lower','upper']){
  const shift=blockCoverage.brackets[0][endpoint+'Lambda'];
  assert.equal(blockCoverage.brackets[0][endpoint].negative,countReference(blockLambdas,shift));checked++;
 }
 assert.equal(blockCoverage.brackets[0].multiplicity,1);
 assert.equal(blockCoverage.inDomainCountThroughHighestBracket,3);
 assert.equal(blockCoverage.unrepresentedInDomainThroughHighestBracket,2);
 assert.equal(blockCoverage.minimumUnrepresentedByModeCount,2);
 cases.push({name:'actual retained bracket endpoint with mandatory 2×2 pivot and Schur coupling',status:blockCoverage.status,lower:blockCoverage.brackets[0].lowerLambda,negative:blockCount.negative,positive:blockCount.positive,doublePivots:blockCount.doublePivots,singlePivots:blockCount.singlePivots,omitted:blockCoverage.unrepresentedInDomainThroughHighestBracket});

 // A singular shifted pencil remains unresolved even when block fallback
 // is permitted: K positive definite but shift is an exact generalized root.
 const singularK=sparse([[2,1],[1,2]]),singularM=sparse(diag([1,1]));
 const singular=specialVerticalInertiaCount({K:singularK,M:singularM,shift:1,allowTwoPivot:true});
 assert.equal(singular.status,'UNRESOLVED');assert.equal(singular.intervalVerified,false);assert.equal(singular.negative,null);
 cases.push({name:'exact shifted root not certified by block fallback',status:singular.status});

 const negatives=[];
 const bad=(name,change)=>{
  const v=specialVerticalInertiaCoverage({...input,selected:[mode(1,8,'repeat'),mode(2,8,'repeat')],clusters:[cluster('repeat',[1,2])],...change});
  lock(v);eq(v.status==='UNRESOLVED','Malformed/resource-limited input accepted: '+name+' '+JSON.stringify(v));
  eq(v.unrepresentedInDomainThroughHighestBracket==null,'Unresolved input reported omitted count: '+name);
  negatives.push({name,status:v.status,reason:v.reason??null});
 };
 bad('non-positive K',{K:sparse([[1,2],[2,1]]),M:sparse(diag([1,1])),selected:[mode(1,1)],clusters:[]});
 bad('total work budget',{budget:{work:0,limit:1}});
 bad('unsorted selected eigenvalues',{selected:[mode(1,16),mode(2,8)],clusters:[]});
 bad('overlapping singleton brackets',{selected:[mode(1,8),mode(2,8.00001)],clusters:[]});
 bad('cluster identity mismatch',{clusters:[cluster('repeat',[2,1])]});
 bad('cluster missing',{clusters:[]});
 bad('duplicate mode within cluster',{selected:[mode(1,8,'repeat'),mode(1,8,'repeat')],clusters:[cluster('repeat',[1,1])]});
 bad('recurrent cluster ID',{selected:[mode(1,8,'again'),mode(2,16),mode(3,25,'again')],clusters:[cluster('again',[1]),cluster('again',[3])]});
 bad('duplicate mode across brackets',{selected:[mode(1,8),mode(1,16)],clusters:[]});
 bad('invalid eigenvalue',{selected:[mode(1,NaN)],clusters:[]});
 bad('non-positive eigenvalue',{selected:[mode(1,0)],clusters:[]});
 bad('malformed mass symmetry',{M:M.map((row,i)=>i===0?new Map([...row,[1,99]]):row)});
 bad('invalid spectrum cutoff',{profile:{...profile,TLD:6}});
 // Empty selection must not become complete even if stiffness/cutoff count
 // work; there is no highest retained bracket.
 const noModes=specialVerticalInertiaCoverage({...input,selected:[],clusters:[]});lock(noModes);
 assert.equal(noModes.status,'UNRESOLVED');assert.equal(noModes.brackets.length,0);
 assert.equal(noModes.unrepresentedInDomainThroughHighestBracket,null);assert.equal(noModes.minimumUnrepresentedByModeCount,null);
 cases.push({name:'empty retained selection does not grant completeness',status:noModes.status});
 return {cases,negatives,endpointComparisons:checked,integerCongruence:true,singularMass:true};
}
`);
console.log(JSON.stringify(test(assert),null,2));
