import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const test=new Function('self','postMessage','assert',worker+'\n'+read('./special_vertical_modes.js')+String.raw`
{
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),mv=(A,x)=>A.map(row=>dot(row,x));
 const sum=a=>a.reduce((s,v)=>s+v,0),norm=a=>Math.hypot(...a);
 const finite=Number.isFinite,eq=(ok,msg)=>assert.ok(ok,msg);
 let comparisons=0,maxError=0,inequalities=0;
 const close=(a,b,t=1e-10)=>{
  const err=Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));
  eq(finite(a)&&finite(b)&&err<=t,'Independent comparison '+a+' != '+b+' (error '+err+')');
  comparisons++;maxError=Math.max(maxError,err);
 };
 const atMost=(a,b,t=1e-9)=>{
  eq(finite(a)&&finite(b)&&a<=b+t*Math.max(1,Math.abs(a),Math.abs(b)),'Bound exceeded: '+a+' > '+b);
  inequalities++;
 };
 // Direct dense SPD check and solve, independent of the application's
 // tangent factorization and the modal algorithm used by the helper.
 function chol(K){
  const n=K.length,L=Array.from({length:n},()=>Array(n).fill(0));
  for(let i=0;i<n;i++)for(let j=0;j<=i;j++){
   const v=K[i][j]-sum(Array.from({length:j},(_,k)=>L[i][k]*L[j][k]));
   if(i===j){eq(v>0&&finite(v),'Tangent or unallocated stiffness not SPD');L[i][i]=Math.sqrt(v)}
   else L[i][j]=v/L[j][j];
  }
  return L;
 }
 function solve(K,b){
  const L=chol(K),n=b.length,y=Array(n).fill(0),x=Array(n).fill(0);
  for(let i=0;i<n;i++)y[i]=(b[i]-sum(Array.from({length:i},(_,j)=>L[i][j]*y[j])))/L[i][i];
  for(let i=n-1;i>=0;i--)x[i]=(y[i]-sum(Array.from({length:n-i-1},(_,k)=>L[i+k+1][i]*x[i+k+1])))/L[i][i];
  return x;
 }
 const spectrum=(SDS,SD1,T)=>{
  const TA=SD1/(15*SDS),TB=SD1/(3*SDS);
  if(T<0||T>3)throw Error('Independent spectrum outside domain');
  return T<=TA?SDS*(.32+.48*T/TA):T<=TB?.8*SDS:.8*SDS*TB/T;
 };
 const rho=(T,U)=>{const x=Math.min(T,U)/Math.max(T,U);return 8*.05**2*(1+x)*x**1.5/((1-x*x)**2+4*.05**2*x*(1+x)**2)};
 const cqc=(v,T)=>Math.sqrt(Math.max(0,sum(v.map((a,i)=>sum(v.map((b,j)=>a*b*rho(T[i],T[j])))))));
 const g=9.80665;
 const profile=(SDS,SD1)=>({SDS,SD1,TAD:SD1/(15*SDS),TBD:SD1/(3*SDS),TLD:3,RoverI:1,D:1,damping:.05});
 const profiles=[profile(1,.4),profile(.2,1.2),profile(2.4,.08)];
 const cases=[];
 for(const q of profiles){
  // Independently verify the largest possible spectral velocity product at
  // all branch endpoints and a dense grid, with no extrapolation past TLD.
  const corners=[0,q.TAD,q.TBD,q.TLD],peak=Math.max(...corners.map(T=>T*spectrum(q.SDS,q.SD1,T))),expectedFactor=g*peak/(2*Math.PI);
  const result=specialVerticalPhysicalForceBound({profile:q,g,localMassUpper:3,fullMassUpper:10,localStiffnessDiagonal:120});
  close(result.spectralVelocityFactor,expectedFactor);
  close(result.localUpper,expectedFactor*Math.sqrt(3*120));close(result.fullUpper,expectedFactor*Math.sqrt(10*120));
  eq(result.scope==='CONDITIONAL_IN_DOMAIN_TOTAL_AND_TAIL'&&result.omittedStationForceBoundVerified===false,'No certified omitted station force claim');
  for(let i=0;i<=3000;i++){
   const T=3*i/3000;atMost(g*T*spectrum(q.SDS,q.SD1,T)/(2*Math.PI),result.spectralVelocityFactor);
  }
  cases.push({spectrum:[q.SDS,q.SD1],factor:result.spectralVelocityFactor});
 }

 // Exact hand-constructed generalized eigensolution with four finite
 // modes, a massless rotational coordinate and a coupled SPD tangent.
 // Kc has prescribed eigenvectors in the physical translational mass;
 // eliminating the single rotation from the full stiffness gives Kc.
 const q=profiles[0],periods=[3.2,.7,.08,.013],m=[2,3,5,7],local=[1.2,2.1,3.4,4.2];
 const n=5,lambda=periods.map(T=>(2*Math.PI/T)**2),rot=[.07,-.05,.09,-.03],s=700;
 const B=[[.6,.8,0,0],[-.8,.6,0,0],[0,0,.8,.6],[0,0,-.6,.8]];
 const U=B.map(v=>v.map((x,i)=>x/Math.sqrt(m[i])));
 const Kc=Array.from({length:4},(_,i)=>Array.from({length:4},(_,j)=>sum(U.map((v,k)=>lambda[k]*m[i]*v[i]*m[j]*v[j]))));
 const K=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>(i<4&&j<4?Kc[i][j]:0)+s*(i<4?rot[i]:1)*(j<4?rot[j]:1)));
 const M=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j&&i<4?m[i]:0));
 const Phi=U.map(v=>[...v,-dot(rot,v)]);
 const fLocal=[...local,0],fFull=[...m,0],localUpper=sum(local.map((v,i)=>v*v/m[i])),fullUpper=sum(m);
 chol(K);
 eq(M[4].every(v=>v===0)&&K[4][4]>0,'Massless rotation with positive tangent');
 for(const [i,phi] of Phi.entries()){
  const kp=mv(K,phi),mp=mv(M,phi),err=norm(kp.map((v,j)=>v-lambda[i]*mp[j]))/Math.max(1,norm(kp));
  atMost(err,1e-10);
  for(const [j,other] of Phi.entries())close(dot(other,mp),i===j?1:0);
 }
 close(sum(Phi.map(v=>dot(v,fLocal)**2)),localUpper);
 close(sum(Phi.map(v=>dot(v,fFull)**2)),fullUpper);
 const selected=periods.map((T,i)=>({T,i})).filter(v=>v.T<=q.TLD);
 eq(selected.length===3&&selected.some(({T})=>T<q.TAD)&&selected.some(({T})=>T>q.TAD&&T<q.TBD)&&selected.some(({T})=>T>q.TBD),'All branches and out-of-domain mode');
 let testedStations=0,maxTailRatio=0,seenRotation=false;
 // Physical spring elements with rank-one local stiffness; each is split
 // from K using an explicitly verified compliance-scaled coefficient,
 // K=Ke+Krest. B maps local spring displacement to actual reduced DOFs,
 // including the massless rotation. Krest is independently checked SPD.
 const springMaps=[
  [[1,0,0,0,.35],[0,1,0,0,-.15]],
  [[0,0,1,0,-.2],[0,0,0,1,.45]],
  [[1,0,0,0,0],[0,0,0,0,1]]
 ];
 for(const B of springMaps){
  const t=B[0].map((v,i)=>v-B[1][i]),comp=dot(t,solve(K,t)),k=.45/comp;
  eq(k>0&&finite(k),'Physical element spring');
  const Ke=[[k,-k],[-k,k]],Kelem=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>k*t[i]*t[j]));
  const Krest=K.map((row,i)=>row.map((v,j)=>v-Kelem[i][j]));chol(Krest);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)close(Kelem[i][j]+Krest[i][j],K[i][j]);
  for(let station=0;station<2;station++){
   // Station force is a physical signed local stiffness row and the same
   // exact B projection as the assembled element; no arbitrary operator.
   const sign=station===0?-1:1;
   const c=B[0].map((_,i)=>sign*sum(Ke[station].map((v,j)=>v*B[j][i])));
   const stationCompliance=dot(c,solve(K,c));atMost(stationCompliance,Ke[station][station]);
   const modeEnergy=sum(Phi.map((v,i)=>dot(c,v)**2/lambda[i]));atMost(modeEnergy,stationCompliance);
   if(c[4]!==0&&Phi.some(v=>Math.abs(dot(c,v))>1e-8))seenRotation=true;
   const bound=specialVerticalPhysicalForceBound({profile:q,g,localMassUpper:localUpper,fullMassUpper:fullUpper,localStiffnessDiagonal:Ke[station][station]});
   eq(bound.scope==='CONDITIONAL_IN_DOMAIN_TOTAL_AND_TAIL'&&bound.omittedStationForceBoundVerified===false,'No certification');
   for(const [force,upper] of [[fLocal,bound.localUpper],[fFull,bound.fullUpper]]){
    const values=selected.map(({i,T})=>g*spectrum(q.SDS,q.SD1,T)*dot(c,Phi[i])*dot(force,Phi[i])/lambda[i]);
    // Check the every-mode all-absolute and CQC bounds, then every possible
    // omitted subset of the three modes. This never subtracts projections
    // of an approximate or incompletely matched Ritz vector.
    atMost(sum(values.map(Math.abs)),upper);atMost(cqc(values,selected.map(v=>v.T)),upper);
    for(let mask=0;mask<(1<<selected.length);mask++){
     const ids=selected.map((_,i)=>i).filter(i=>mask&(1<<i)),v=ids.map(i=>values[i]),T=ids.map(i=>selected[i].T);
     const abs=sum(v.map(Math.abs)),cqcValue=cqc(v,T);
     atMost(cqcValue,abs);atMost(abs,upper);
     maxTailRatio=Math.max(maxTailRatio,upper?abs/upper:0);
    }
   }
   testedStations++;
  }
 }
 eq(seenRotation,'Massless rotation participates in physical station action');
 // The fourth finite mode has T=3.2 s. It is explicitly outside the
 // supported spectrum; the helper's scope cannot extend this bound to it.
 assert.throws(()=>spectrum(q.SDS,q.SD1,periods[0]),/outside domain/);
 // A zero mass or station diagonal gives exactly zero bound.
 for(const z of [{localMassUpper:0},{fullMassUpper:0,localMassUpper:0},{localStiffnessDiagonal:0}]){
  const args={profile:q,g,localMassUpper:1,fullMassUpper:5,localStiffnessDiagonal:100,...z},r=specialVerticalPhysicalForceBound(args);
  if(args.localMassUpper===0||args.localStiffnessDiagonal===0)close(r.localUpper,0);
  if(args.fullMassUpper===0||args.localStiffnessDiagonal===0)close(r.fullUpper,0);
 }
 // A single translational spring is the tight limiting case: with all
 // stiffness in this station and T=TB, its exact modal action equals
 // the bound. Test both the whole mass and a strict local mass share.
 const tightMass=3,tightLocal=1.2,tightT=q.TBD,tightLambda=(2*Math.PI/tightT)**2,tightKe=tightMass*tightLambda;
 const tight=specialVerticalPhysicalForceBound({profile:q,g,localMassUpper:tightLocal**2/tightMass,fullMassUpper:tightMass,localStiffnessDiagonal:tightKe});
 close(tight.localUpper,tightLocal*g*spectrum(q.SDS,q.SD1,tightT));
 close(tight.fullUpper,tightMass*g*spectrum(q.SDS,q.SD1,tightT));
 const valid={profile:q,g,localMassUpper:1,fullMassUpper:5,localStiffnessDiagonal:100};
 const invalid=[
  ['negative local mass',{localMassUpper:-1}],['NaN full mass',{fullMassUpper:NaN}],['infinite local mass',{localMassUpper:Infinity}],
  ['negative full mass',{fullMassUpper:-1}],['local mass exceeds full mass',{localMassUpper:6}],['negative station diagonal',{localStiffnessDiagonal:-1}],['infinite station diagonal',{localStiffnessDiagonal:Infinity}],
  ['NaN station diagonal',{localStiffnessDiagonal:NaN}],['bound overflow',{fullMassUpper:1e300,localStiffnessDiagonal:1e300}],['zero gravity',{g:0}],['negative gravity',{g:-1}],['NaN gravity',{g:NaN}],
  ['invalid damping',{profile:{...q,damping:.04}}],['reduced spectrum',{profile:{...q,RoverI:2}}],['invalid D',{profile:{...q,D:2}}],
  ['invalid TLD',{profile:{...q,TLD:6}}],['mismatch TA',{profile:{...q,TAD:q.TAD*2}}],['mismatch TB',{profile:{...q,TBD:q.TBD*.5}}],
  ['TBD beyond domain',{profile:{...q,TBD:4}}],['invalid SDS',{profile:{...q,SDS:0}}],['invalid SD1',{profile:{...q,SD1:0}}],
  ['disallowed ratio',{profile:profile(1,6.01)}],['missing profile',{profile:null}]
 ];
 for(const [name,change] of invalid)assert.throws(()=>specialVerticalPhysicalForceBound({...valid,...change}),undefined,name);
 return {cases,testedStations,modalCount:periods.length,inDomainModes:selected.length,excludedPeriods:periods.filter(T=>T>q.TLD),singularMass:true,localMassUpper:localUpper,fullMassUpper:fullUpper,maxTailRatio,comparisons,inequalities,maxError,invalid:invalid.map(v=>v[0])};
}
`);
console.log(JSON.stringify(test({},()=>{},assert),null,2));
