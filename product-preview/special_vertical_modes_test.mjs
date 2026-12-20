import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const test=new Function('self','postMessage','assert',worker+'\n'+read('./special_vertical_modes.js')+String.raw`
{
const eq=(ok,msg)=>assert.ok(ok,msg);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mv=(A,x)=>A.map(row=>dot(row,x));
const close=(a,b,t=1e-8)=>{const err=Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));eq(Number.isFinite(a)&&Number.isFinite(b)&&err<=t,'Independent comparison '+a+' != '+b+' (error '+err+')');comparisons++;maxError=Math.max(maxError,err)};
let comparisons=0,maxError=0;
const upper=A=>A.flatMap((row,i)=>row.flatMap((v,j)=>j>=i&&v!==0?[[i+1,j+1,v]]:[]));
const profile={SDS:1,SD1:.4,TAD:.4/15,TBD:.4/3,TLD:3,RoverI:1,D:1,damping:.05},g=9.80665;
// All three spectrum branches, independently expressed from the code equation.
const sa=T=>T<=.4/15?.32+.48*T/(.4/15):T<=.4/3?.8:.8*(.4/3)/T;
const cqc=(v,T)=>Math.sqrt(Math.max(0,v.reduce((s,a,i)=>s+v.reduce((z,b,j)=>{
 const r=Math.min(T[i],T[j])/Math.max(T[i],T[j]);
 return z+a*b*(8*.05**2*(1+r)*r**1.5/((1-r*r)**2+4*.05**2*r*(1+r)**2));
},0),0)));
const locks={realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,designAllowed:false,combinationTransferAllowed:false,localAdequacyConfirmed:false};
const order=['N','Vy','Vz','T','My','Mz'],units=['kN','kN','kN','kNm','kNm','kNm'];
const axes=[[1,0,0],[0,1,0],[0,0,1]],stations=[{at:'I',xyzM:[0,0,0]},{at:'J',xyzM:[20,0,0]}];
// A deterministic signed linear station-action operator independent of the
// production implementation; it exercises both I and J signs, every component,
// distinct coordinates and the physical full-displacement mapping.
const coefI=[[2,-3],[0,4],[-6,0],[3,5],[9,-2],[-4,7]],coefJ=[[-2,3],[1,-5],[6,0],[-3,-5],[-7,4],[5,-8]];
const componentValues=(a,b)=>[coefI,coefJ].map(A=>A.map(row=>row[0]*a+row[1]*b));
const operator=p=>({axes,order,units,stations,evaluate:u=>{eq(u.length===12,'full frame displacement size');return {values:componentValues(u[2],u[8])}}});
const parts=[{id:'beam:1',parent:'beam',element:'beam',kind:'frame',dofs:Array.from({length:12},(_,i)=>i+1),from:[0,0,0],to:[20,0,0],axes,lengthM:20}];
function fixture(constrained,periods=[.7,.08,.013]){
 const n=3,N=18,T=Array.from({length:N},()=>[]),translationAxes=Array.from({length:N},(_,i)=>i%6<3?i%6:-1);
 const fullMassDiagonal=Array.from({length:N},(_,i)=>translationAxes[i]<0?0:[2,3,5][Math.floor(i/6)]),localMass=Array.from({length:N},(_,i)=>translationAxes[i]<0?0:[1.2,2.1,3.4][Math.floor(i/6)]);
 T[2]=constrained?[[0,1],[1,1]]:[[0,1]];T[8]=[[1,1]];T[14]=[[2,1]];
 const denseT=T.map(row=>Array.from({length:n},(_,j)=>row.find(([k])=>j===k)?.[1]??0));
 const M=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>denseT.reduce((s,v,k)=>s+v[i]*fullMassDiagonal[k]*v[j],0)));
 // Hand-built M-orthonormal basis. Rotate the first two vectors so the
 // independent expected answer cannot be reduced to coordinate selection.
 const u=[1/Math.sqrt(M[0][0]),0,0],w=[-M[0][1]/M[0][0],1,0],wn=Math.sqrt(dot(w,mv(M,w)));const v=w.map(x=>x/wn);
 const Q=[u.map((x,j)=>.6*x+.8*v[j]),u.map((x,j)=>-.8*x+.6*v[j]),[0,0,1/Math.sqrt(5)]];
 const lambdas=periods.map(T=>(2*Math.PI/T)**2),MQ=Q.map(q=>mv(M,q));
 const K=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>MQ.reduce((s,v,k)=>s+lambdas[k]*v[i]*v[j],0)));
 const full=Q.map(q=>mv(denseT,q));
 const gamma=(vector,m)=>vector.reduce((s,x,i)=>s+(translationAxes[i]===2?x*m[i]:0),0);
 const localGammas=full.map(v=>gamma(v,localMass)),fullGammas=full.map(v=>gamma(v,fullMassDiagonal));
 const expectedMass=localGammas.reduce((s,v)=>s+v*v,0),d={...locks,K:upper(K),M:upper(M),T,translationAxes,fullMassDiagonal,reducedDofs:n,fullDofs:N};
 const local={mass:localMass};
 const solveRitz=(dd,ll,count)=>{
  eq(dd===d&&ll===local,'Ritz input identity');
  // Flip one high-count vector and reported gamma to test sign-invariant MAC.
  const sign=Q.map((_,i)=>count>4&&i===1?-1:1),vectors=Q.map((q,i)=>q.map(x=>sign[i]*x));
  const modes=vectors.map((q,i)=>({mode:i+1,lambda:lambdas[i],periodS:periods[i],gamma:localGammas[i]*sign[i],effectiveMassT:localGammas[i]**2,residual:0,converged:true}));
  return {...locks,vectors,modes,capturedMassT:expectedMass,referenceMassT:localMass.reduce((s,x,i)=>s+(translationAxes[i]===2?x:0),0),upperBoundT:expectedMass,requested:count,massOrthError:0};
 };
 const massBound=(dd,ll)=>{eq(dd===d&&ll===local,'Mass bound input identity');return {estimateT:expectedMass,residual:0,iterations:1,designAllowed:false}};
 return {d,local,solveRitz,massBound,periods,Q,lambdas,full,localGammas,fullGammas,expectedMass,K,M};
}
const args=f=>({d:f.d,local:f.local,profile,g,parts,operator,solveRitz:f.solveRitz,massBound:f.massBound,maxCount:8});
const lockCheck=v=>eq(v.designAllowed===false&&v.localAdequacyConfirmed===false&&v.combinationTransferAllowed===false&&v.verticalSpecialModalVerified===false,'Unsafe lock state');
function verify(f,result){
 eq(result.status==='MATCHED_RITZ_PARTIAL_SPECTRUM','No retained modes: '+JSON.stringify(result));lockCheck(result);
 eq(result.modes.length===f.Q.length,'Expected all independent eigenpairs');
 const byMode=result.modes.map(q=>{const i=f.lambdas.findIndex(v=>Math.abs(v-q.lambda)<1e-7*Math.max(1,v));eq(i>=0,'Unexpected eigenvalue');return i});
 eq(new Set(byMode).size===f.Q.length,'Repeated accepted eigenpair');
 for(const [j,m] of result.modes.entries()){
  const i=byMode[j];close(m.lambda,f.lambdas[i]);close(m.periodS,f.periods[i]);close(m.SaG,sa(f.periods[i]));close(m.residual,0,1e-6);close(Math.abs(m.gammaLocal),Math.abs(f.localGammas[i]),1e-6);close(Math.abs(m.gammaFull),Math.abs(f.fullGammas[i]),1e-6);close(m.gammaLocal+m.gammaExternal,m.gammaFull,1e-6);close(m.mac,1,1e-6);close(m.lambdaRelativeChange,0,1e-6);
 }
 close(result.capturedMassT,f.expectedMass,1e-6);close(result.constrainedMassEstimateT,f.expectedMass,1e-6);close(result.retainedLocalMassRatio,1,1e-6);close(result.omittedMassEstimateT,0,1e-6);
 eq(result.records.length===1,'Frame coverage');const p=result.records[0];eq(p.id===parts[0].id&&p.element===parts[0].element&&p.order.join()===order.join()&&p.units.join()===units.join(),'Frame identity');
 eq(p.stations.length===2,'I/J coverage');
 for(const [s,st] of p.stations.entries()){
  eq(st.at===stations[s].at&&st.xyzM.join()===stations[s].xyzM.join()&&st.components.length===order.length,'Station identity');
  for(const [k,c] of st.components.entries()){
   eq(c.key===order[k]&&c.unit===units[k],'Component key/unit');
   const L=byMode.map(i=>componentValues(f.full[i][2],f.full[i][8])[s][k]*f.localGammas[i]*sa(f.periods[i])*g/f.lambdas[i]);
   const F=byMode.map(i=>componentValues(f.full[i][2],f.full[i][8])[s][k]*f.fullGammas[i]*sa(f.periods[i])*g/f.lambdas[i]);
   eq(c.localVectors.length===L.length&&c.fullVectors.length===F.length,'Signed modal vectors');L.forEach((x,j)=>close(c.localVectors[j],x,1e-6));F.forEach((x,j)=>close(c.fullVectors[j],x,1e-6));
   const T=byMode.map(i=>f.periods[i]);close(c.localCqc,cqc(L,T),1e-6);close(c.fullCqc,cqc(F,T),1e-6);
  }
 }
}
const f1=fixture(false),f2=fixture(true);
const cases=[];
for(const [name,f] of [['diagonal',f1],['constrained non-diagonal mass',f2]]){
 const result=specialVerticalModeDiagnostic(args(f));verify(f,result);cases.push({name,status:result.status,modes:result.modes.length,mass:result.capturedMassT});
}
// Compare with the existing actual Ritz algorithm as well as the exact injected
// vectors. Three degrees are intentionally small enough for an independent
// analytic generalized eigensolution to cover the complete space.
const real=specialVerticalModeDiagnostic({...args(f2),solveRitz:verticalRitz69j,massBound:verticalMassBound69j});verify(f2,real);cases.push({name:'actual legacy Ritz on constrained fixture',status:real.status,modes:real.modes.length,mass:real.capturedMassT});
const negatives=[];
function blocked(name,a){const v=specialVerticalModeDiagnostic(a);lockCheck(v);eq(['BLOCKED','NO_STABLE_RITZ_MODES'].includes(v.status),'Damaged input accepted: '+name+' '+JSON.stringify(v));eq(!v.modes?.length&&!v.records?.length,'Damaged input emitted modes or actions: '+name);negatives.push({name,status:v.status,reason:v.reason??null})}
const badMass={...f2.d,M:f2.d.M.map((row,i)=>i===0?[...row.slice(0,2),row[2]*1.1]:row)};
blocked('changed reduced mass', {...args(f2),d:badMass,solveRitz:(d,l,c)=>f2.solveRitz(f2.d,l,c),massBound:(d,l)=>f2.massBound(f2.d,l)});
blocked('unlocked solver state',{...args(f2),d:{...f2.d,realDesignAllowed:true},solveRitz:(d,l,c)=>f2.solveRitz(f2.d,l,c),massBound:(d,l)=>f2.massBound(f2.d,l)});
blocked('underestimated constrained mass',{...args(f2),massBound:()=>({estimateT:f2.expectedMass*.1,residual:0,designAllowed:false})});
blocked('invalid constrained mass residual',{...args(f2),massBound:()=>({estimateT:f2.expectedMass,residual:.1,designAllowed:false})});
blocked('invalid profile',{...args(f2),profile:{...profile,RoverI:2}});
blocked('duplicate frame part ID',{...args(f2),parts:[parts[0],parts[0]]});
blocked('invalid full DOF identity',{...args(f2),parts:[{...parts[0],dofs:[0,...parts[0].dofs.slice(1)]}]});
blocked('wrong physical station coordinates',{...args(f2),parts:[{...parts[0],to:[21,0,0]}]});
blocked('wrong axis identity',{...args(f2),parts:[{...parts[0],axes:[[0,1,0],[1,0,0],[0,0,1]]}]});
blocked('wrong units',{...args(f2),operator:p=>({...operator(p),units:['m',...units.slice(1)]})});
const damagedSolver=(d,l,c)=>{const out=f2.solveRitz(d,l,c);return {...out,vectors:out.vectors.map(v=>v.map(x=>x*1.1))}};
blocked('non-unit modal mass despite forged metadata',{...args(f2),solveRitz:damagedSolver});
const residualSolver=(d,l,c)=>{const out=f2.solveRitz(d,l,c);return {...out,modes:out.modes.map(v=>({...v,lambda:v.lambda*1.1,periodS:v.periodS/Math.sqrt(1.1)}))}};
blocked('wrong eigenvalue despite forged residual',{...args(f2),solveRitz:residualSolver});
const staleGamma=(d,l,c)=>{const out=f2.solveRitz(d,l,c);return {...out,modes:out.modes.map(v=>({...v,gamma:v.gamma+1,effectiveMassT:(v.gamma+1)**2}))}};
blocked('forged participation metadata',{...args(f2),solveRitz:staleGamma});
// Repeated eigenvalues: a rotated M-orthonormal basis is allowed only
// as a matched observed group with a converged guard eigenvalue. CQC for
// exact degeneracy must be invariant, including cross terms to other modes.
const repeat=fixture(true,[.7,.7,.013]),rep=specialVerticalModeDiagnostic(args(repeat));lockCheck(rep);
eq(rep.status==='MATCHED_RITZ_PARTIAL_SPECTRUM'&&rep.modes.length===3&&rep.matchedClusterCount===1,'Repeated subspace not retained as group');
eq(rep.clusters.length===1&&rep.clusters[0].status==='MATCHED'&&rep.clusters[0].highModes.join()==='1,2'&&rep.clusterCompleteMultiplicityVerified===false,'Repeated eigenspace scope');
const rotate=(d,l,c)=>{
 const z=repeat.solveRitz(d,l,c);if(c<=4)return z;
 const [u,v,w]=repeat.Q,Q=[u.map((x,j)=>.6*x+.8*v[j]),u.map((x,j)=>-.8*x+.6*v[j]),w];
 const modes=Q.map((q,i)=>{const full=d.T.map(row=>row.reduce((s,[j,a])=>s+a*q[j],0)),gamma=full.reduce((s,x,j)=>s+(d.translationAxes[j]===2?x*l.mass[j]:0),0);return {...z.modes[i],gamma,effectiveMassT:gamma**2}});
 return {...z,vectors:Q,modes,capturedMassT:modes.reduce((s,m)=>s+m.effectiveMassT,0)};
};
const rotated=specialVerticalModeDiagnostic({...args(repeat),solveRitz:rotate});lockCheck(rotated);
eq(rotated.status==='MATCHED_RITZ_PARTIAL_SPECTRUM'&&rotated.matchedClusterCount===1,'Rotated repeated eigenspace not matched');
close(rotated.clusters[0].minMassMACLowerBound,1,1e-6);
close(rotated.capturedMassT,rep.capturedMassT);close(rotated.omittedMassEstimateT,0,1e-6);
for(const [i,st] of rotated.records[0].stations.entries())for(const [j,c] of st.components.entries()){
 const r=rep.records[0].stations[i].components[j];close(c.localCqc,r.localCqc,1e-6);close(c.fullCqc,r.fullCqc,1e-6);
}
cases.push({name:'repeated eigenvalue rotated observed subspace, CQC invariant',status:rotated.status,modes:rotated.modes.length,clusters:rotated.matchedClusterCount});
// A hidden member of a repeated eigenspace can evade both truncated searches.
// Such a matched singleton is NOT proof of isolation or complete multiplicity.
const hiddenSolver=(d,l,c)=>{
 const z=repeat.solveRitz(d,l,c),keep=[0,2],modes=keep.map((k,i)=>({...z.modes[k],mode:i+1}));
 return {...z,vectors:keep.map(k=>z.vectors[k]),modes,capturedMassT:modes.reduce((s,m)=>s+m.effectiveMassT,0)};
};
const hidden=specialVerticalModeDiagnostic({...args(repeat),solveRitz:hiddenSolver});lockCheck(hidden);
eq(hidden.status==='MATCHED_RITZ_PARTIAL_SPECTRUM'&&hidden.modes.length===2&&hidden.completeModeSetVerified===false&&hidden.clusterCompleteMultiplicityVerified===false&&hidden.omittedStationForceBoundVerified===false,'Hidden repeated mode falsely certified');
close(hidden.omittedMassEstimateT,repeat.localGammas[1]**2,1e-6);
cases.push({name:'hidden repeated eigenpair never certified',status:hidden.status,modes:hidden.modes.length,omitted:hidden.omittedMassEstimateT});
// A finite but incomplete stable basis reports its omitted excitation mass, not
// modal sufficiency, even when all returned eigenpairs are exact.
const tailSolver=(d,l,c)=>{const z=f2.solveRitz(d,l,c),keep=2,modes=z.modes.slice(0,keep);return {...z,vectors:z.vectors.slice(0,keep),modes,capturedMassT:modes.reduce((s,v)=>s+v.gamma*v.gamma,0)}};
const tail=specialVerticalModeDiagnostic({...args(f2),solveRitz:tailSolver});lockCheck(tail);
eq(tail.status==='MATCHED_RITZ_PARTIAL_SPECTRUM'&&tail.modes.length===2,'Incomplete but stable modes not retained');close(tail.omittedMassEstimateT,f2.localGammas[2]**2,1e-6);eq(tail.retainedLocalMassRatio<1,'Omitted mass hidden');cases.push({name:'stable truncated basis',status:tail.status,modes:tail.modes.length,omitted:tail.omittedMassEstimateT});
// A genuinely nonconverged vector with correctly reported residual is not
// corrupt metadata: it is an ordinary insufficient Ritz search and must
// produce NO_STABLE_RITZ_MODES, rather than any CQC number.
const nonconverged=(d,l,c)=>{
 const z=f2.solveRitz(d,l,c),v=f2.Q[0].map((x,j)=>(x+f2.Q[1][j])/Math.sqrt(2)),vm=mv(f2.M,v),vk=mv(f2.K,v),lambda=dot(v,vk)/dot(v,vm);
 const res=Math.hypot(...vk.map((x,j)=>x-lambda*vm[j]))/(Math.hypot(...vk)+lambda*Math.hypot(...vm));
 const full=f2.d.T.map(row=>row.reduce((s,[j,a])=>s+a*v[j],0)),gamma=full.reduce((s,x,j)=>s+(f2.d.translationAxes[j]===2?x*f2.local.mass[j]:0),0);
 return {...z,vectors:[v],modes:[{mode:1,lambda,periodS:2*Math.PI/Math.sqrt(lambda),gamma,effectiveMassT:gamma*gamma,residual:res,converged:false}],capturedMassT:gamma*gamma};
};
const badResidual=specialVerticalModeDiagnostic({...args(f2),solveRitz:nonconverged});lockCheck(badResidual);
eq(badResidual.status==='NO_STABLE_RITZ_MODES'&&badResidual.modes.length===0&&badResidual.records.length===0&&badResidual.excluded.some(x=>x.reason==='RESIDUAL_NOT_CONVERGED'),'Valid but unresolved mode improperly used');
cases.push({name:'honest nonconverged mode excluded',status:badResidual.status,modes:0});
const outside=fixture(true,[3.2,.08,.013]),out=specialVerticalModeDiagnostic(args(outside));lockCheck(out);
eq(out.status==='MATCHED_RITZ_PARTIAL_SPECTRUM'&&out.modes.length===2&&out.excluded.some(x=>x.reason==='OUTSIDE_SPECTRUM_DOMAIN')&&out.modes.every(v=>v.periodS<=3),'Out-of-domain mode extrapolated');
close(out.omittedMassEstimateT,outside.localGammas[0]**2,1e-6);cases.push({name:'period beyond spectrum domain excluded',status:out.status,modes:out.modes.length,omitted:out.omittedMassEstimateT});
return {cases,negatives,comparisons,maxError};
}
`);
const result=test({},()=>{},assert);
console.log(JSON.stringify(result,null,2));
