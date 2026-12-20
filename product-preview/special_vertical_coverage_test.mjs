import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const run=new Function('self','postMessage','assert',worker+'\n'+read('./special_vertical_modes.js')+String.raw`
{
 const diag=x=>x.map((v,i)=>new Map(v?[[i,v]]:[])),sparse=A=>A.map(row=>new Map(row.flatMap((v,j)=>v===0?[]:[[j,v]])));
 const locks={designAllowed:false,realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,completeModeSetVerified:false,omittedStationForceBoundVerified:false,eigenvectorLocalizationVerified:false,clusterCompleteMultiplicityVerified:false,localAdequacyConfirmed:false,verticalSpecialModalVerified:false};
 const profile={SDS:1,SD1:.4,TAD:.4/15,TBD:.4/3,TLD:3,RoverI:1,D:1,damping:.05},g=9.80665;
 let comparisons=0,maxError=0,inequalities=0;
 const eq=(a,b)=>{assert.equal(a,b);comparisons++},near=(a,b)=>{const e=Math.abs(a-b)/Math.max(1,Math.abs(b));assert.ok(Number.isFinite(a)&&e<=1e-10,a+' != '+b);maxError=Math.max(maxError,e);comparisons++};
 const cases=[];
 for(const [name,M,rank,upper] of [
  ['positive diagonal with massless rotation',diag([1,0,2,3,0]),3,3],
  ['positive coupled block with exact zero row',sparse([[3,1,0],[1,2,0],[0,0,0]]),2,2],
  ['all zero',diag([0,0]),0,0],
  ['singular nonzero coupled block',sparse([[1,1],[1,1]]),null,2],
  ['negative mass direction',diag([2,-1,0]),null,2],
  ['zero diagonal with coupling',sparse([[1,1],[1,0]]),null,2]
 ]){
  const q=specialVerticalMassRank({M});eq(q.rank,rank);eq(q.rankUpper,upper);eq(q.intervalVerified,rank!==null);eq(q.designAllowed,false);cases.push({name,status:q.status,rank:q.rank,rankUpper:q.rankUpper});
 }
 const M=diag([2,3,4,5,6,7,8,0]),K=diag([2,24,32,100,360,700,800000,11]);
 const mode=(mode,lambda,clusterId=null)=>({mode,lambda,clusterId});
 function fixture(hidden=false,all=false){
  const selected=all?[mode(1,8,'rep'),mode(2,8,'rep'),mode(3,20),mode(4,60),mode(5,100),mode(6,100000)]:hidden?[mode(1,8),mode(4,60)]:[mode(1,8,'rep'),mode(2,8,'rep'),mode(4,60)];
  const clusters=hidden?[]:[{clusterId:'rep',status:'MATCHED',highModes:[1,2]}];
  const inertia=specialVerticalInertiaCoverage({K,M,selected,clusters,profile});
  const plan=specialVerticalGapPlan({inertia,dimension:8});
  const gaps=plan.gaps.map(p=>({...p,plannedStatus:p.status,status:'MATCHED_GAP_MODES_DIAGNOSTIC',recoveredCount:p.multiplicity,modes:[{mode:4,lambda:20}]}));
  if(all)eq(plan.status,'NO_VERIFIED_GAPS');else eq(plan.status,'GAP_PREFIX_SEARCH_PLANNED');
  const a=selected.map((v,i)=>({mode:i+1,sourceMode:v.mode,source:'RITZ',lambda:v.lambda})),b=gaps.flatMap(p=>p.modes.map(m=>({mode:a.length+1,sourceMode:m.mode,source:'GAP',lambda:m.lambda,gapLower:p.lowerLambda,gapUpper:p.upperLambda})));
  const recovery={...locks,status:all?'NO_VERIFIED_GAPS':'MATCHED_GAP_MODES_DIAGNOSTIC',gaps,recoveredCount:b.length};
  const unified={...locks,status:'UNIFIED_PARTIAL_SPECTRUM_DIAGNOSTIC',count:a.length+b.length,ritzCount:a.length,gapCount:b.length,modes:[...a,...b]};
  return {K,M,profile,g,inertia,recovery,unified,parts:[{id:'synthetic',element:'synthetic'}],operator:()=>null,physicalUpper:3,fullPhysicalUpper:8};
 }
 for(const [name,hidden,all,matched,unmatched,tail] of [
  ['partial root inventory with recovered interval',false,false,4,0,2],
  ['hidden repeated root not inferred from Ritz singleton',true,false,2,2,2],
  ['all represented roots in domain, no gaps',false,true,6,0,0]
 ]){
  const x=fixture(hidden,all),r=specialVerticalUnifiedCoverage(x);
  eq(r.status,'REPRESENTED_ROOT_INVENTORY');eq(r.finiteRootCount,7);eq(r.finiteInSpectrumCount,6);eq(r.outsideSpectrumCount,1);eq(r.rootsAboveCheckpoint,tail);
  eq(r.matchedIntervalRootCount,matched);eq(r.countOutsideMatchedIntervalsThroughCheckpoint,unmatched);eq(r.intervalInventoryClosesThroughCheckpoint,unmatched===0);
  eq(r.records.length,tail?1:0);if(tail)eq(r.records[0].stations[0].components[0].highFrequencyBound,null);
  for(const k of Object.keys(locks))eq(r[k],false);cases.push({name,matched,unmatched,tail});
 }
 // Budget limited to K and the cutoff endpoints: exact rank can still
 // be reported, but no later checkpoint, interval inventory or tail cap.
 const limited=fixture(false,true);
 const b=limited.inertia,selected=limited.unified.modes.map(m=>mode(m.sourceMode,m.lambda,m.lambda===8?'rep':null));
 const budget=b.stiffness.work+b.cutoff.lower.work+b.cutoff.upper.work;
 limited.inertia=specialVerticalInertiaCoverage({K,M,profile,selected,clusters:[{clusterId:'rep',status:'MATCHED',highModes:[1,2]}],budget:{work:0,limit:budget}});
 const only=specialVerticalUnifiedCoverage(limited);
 eq(only.status,'RANK_ONLY_ROOT_INVENTORY');eq(only.finiteInSpectrumCount,6);eq(only.observedModeCount,6);eq(only.records.length,0);eq(only.completeModeSetVerified,false);
 cases.push({name:'limited interval budget, rank-only inventory',status:only.status,finiteInSpectrumCount:only.finiteInSpectrumCount});
 const negatives=[];
 function reject(name,edit){const x=fixture();edit(x);const v=specialVerticalUnifiedCoverage(x);eq(v.status,'UNRESOLVED');eq(v.records.length,0);negatives.push({name,reason:v.reason});}
 reject('unified transfer lock open',a=>a.unified.combinationTransferAllowed=true);
 reject('duplicated source mode',a=>a.unified.modes[0].sourceMode=a.unified.modes[1].sourceMode);
 reject('incorrect gap limits',a=>a.unified.modes.at(-1).gapUpper+=1);
 reject('inconsistent highest verified checkpoint',a=>a.inertia.largestVerifiedCheckpoint.negative++);
 reject('changed plan count',a=>a.recovery.gaps[0].multiplicity++);
 reject('changed recovered count',a=>a.recovery.recoveredCount++);
 reject('rank conflict',a=>a.M=diag([1,0,0,0,0,0,0,0]));
 // Independently sample exact branch ordinates and finite omitted subset.
 const spectrum=(T)=>T<=profile.TAD?profile.SDS*(.32+.48*T/profile.TAD):T<=profile.TBD?.8*profile.SDS:.8*profile.SDS*profile.TBD/T;
 for(const Tlim of [1,.07,.012]){
  const b=specialVerticalHighFrequencyBound({profile,g,checkpointLambda:(2*Math.PI/Tlim)**2,physicalUpper:3,fullPhysicalUpper:8,localStiffnessDiagonal:120});
  const factor=g*spectrum(Tlim)*Tlim/(2*Math.PI);
  near(b.maxPeriodS,Tlim);near(b.spectralVelocityFactor,factor);near(b.localUpper,factor*Math.sqrt(360));near(b.fullUpper,factor*Math.sqrt(960));eq(b.omittedStationForceBoundVerified,false);
  for(let i=1;i<=1000;i++){const T=Tlim*i/1000;assert.ok(g*spectrum(T)*T/(2*Math.PI)<=b.spectralVelocityFactor);inequalities++;}
  // Two independent modal contributions chosen to satisfy Cauchy energy and
  // participation limits, not assumed to be actual structural eigenvectors.
  const gamma=[1,Math.sqrt(2)],energy=[Math.sqrt(60),Math.sqrt(60)];
  const observed=gamma.reduce((s,v,i)=>s+Math.abs(v*energy[i]*g*spectrum(Tlim/(i+1))*(Tlim/(i+1))/(2*Math.PI)),0);
  assert.ok(observed<=b.localUpper);inequalities++;
 }
 assert.throws(()=>specialVerticalHighFrequencyBound({profile,g,checkpointLambda:1,physicalUpper:3,fullPhysicalUpper:8,localStiffnessDiagonal:120}));
 return {comparisons,inequalities,maxError,cases,negativeTests:negatives.length,negatives};
}`);
console.log(JSON.stringify(run({},()=>{},assert),null,2));
