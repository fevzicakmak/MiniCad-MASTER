import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),script=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=script.indexOf('const verticalWorkerSource69j='),end=script.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',script.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:script}},function(parts){return {code:parts.join('')}}).code;
const source=read('special_vertical_modes.js');
const test=String.raw`
{
 const locks={...vertical69j.locks,designAllowed:false,normVerified:false},req={modelHash:'model',inputHash:'input',optionHash:'option'},identity={...locks,...req},contactHash='contact';
 const matches=(a,b)=>['modelHash','inputHash','optionHash'].every(k=>a[k]===b[k]);
 const ord=['N','Vy','Vz','T','My','Mz'],unit=['kN','kN','kN','kNm','kNm','kNm'],P=[.7,.1,.02],Z=[.43,.12],rho=(a,b)=>{const q=Math.min(a,b)/Math.max(a,b),z=.05;return 8*z*z*(1+q)*q**1.5/((1-q*q)**2+4*z*z*q*(1+q)**2)};
 const correlation=ps=>ps.map(a=>ps.map(b=>rho(a,b))),C=correlation(P),CZ=correlation(Z);
 const cov=(V,C,a,b)=>V.reduce((s,v,i)=>s+V.reduce((t,w,j)=>t+v[a]*w[b]*C[i][j],0),0);
 const stats=(V,C)=>{const d=V[0].length,covariance=Array.from({length:d},(_,a)=>Array.from({length:d},(_,b)=>cov(V,C,a,b)));return {covariance,cqc:covariance.map((v,j)=>Math.sqrt(Math.max(0,v[j]))),srss:V[0].map((_,j)=>Math.hypot(...V.map(v=>v[j])))}};
 const cqc=(a,C)=>stats(a.map(v=>[v]),C).cqc[0];
 const xy=['X','Y'].flatMap(main=>[-1,1].flatMap(sx=>[-1,1].map(sy=>({id:main+(sx>0?'+':'-')+(sy>0?'+':'-'),cx:(main==='X'?1:.3)*sx,cy:(main==='Y'?1:.3)*sy}))));
 const horiz=(s,EX,EY)=>{const values=xy.map(v=>s+v.cx*EX+v.cy*EY),min=Math.min(...values),max=Math.max(...values);return {staticValue:s,EX,EY,values,min,max,minCase:xy[values.indexOf(min)].id,maxCase:xy[values.indexOf(max)].id}};
 const both=(s,EX,EY,EZ,verticalSign)=>{const values=xy.flatMap(v=>[-1,1].map(zSign=>({id:v.id+'/Z'+(zSign>0?'+':'-'),horizontalCaseId:v.id,zSign,value:s+v.cx*EX+v.cy*EY+verticalSign*zSign*EZ}))),min=Math.min(...values.map(v=>v.value)),max=Math.max(...values.map(v=>v.value));return {staticValue:s,EX,EY,EZ,verticalSign,values,min,max,minCase:values.find(v=>v.value===min).id,maxCase:values.find(v=>v.value===max).id}};
 const scaleProfile={confirm:true,source:'test periods',irregularity:'UNKNOWN',X:{Tp:.9,TpA:.25},Y:{Tp:.12,TpA:.4},base:{confirm:true,kind:'NO_BASEMENT_DECLARED',baseZM:0,source:'test base'}};
 const profile={confirm:true,source:'test R/D/I',I:1.2,X:{R:8,D:3},Y:{R:7,D:2.5},scale:scaleProfile};
 const parameters={SDS:1,SD1:.4,TA:.08,TB:.4,TL:6,damping:.05,I:profile.I,X:profile.X,Y:profile.Y};
 const independentOrd=(T,axis)=>{
  const {R,D}=profile[axis],Sae=T<.08?.4+.6*T/.08:T<=.4?1:T<=6?.4/T:2.4/T**2,Ra=T<=.4?D+(R/profile.I-D)*T/.4:R/profile.I;
  return {T,Sae,Ra,SaR:Sae/Ra};
 };
 // Deliberately mixed signs/periods and unequal directional reductions.
 // One direction has beta>1, one can be clamped to 1; both gamma branches.
 const vectors=(i,k)=>P.map((_,m)=>ord.map((_,j)=>(i+1)*(j===5?0:j+1)*(k+1)*([1,-1.4,.62][m])+(j===5?0:(m===1?-.3:.2))));
 const action={id:'part',parent:'raw',element:'beam',cls:'beam',kind:'frame',dofs:Array.from({length:12},(_,i)=>i+1),axes:[[1,0,0],[0,1,0],[0,0,1]],order:ord,units:unit,stations:['I','J'].map((at,i)=>({at,xyzM:[i*20,0,3],directions:['X','Y'].map((axis,k)=>{const v=vectors(i,k);return {axis,vectors:v,...stats(v,C)}})}))};
 const geometryHash=hash65a(center65a.canonical([{id:action.id,element:action.element,kind:action.kind,cls:action.cls,dofs:action.dofs,axes:action.axes,stations:action.stations.map(s=>({at:s.at,xyzM:s.xyzM})),order:ord,units:unit}]));
 const actions={...identity,status:'SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC',modeCount:3,periodsS:P,correlation:C,contactHash,directionCombinationApplied:false,scaleApplied:false,parts:[action]};
 const directions=['X','Y'].map((axis,k)=>{
  const modes=P.map((T,i)=>{const spec=independentOrd(T,axis),elasticInertiaKN=(i+2)*(k+1)*10;return {mode:i+1,periodS:T,...spec,factor:1/spec.Ra,elasticInertiaKN,reducedInertiaKN:elasticInertiaKN/spec.Ra}});
  return {axis,modes,totalModelInertiaCqcKN:cqc(modes.map(v=>v.reducedInertiaKN),C)};
 });
 const reduced={id:'part',cls:'beam',stations:action.stations.map(s=>({at:s.at,directions:s.directions.map((v,k)=>({axis:v.axis,...stats(v.vectors.map((row,m)=>row.map(x=>x*directions[k].modes[m].factor)),C)}))}))};
 const reduction={...identity,status:'DECLARED_REDUCED_HORIZONTAL_DIAGNOSTIC',scaleApplied:false,profile,parameters,directions,elementActions:{...identity,status:'REDUCED_MODAL_ELEMENT_STATISTICS',scaleApplied:false,modeCount:3,parts:[reduced]}};
 const massT=100,g=9.81,physicalDirs=['X','Y'].map((axis,k)=>{
  const inertia=k===0?[10,-3,2]:[400,100,10],modes=P.map((periodS,i)=>({mode:i+1,periodS,gammaPart:1,inertiaKN:inertia[i],restoringKN:inertia[i],error:0})),modalKN=cqc(inertia,C),{Tp,TpA}=scaleProfile[axis],limitS=1.4*TpA,periodS=Math.min(Tp,limitS),spec=independentOrd(periodS,axis),minKN=.04*massT*g*profile.I,spectralKN=massT*g*spec.SaR,equivalentKN=Math.max(minKN,spectralKN);
  const candidates=[.8,.9].map(gammaE=>{const beta=Math.max(1,gammaE*equivalentKN/modalKN);return {gammaE,beta,scaledModalKN:beta*modalKN}});
  return {axis,modes,modalKN,restoringCqcKN:modalKN,maxConstraintError:0,scale:{...locks,status:'CONDITIONAL_PHYSICAL_BASE_SCALE',axis,scaleApplied:false,massT,modalKN,Tp,TpA,limitS,periodS,periodClipped:Tp>limitS,spec,minKN,spectralKN,equivalentKN,candidates,irregularity:'UNKNOWN'}};
 });
 const physicalBase={...identity,status:'DECLARED_NO_BASEMENT_PHYSICAL_CUT',massT,baseZ:0,declaration:scaleProfile.base,directions:physicalDirs,upperPartIds:['part'],scaleApplied:false};
 const branches=[.8,.9].map((gammaE,i)=>({id:'gamma-'+gammaE,gammaE,betaX:physicalDirs[0].scale.candidates[i].beta,betaY:physicalDirs[1].scale.candidates[i].beta}));
 const oldCases=[{id:'GQ',weights:{G:1,Q:1}},{id:'G09',weights:{G:.9,Q:0}}].map(v=>({...v,status:'MATCHED_PARTIAL_ELASTIC_CANDIDATES',contactHash}));
 const scaled={...identity,status:'CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES',contactHash,geometryHash,scaleApplied:true,branches,cases:oldCases,records:[{id:'part',element:'beam',cls:'beam',stations:reduced.stations.map((s,i)=>({at:s.at,components:ord.map((key,j)=>({key,unit:unit[j],baselines:oldCases.map((b,k)=>{const staticValue=(i+1)*(j+1)*(k?-1:1)*2;return {caseId:b.id,staticValue,branches:branches.map(br=>({branchId:br.id,...horiz(staticValue,s.directions[0].cqc[j]*br.betaX,s.directions[1].cqc[j]*br.betaY)}))}})}))}))}]};
 const originalZ=action.stations.map((s,i)=>({at:s.at,xyzM:s.xyzM,components:ord.map((key,j)=>{const fullVectors=[(j+1)*(i+1)*3,-(j+1)*1.7],fullCqc=cqc(fullVectors,CZ);return {key,unit:unit[j],fullVectors,fullCqc,localVectors:[999,999],localCqc:999}})}));
 const t={...identity,status:'MATCHED_RITZ_PARTIAL_SPECTRUM',contactHash,geometryHash,verticalSpecialModalVerified:false,completeModeSetVerified:false,omittedStationForceBoundVerified:false,localAdequacyConfirmed:false,combinedContactVerified:false,simultaneousVector:false,modes:Z.map((periodS,i)=>({mode:i+1,periodS,lambda:(2*Math.PI/periodS)**2,residual:0})),correlation:CZ,records:[{id:'part',parent:'raw',element:'beam',order:ord,units:unit,stations:originalZ}],gapRecovery:{status:'some recovered but intentionally untouched',records:[{invalid:true}]}};
 const special={...identity,status:'PARTIAL_SPECIAL_VERTICAL_SPECTRUM_DIAGNOSTIC',contactHash,geometryHash,profile:vertical69j.parameters(1,.4),systems:[{...locks,status:'PARTIAL_RETAINED_GLOBAL_MODES',seed:'beam',contactHash,geometryHash,targetedModes:t}]};
 const cases=[{id:'GQ_S',weights:{G:1,Q:1,S:.2,H:0},verticalSign:.3},{id:'G09_H',weights:{G:.9,Q:0,S:0,H:1},verticalSign:-.3}].map(v=>({...v,status:'STATIC_EFFECTS_CONTACT_MATCHED',contactHash}));
 const partialRecord={id:'part',parent:'raw',element:'beam',cls:'beam',kind:'frame',order:ord,units:unit,stations:action.stations.map((s,i)=>({at:s.at,xyzM:s.xyzM,components:ord.map((key,j)=>{
  const EX=s.directions[0].cqc[j],EY=s.directions[1].cqc[j],EZ=originalZ[i].components[j].fullCqc;
  return {key,unit:unit[j],EX,EY,EZ,baselines:cases.map((v,k)=>({caseId:v.id,...both((i+1)*(j-2)*(k===0?4:-3),EX,EY,EZ,v.verticalSign)}))};
 })}))};
 const partial={...identity,status:'CONDITIONAL_SPECIAL_VERTICAL_PARTIAL_COMPONENT_CANDIDATES',contactHash,geometryHash,scaleApplied:false,reductionApplied:false,cases,matchedCaseCount:2,candidateCount:384,systems:[{status:'MATCHED_SYSTEM_PARTIAL_COMPONENT_CANDIDATES',seed:'beam',modeCount:2,matchedCaseCount:2,candidateCount:384,records:[partialRecord]}]};
 const args={partial,special,physicalBase,scaled,reduction,actions,req,locks,matches,componentCandidates:horiz};
 const prior=JSON.stringify(args),out=specialVerticalScaledCandidates(args);
 assert.equal(out.status,'CONDITIONAL_SPECIAL_VERTICAL_SCALED_COMPONENT_CANDIDATES',JSON.stringify({reason:out.reason,systems:out.systems.map(v=>v.reason)}));
 assert.equal(out.candidateCount,768);assert.equal(out.systems.length,1);assert.equal(out.systems[0].status,'MATCHED_SYSTEM_SCALED_PARTIAL_COMPONENT_CANDIDATES');assert.equal(out.matchedCaseCount,2);
 assert.ok(branches[0].betaX>1);assert.ok(branches[1].betaX>branches[0].betaX);assert.equal(branches[0].betaY,1);
 assert.equal(JSON.stringify(args),prior,'Prior data mutated');
 const lock=v=>{for(const k of ['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed','fullShiftAuthorized','adequacyConfirmed','normVerified','verticalSpecialModalVerified','localAdequacyConfirmed','combinedContactVerified','simultaneousVector','completeModeSetVerified','omittedStationForceBoundVerified','verticalScaleApplied','verticalReductionApplied','approximateVerticalApplied','gapRecoveryIncluded'])assert.equal(v[k],false,k)};
 lock(out);assert.equal(out.scaleApplied,true);assert.equal(out.reductionApplied,true);
 let comparisons=0,maxError=0;
 const close=(a,b)=>{const e=Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));assert.ok(Number.isFinite(e)&&e<1e-8,a+' vs '+b);comparisons++;maxError=Math.max(maxError,e)};
 for(const [i,s] of out.systems[0].records[0].stations.entries())for(const [j,c] of s.components.entries()){
  const EZ=cqc(originalZ[i].components[j].fullVectors,CZ);close(c.EZ,EZ);
  for(const [k,b] of c.baselines.entries()){
   const stat=partialRecord.stations[i].components[j].baselines[k].staticValue;close(b.staticValue,stat);close(b.EZ,EZ);assert.equal(b.verticalSign,cases[k].verticalSign);
   for(const [l,br] of b.branches.entries()){
    const {betaX,betaY,id}=branches[l],X=cqc(vectors(i,0).map((row,m)=>row[j]/independentOrd(P[m],'X').Ra),C)*betaX,Y=cqc(vectors(i,1).map((row,m)=>row[j]/independentOrd(P[m],'Y').Ra),C)*betaY;
    close(br.EX,X);close(br.EY,Y);close(br.EZ,EZ);assert.equal(br.branchId,id);
    const all=both(stat,X,Y,EZ,cases[k].verticalSign);close(br.min,all.min);close(br.max,all.max);assert.equal(br.minCase,all.minCase);assert.equal(br.maxCase,all.maxCase);
   }
  }
 }
 const negatives=[];
 const bad=(label,mutate)=>{
  const a=structuredClone({...args,matches:null,componentCandidates:null});a.matches=matches;a.componentCandidates=horiz;mutate(a);
  const b=specialVerticalScaledCandidates(a);lock(b);assert.equal(b.status,'BLOCKED',label+': '+JSON.stringify(b));assert.equal(b.candidateCount,0);assert.equal(b.scaleApplied,false);negatives.push({label,reason:b.systems[0]?.reason??b.reason});
 };
 bad('stale reduced option',a=>a.reduction.optionHash='old');
 bad('foreign contact',a=>a.scaled.contactHash='old');
 bad('foreign geometry',a=>a.partial.geometryHash='old');
 bad('tampered own coordinates',a=>a.actions.parts[0].stations[0].xyzM[0]=1);
 bad('unlocked physics',a=>a.physicalBase.designAllowed=true);
 bad('foreign target request',a=>a.special.systems[0].targetedModes.inputHash='different');
 bad('missing upper part',a=>a.physicalBase.upperPartIds=[]);
 bad('wrong beta',a=>a.physicalBase.directions[0].scale.candidates[0].beta*=2);
 bad('wrong reported beta branch',a=>a.scaled.branches[0].betaX*=2);
 bad('wrong reduction factor',a=>a.reduction.directions[0].modes[0].factor*=1.01);
 bad('wrong reduction ordinate',a=>a.reduction.directions[1].modes[0].Ra*=1.01);
 bad('wrong reduction profile',a=>a.reduction.parameters.X.R*=1.01);
 bad('bad reduced covariance',a=>a.reduction.elementActions.parts[0].stations[0].directions[0].covariance[0][1]+=1);
 bad('bad reduced cqc',a=>a.reduction.elementActions.parts[0].stations[0].directions[0].cqc[0]+=1);
 bad('bad scaled branch amplitude',a=>a.scaled.records[0].stations[0].components[0].baselines[0].branches[0].EX+=1);
 bad('bad scaled branch envelope',a=>a.scaled.records[0].stations[0].components[0].baselines[0].branches[0].min+=1);
 bad('wrong vertical sign',a=>a.partial.cases[0].verticalSign=-.3);
 bad('approximate static weights',a=>a.partial.cases[0].weights.G=1.2);
 bad('unmatched contact case',a=>a.partial.cases[0].contactHash='different');
 bad('wrong targeted full vector',a=>a.special.systems[0].targetedModes.records[0].stations[0].components[0].fullVectors[0]+=1);
 bad('tampered static replay',a=>a.partial.systems[0].records[0].stations[0].components[0].baselines[0].staticValue+=1);
 bad('tampered original EZ',a=>a.partial.systems[0].records[0].stations[0].components[0].EZ+=1);
 bad('faulty original candidate',a=>a.partial.systems[0].records[0].stations[0].components[0].baselines[0].values[0].value+=1);
 const no=specialVerticalScaledCandidates({...args,physicalBase:{status:'NOT_REQUESTED'}});assert.equal(no.status,'NOT_REQUESTED');lock(no);
 assert.ok(comparisons>250&&negatives.length>=20);
 return {status:out.status,branches:out.branches,candidateCount:out.candidateCount,comparisons,maxError,negatives};
}`;
const result=new Function('self','postMessage','assert',worker+'\n'+source+'\n'+test)({},()=>{},assert);
console.log(JSON.stringify(result,null,2));
