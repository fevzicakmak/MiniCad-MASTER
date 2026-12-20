import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const js=read('./special_vertical_modes.js');
const clusterMatches=new Function(js+'\nreturn specialVerticalClusterMatches;')();
const limits={residual:1e-6,relativeEigenvalueChange:1e-5,minMassMAC:.999,nearEigenvalueRelativeGap:.01},TLD=3;
let comparisons=0,maxError=0;
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const close=(a,b,tol=1e-8)=>{const e=Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&e<=tol,`${a} != ${b}; error ${e}`);comparisons++;maxError=Math.max(maxError,e)};
const mass=[2,3,5,7,11,13],fLocal=[1,-2,3,.5,4,-1],fFull=[3,1,-4,2,5,-2];
const basis=mass.map((m,i)=>mass.map((_,j)=>i===j?1/Math.sqrt(m):0));
const scale=(v,a)=>v.map(x=>a*x),mix=(a,b,c,s)=>a.map((x,i)=>c*x+s*b[i]);
function mode(id,v,lambda,residual=0){return {mode:id,v,vm:v.map((x,i)=>x*mass[i]),lambda,periodS:2*Math.PI/Math.sqrt(lambda),residual,gammaLocal:dot(v,fLocal),gammaFull:dot(v,fFull)}}
const g0=mode(1,basis[0],30),g1=mode(4,basis[3],250),l=[g0,mode(2,basis[1],100),mode(3,basis[2],100),g1];
const c=.6,s=.8,h=[g0,mode(2,mix(basis[1],basis[2],c,s),100),mode(3,mix(basis[1],basis[2],s,-c),100),g1];
const rotated=[g0,mode(2,scale(h[2].v,-1),100),mode(3,h[1].v,100),g1];
const upperMass=f=>f.reduce((s,x,i)=>s+x*x/mass[i],0);
const solve=(low,high)=>clusterMatches({low,high,limits,TLD,dot,localMassUpper:upperMass(fLocal),fullMassUpper:upperMass(fFull)});
const ids=v=>v.matches.map(x=>x.mode);
const has=v=>new Set(ids(v));
const acceptedCluster=(v,expected)=>{
 const cl=v.clusters.find(x=>x.status==='MATCHED'&&x.highModes.length===expected.length&&x.highModes.every(i=>expected.includes(i)));
 assert.ok(cl,`Expected cluster ${expected}: ${JSON.stringify(v.clusters)}`);
 assert.ok(cl.lowModes.length===expected.length&&cl.clusterId!=null,'Cluster identity');
 expected.forEach(i=>assert.ok(has(v).has(i),'Cluster must retain every direction'));
 for(const i of expected){const q=v.matches.find(x=>x.mode===i);assert.equal(q.clusterId,cl.clusterId);assert.equal(q.matchedLowMode,null)}
 return cl;
};
const excludedGroup=(v,expected)=>{
 const a=has(v);expected.forEach(i=>{assert.ok(!a.has(i),'A member of an incomplete / unverified cluster was retained');assert.ok(v.excluded.some(x=>x.mode===i&&x.reason),'Excluded mode has no reason')});
};
const cases=[];
const record=(name,v)=>cases.push({name,accepted:ids(v),clusters:v.clusters?.map(x=>({highModes:x.highModes,lowModes:x.lowModes,status:x.status,reason:x.reason,minMassMACLowerBound:x.minMassMACLowerBound}))??[],rejected:(v.excluded??[]).map(x=>({mode:x.mode,reason:x.reason}))});
const massProjection=(modes,f)=>mass.map((_,i)=>modes.reduce((sum,q)=>sum+q.v[i]*dot(q.v,f),0));
const summedMass=(modes,f)=>modes.reduce((sum,q)=>sum+dot(q.v,f)**2,0);
// Independent check of the observed cross-space singular values for 2×2 cross
// Gram C: eigenvalues of C^T C from its closed form trace/discriminant.
function principalCosine2(a,b){
 const C=a.map(x=>b.map(y=>dot(x.v,y.vm))),A=C[0][0]**2+C[1][0]**2,D=C[0][1]**2+C[1][1]**2,B=C[0][0]*C[0][1]+C[1][0]*C[1][1];
 return (A+D-Math.hypot(A-D,2*B))/2;
}
for(const [name,hi] of [['rotated repeated basis',h],['rotated, sign-flipped and permuted repeated basis',rotated]]){
 const v=solve(l,hi),cl=acceptedCluster(v,[2,3]);
 const expected=principalCosine2(l.slice(1,3),hi.slice(1,3));close(expected,1);close(cl.minMassMACLowerBound,expected,1e-8);close(cl.lambdaRelativeChange,0);close(cl.localMassRelativeChange,0);close(cl.fullMassRelativeChange,0);
 for(const f of [fLocal,fFull]){
  const a=massProjection(l.slice(1,3),f),b=massProjection(hi.slice(1,3),f);a.forEach((x,i)=>close(x,b[i]));close(summedMass(l.slice(1,3),f),summedMass(hi.slice(1,3),f));
  // Equal-frequency modal CQC correlation is one for every pair, so each
  // arbitrary basis must give the same signed resultant before abs().
  const station=[2,3,-5,7,11,-13],aForce=dot(station,a),bForce=dot(station,b);close(aForce,bForce);close(Math.abs(aForce),Math.abs(bForce));
 }
 assert.ok(has(v).has(1)&&has(v).has(4),'Singleton guard modes changed');record(name,v);
}
// A near, but distinct, spectrum remains ordered and must match by complete
// cluster, not individual labels. Eigenvalue drift is deliberately tiny.
const nearL=[g0,mode(2,basis[1],100),mode(3,basis[2],100.5),g1],nearH=[g0,mode(2,scale(basis[1],-1),100.0002),mode(3,basis[2],100.5003),g1];
const near=solve(nearL,nearH),nearCl=acceptedCluster(near,[2,3]);close(nearCl.minMassMACLowerBound,1);close(nearCl.lambdaRelativeChange,Math.max(0.0002/100.0002,0.0003/100.5003),1e-8);record('near distinct complete cluster',near);
// Adjacent-gap chaining (the first/last differ more than 1%) must preserve
// all three directions as one cluster. A non-unit mass metric is used.
const chainL=[g0,mode(2,basis[1],100),mode(3,basis[2],100.8),mode(4,basis[4],101.6),mode(5,basis[3],250)];
const chainH=[g0,mode(2,basis[1],100),mode(3,basis[2],100.8),mode(4,scale(basis[4],-1),101.6),mode(5,basis[3],250)];
const chain=solve(chainL,chainH),chainCl=acceptedCluster(chain,[2,3,4]);close(chainCl.minMassMACLowerBound,1);record('adjacent-gap chained cluster',chain);
const missing=solve([g0,mode(2,basis[1],100),g1],h);excludedGroup(missing,[2,3]);record('mismatched dimensions / one missing direction',missing);
const leakage=.1,cos=Math.sqrt(1-leakage**2),lostH=[g0,mode(2,basis[1],100),mode(3,mix(basis[2],basis[4],cos,leakage),100),g1];
const lostCos=principalCosine2(l.slice(1,3),lostH.slice(1,3));close(lostCos,.99);assert.ok(lostCos<limits.minMassMAC);const lost=solve(l,lostH);excludedGroup(lost,[2,3]);record('lost eigenspace direction',lost);
// A nonidentical but close observed subspace should be accepted as a
// diagnostic when the squared principal cosine is above the threshold and
// the excitation discrepancy is bounded by the physical mass norm.
const epsilon=.02,aligned=Math.sqrt(1-epsilon**2);
const closeH=[g0,mode(2,basis[1],100),mode(3,mix(basis[2],basis[4],aligned,epsilon),100),g1];
const closeCos=principalCosine2(l.slice(1,3),closeH.slice(1,3));close(closeCos,1-epsilon**2);assert.ok(closeCos>limits.minMassMAC);
const closeMatch=solve(l,closeH),closeCl=acceptedCluster(closeMatch,[2,3]);close(closeCl.minMassMACLowerBound,closeCos);record('nonidentical observed subspace inside MAC gate',closeMatch);
const badLambda=solve(nearL,[g0,mode(2,basis[1],100),mode(3,basis[2],100.6),g1]);excludedGroup(badLambda,[2,3]);record('incompatible ordered eigenvalues',badLambda);
const badResidualHigh=solve(l,[g0,h[1],{...h[2],residual:1e-4},g1]);excludedGroup(badResidualHigh,[2,3]);record('unconverged high member',badResidualHigh);
const badResidualLow=solve([g0,l[1],{...l[2],residual:1e-4},g1],h);excludedGroup(badResidualLow,[2,3]);record('unconverged low member',badResidualLow);
const domainL=[mode(1,basis[1],4),mode(2,basis[2],4),mode(3,basis[3],250)],domainH=[mode(1,h[1].v,4),mode(2,h[2].v,4),mode(3,basis[3],250)];
const domain=solve(domainL,domainH);excludedGroup(domain,[1,2]);assert.ok(domainH[0].periodS>TLD);record('entire cluster beyond spectrum domain',domain);
const edgeH=solve(l,h.slice(0,3));excludedGroup(edgeH,[2,3]);record('unisolated high search boundary',edgeH);
const edgeL=solve(l.slice(0,3),h);excludedGroup(edgeL,[2,3]);record('unisolated low search boundary',edgeL);
// If a second observed group carries duplicate/reused low-mode identity,
// the matcher must either reject the input or decline that ambiguous match.
// Valid sorted unique eigenpairs cannot have two distinct groups within the
// 1e-5 eigenvalue gate (the group separation is 1e-2), so this probes the
// fail-closed behavior on deliberately malformed checked-mode identities.
let ambiguityRejected=false;
try{
 const candidate=solve([g0,l[1],l[2],{...g1,mode:2}],h),idsLow=[];
 for(const m of candidate.matches){if(m.matchedLowMode!=null)idsLow.push(m.matchedLowMode)}
 for(const c of candidate.clusters)if(c.status==='MATCHED')idsLow.push(...c.lowModes);
 ambiguityRejected=new Set(idsLow).size===idsLow.length;
 record('duplicate/reused low identity',candidate);
}catch(err){ambiguityRejected=true;cases.push({name:'duplicate/reused low identity',rejected:true,reason:String(err.message??err)})}
assert.ok(ambiguityRejected,'A low identity was consumed twice');
// Corrupt local/full participation metadata must not silently give a matched
// group with incompatible observed projector mass, even though vector MAC=1.
const badProjection=solve(l,[g0,{...h[1],gammaLocal:h[1].gammaLocal+20},h[2],g1]);excludedGroup(badProjection,[2,3]);record('incompatible participation projector mass',badProjection);

// Exercise the complete engine through the exact worker. An independent
// repeated-eigenvalue fixture compares physical station CQC between the two
// arbitrary bases, rather than testing only the helper's metadata.
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const run=new Function('self','postMessage','assert',worker+'\n'+js+String.raw`
{
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),g=9.80665;
 const profile={SDS:1,SD1:.4,TAD:.4/15,TBD:.4/3,TLD:3,RoverI:1,D:1,damping:.05};
 const locks={realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,designAllowed:false,combinationTransferAllowed:false,localAdequacyConfirmed:false};
 const n=3,N=18,mass=[2,3,5],localMass=[1.1,2.2,3.3],lambda=[100,100,250],T=Array.from({length:N},()=>[]),axes=Array.from({length:N},(_,i)=>i%6<3?i%6:-1);
 const fullMassDiagonal=Array.from({length:N},(_,i)=>axes[i]<0?0:mass[Math.floor(i/6)]),fullLocal=Array.from({length:N},(_,i)=>axes[i]<0?0:localMass[Math.floor(i/6)]);T[2]=[[0,1]];T[8]=[[1,1]];T[14]=[[2,1]];
 const d={...locks,reducedDofs:n,fullDofs:N,T,translationAxes:axes,fullMassDiagonal,M:mass.map((m,i)=>[i+1,i+1,m]),K:mass.map((m,i)=>[i+1,i+1,m*lambda[i]])},local={mass:fullLocal};
 const base=mass.map((m,i)=>mass.map((_,j)=>i===j?1/Math.sqrt(m):0)),vec=(a,b,c,s)=>a.map((x,i)=>c*x+s*b[i]);
 const rotated=[vec(base[0],base[1],.6,.8),vec(base[0],base[1],.8,-.6),base[2]];
 const expectedMass=localMass.reduce((s,x,i)=>s+x*x/mass[i],0),massBound=()=>({estimateT:expectedMass,residual:0,designAllowed:false});
 const solveRitz=(flip)=>(dd,ll,count)=>{const vectors=flip&&count>4?rotated:base;const modes=vectors.map((v,i)=>({mode:i+1,lambda:lambda[i],periodS:2*Math.PI/Math.sqrt(lambda[i]),gamma:dot(v,localMass),effectiveMassT:dot(v,localMass)**2,residual:0,converged:true}));return {...locks,vectors,modes,capturedMassT:expectedMass,requested:count}};
 const order=['N','Vy','Vz','T','My','Mz'],units=['kN','kN','kN','kNm','kNm','kNm'],frameAxes=[[1,0,0],[0,1,0],[0,0,1]],p={id:'beam',element:'beam',kind:'frame',from:[0,0,0],to:[20,0,0],axes:frameAxes,dofs:Array.from({length:12},(_,i)=>i+1)};
 const coefficients=[[[2,-3],[-2,5],[7,2],[3,6],[-3,-4],[1,-5]],[[-3,4],[3,-5],[-6,-2],[-3,-6],[4,5],[-1,5]]],operator=f=>({order,units,axes:frameAxes,stations:[{at:'I',xyzM:f.from},{at:'J',xyzM:f.to}],evaluate:u=>({values:coefficients.map(A=>A.map(v=>v[0]*u[2]+v[1]*u[8]))})});
 const input={d,local,profile,g,parts:[p],operator,massBound,maxCount:8};
 const a=specialVerticalModeDiagnostic({...input,solveRitz:solveRitz(false)}),b=specialVerticalModeDiagnostic({...input,solveRitz:solveRitz(true)});
 let tests=0,maxError=0;const near=(x,y)=>{const er=Math.abs(x-y)/Math.max(1,Math.abs(x),Math.abs(y));assert.ok(Number.isFinite(x)&&Number.isFinite(y)&&er<=1e-8,x+' != '+y);tests++;maxError=Math.max(maxError,er)};
 for(const r of [a,b]){assert.equal(r.status,'MATCHED_RITZ_PARTIAL_SPECTRUM',JSON.stringify(r.excluded));assert.equal(r.modes.length,3);assert.equal(r.designAllowed,false);assert.equal(r.combinationTransferAllowed,false);assert.equal(r.verticalSpecialModalVerified,false);assert.equal(r.localAdequacyConfirmed,false);near(r.capturedMassT,expectedMass)}
 const decay=.8*(profile.SD1/(3*profile.SDS))/(2*Math.PI/Math.sqrt(lambda[0])); // T>TBD
 for(let i=0;i<2;i++)for(let j=0;j<6;j++){
  const u=a.records[0].stations[i].components[j],v=b.records[0].stations[i].components[j],c=coefficients[i][j];
  // Exact equal-frequency group: perfectly correlated responses add as
  // signed contributions. The third guard has zero displacement at I/J.
  const localExpected=Math.abs((c[0]*localMass[0]/mass[0]+c[1]*localMass[1]/mass[1])*decay*g/lambda[0]);
  const fullExpected=Math.abs((c[0]+c[1])*decay*g/lambda[0]);
  near(u.localCqc,localExpected);near(v.localCqc,localExpected);near(u.fullCqc,fullExpected);near(v.fullCqc,fullExpected);near(u.localCqc,v.localCqc);near(u.fullCqc,v.fullCqc);
 }
 return {tests,maxError,capturedMassT:b.capturedMassT,modeCount:b.modes.length};
}`);
const integrated=run({},()=>{},assert);comparisons+=integrated.tests;maxError=Math.max(maxError,integrated.maxError);
console.log(JSON.stringify({cases,integrated,comparisons,maxError},null,2));
