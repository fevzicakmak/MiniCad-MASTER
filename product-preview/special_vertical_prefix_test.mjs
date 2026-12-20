import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const modules=['../v69j-vertical-shell-gravity/live_gravity.js','../v69j-vertical-shell-gravity/active_gravity.js','eccentric_candidates.js','story_irregularity.js','modal_sufficiency.js','story_cases.js','drift_limit.js','a1_amplification.js','b3_geometry.js','second_order.js','vertical_requirement.js','special_vertical_modes.js','special_vertical_prefix.js','dynamic_form.js','static_form.js'];
const body=String.raw`{
 const finite=Number.isFinite,lockNames=['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','verticalSpecialModalVerified','completeModeSetVerified','omittedStationForceBoundVerified','normVerified','adequacyConfirmed','localAdequacyConfirmed','combinedContactVerified','simultaneousVector'];
 const locked=v=>lockNames.forEach(k=>assert.equal(v[k],false,k));
 let count=0,maxError=0;
 const near=(a,b,t=1e-7)=>{const e=Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));assert.ok(finite(e)&&e<=t,a+' != '+b+' ('+e+')');count++;maxError=Math.max(maxError,e)};
 const profile=vertical69j.parameters(1,.4),g=9.80665,req={modelHash:'fixture-model',inputHash:'fixture-input',optionHash:'fixture-options'},contactHash='fixture-gq',geometryHash='fixture-geometry';
 const rho=(a,b)=>{const r=Math.min(a,b)/Math.max(a,b),z=.05;return 8*z*z*(1+r)*r**1.5/((1-r*r)**2+4*z*z*r*(1+r)**2)};
 const Sa=T=>{const TA=.4/15,TB=.4/3;assert.ok(T>0&&T<=3);return T<=TA?.32+.48*T/TA:T<=TB?.8:.8*TB/T};
 const cqc=(v,T)=>Math.sqrt(Math.max(0,v.reduce((s,x,i)=>s+v.reduce((q,y,j)=>q+x*y*rho(T[i],T[j]),0),0)));
 const n=45,N=6*n,lambda=Array.from({length:n},(_,i)=>i<2?i+1:10+7*(i-2)),mass=Array.from({length:n},(_,i)=>2+.3*i),axes=[[1,0,0],[0,1,0],[0,0,1]];
 const T=Array.from({length:N},(_,i)=>i%6===2?[[Math.floor(i/6),1]]:[]),translationAxes=Array.from({length:N},(_,i)=>i%6<3?i%6:-1),fullMassDiagonal=translationAxes.map((a,i)=>a<0?0:mass[Math.floor(i/6)]);
 const d={realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,name:'45 diagonal modes',signature:'fixture',reducedDofs:n,fullDofs:N,T,translationAxes,fullMassDiagonal,K:lambda.map((v,i)=>[i+1,i+1,v*mass[i]]),M:mass.map((v,i)=>[i+1,i+1,v])};
 const order=['N','Vy','Vz','T','My','Mz'],units=['kN','kN','kN','kNm','kNm','kNm'];
 const A=[[[2,-3],[-2,5],[7,2],[3,6],[-3,-4],[1,-5]],[[-3,4],[3,-5],[-6,-2],[-3,-6],[4,5],[-1,5]]];
 const endpoints=[[0,4],[3,39],[38,43]],parts=endpoints.map(([a,b],i)=>({id:'f'+i,parent:'seed'+i,element:'seed'+i,kind:'frame',from:[a,0,0],to:[b,0,0],axes,dofs:[...Array.from({length:6},(_,j)=>6*a+j+1),...Array.from({length:6},(_,j)=>6*b+j+1)]}));
 const operator=f=>({order,units,axes,stations:[{at:'I',xyzM:f.from},{at:'J',xyzM:f.to}],evaluate:u=>({values:A.map(row=>row.map(a=>a[0]*u[2]+a[1]*u[8]))})});
 let calls=0,search;
 const input={d,solveGlobal:(model,k)=>{assert.equal(model,d);assert.equal(k,40);calls++;return search=sparse68tnSolve(model,k)},profile,g,parts,operator,req,contactHash,geometryHash};
 const out=specialVerticalGlobalPrefixDiagnostic(input);
 assert.equal(out.status,'PARTIAL_GLOBAL_Z_PREFIX_DIAGNOSTIC',out.reason);locked(out);assert.equal(calls,1);assert.equal(out.requested,40);assert.equal(out.inSpectrumCount,38);assert.equal(out.excludedLongPeriodCount,2);
 assert.deepEqual(out.excludedModes.map(v=>v.mode),[1,2]);assert.equal(out.records.length,parts.length);
 const expected=mass.slice(2,40).reduce((s,v)=>s+v,0),total=mass.reduce((s,v)=>s+v,0);
 near(out.totalPhysicalZMassT,total);near(out.capturedFullMassT,expected);near(out.observedFullPhysicalMassRatio,expected/total);near(out.excludedLongPeriodMassT,mass[0]+mass[1]);near(out.allReturnedCapturedMassT,expected+mass[0]+mass[1]);
 assert.ok(out.observedFullPhysicalMassRatio<1);assert.ok(out.completeModeSetVerified===false);
 const periods=lambda.slice(2,40).map(v=>2*Math.PI/Math.sqrt(v));
 for(const [j,m] of out.modes.entries()){
  near(m.lambda,lambda[j+2]);near(m.periodS,periods[j]);near(m.SaG,Sa(periods[j]));near(m.effectiveMassT,mass[j+2]);near(Math.abs(m.gammaFull),Math.sqrt(mass[j+2]));
 }
 for(const [i,part] of out.records.entries())for(const [j,st] of part.stations.entries())for(const [k,c] of st.components.entries()){
  assert.equal(c.key,order[k]);assert.equal(c.unit,units[k]);assert.equal(c.fullVectors.length,38);
  const v=periods.map((T,z)=>endpoints[i].reduce((s,node,a)=>s+(node===z+2?A[j][k][a]*Sa(T)*g/lambda[node]:0),0));
  v.forEach((x,h)=>near(c.fullVectors[h],x,1e-6));near(c.fullCqc,cqc(v,periods),1e-6);
 }
 const diagonalComparisons=count;
 const original=JSON.stringify(search),negatives=[];
 const stable={...input,solveGlobal:()=>search};
 const fail=(label,changes)=>{const b=specialVerticalGlobalPrefixDiagnostic({...stable,...changes});assert.equal(b.status,'BLOCKED',label+': '+JSON.stringify(b));assert.equal(b.records.length,0);locked(b);negatives.push({label,reason:b.reason})};
 const changed=(label,fn)=>{const corrupt=structuredClone(search);fn(corrupt);fail(label,{solveGlobal:()=>corrupt})};
 fail('unlocked model',{d:{...d,rcDesignAllowed:true}});
 fail('unlocked request',{req:{...req,designAllowed:true}});
 fail('missing contact identity',{contactHash:''});
 fail('wrong vertical period profile',{profile:{...profile,TBD:profile.TBD+.1}});
 fail('wrong damping',{profile:{...profile,damping:.1}});
 fail('duplicate physical part',{parts:[parts[0],parts[0]]});
 fail('wrong DOF',{parts:[{...parts[0],dofs:Array(12).fill(1)}]});
 fail('bad operator axis',{operator:f=>({...operator(f),axes:[[1,0,0],[0,1,0],[1,0,1]]})});
 fail('bad operator values',{operator:f=>({...operator(f),evaluate:()=>({values:[[NaN],[1]]})})});
 fail('changed mass ledger',{d:{...d,fullMassDiagonal:fullMassDiagonal.map((v,i)=>i===2?v+1:v)}});
 fail('solver failed',{solveGlobal:()=>{throw Error('search unavailable')}});
 changed('stale signature',v=>v.signature='different');
 changed('short mode list',v=>v.modes.pop());
 changed('wrong requested count',v=>v.requested=39);
 changed('wrong physical mass',v=>v.totalDirectionalMassT[2]+=2);
 changed('wrong Z cumulative',v=>v.cumulativeRatio[2]=.01);
 changed('wrong reduced vector',v=>v.modes[3].reducedVector[3]+=1);
 changed('wrong full vector',v=>v.modes[3].fullVector[2]+=1);
 changed('wrong Z participation',v=>v.modes[3].participation[2]+=1);
 changed('wrong effective mass',v=>v.modes[3].effectiveMassT[2]+=1);
 changed('wrong eigenvalue',v=>v.modes[3].lambda*=2);
 changed('wrong period',v=>v.modes[3].periodS*=2);
 changed('non-converged result',v=>v.modes[3].residual=.01);
 changed('duplicated root/vector',v=>{v.modes[3]={...v.modes[2],mode:4}});
 changed('promoted search',v=>v.combinationTransferAllowed=true);
 assert.equal(JSON.stringify(search),original);

 // Solve an actual generated long-frame model, including normal input,
 // G+Q frozen contact, and declared snow. The expected section forces are
 // extracted from Kglobal and independent coordinate transforms + CQC.
 const project=reference68a.project('R1');project.x=[-50,0,2000,2050];
 const seed=project.floors[0].e.find(v=>v.type==='Kiriş');M=validateProject(project);fi=0;
 const api=miniCadDynamicProduct,s=miniCadStaticProduct.schema(),ref=reference68a.inputs();
 const f={modelHash:s.modelHash,source:'Synthetic global prefix integration',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
 const beam=f.elements.find(e=>e.key.includes(seed.id));assert.ok(beam);beam.g=1;
 const inp=miniCadStaticProduct.input(f),owners=amBuild().elements;
 const snow=owners.filter(v=>v.type==='Döşeme').map(v=>({element:v.key,pressureKNm2:.6}));
 const effects={confirm:true,separateFromGravity:true,dts:'1',localExclusion:false,verticalSource:'Synthetic DTS 1',snowSource:'Synthetic uniform roof pressure',earthSource:'No walls in fixture',snow,earth:[]};
 const options={modeCount:8,eccentric:false,adaptive:false,SDS:1,SD1:.4,source:'Synthetic spectrum—not site data',confirm:true,effects};
 const a=staticGravityAssembly69j.assemble(inp);let p=verticalIntegration69j.prepare(a.r,a.raw,a.source);
 const base=liveGravity69j.prepareBatch(a.r,a.source,p).solve(1,1),r={...a.r,solutions:[{name:'G+Q',contacts:base.contacts}]};
 p=api.snowMassModel(r,p,owners,effects,r.mass.gravity);
 const model=modal69e.prepare(r,p.m),request=api.request(inp,options),partList=p.els.filter(v=>v.kind==='frame'&&v.element===beam.key);
 assert.ok(partList.length>1);const contact=api.combinationContactPattern(base,p.m.n).hash,geometry=hash65a(center65a.canonical(partList.map(v=>({id:v.id,element:v.element,dofs:v.dofs,axes:v.axes}))));
 let realCalls=0,realModes;const independent=specialVerticalGlobalPrefixDiagnostic({d:model,req:request,contactHash:contact,geometryHash:geometry,parts:partList,operator:api.modalElementOperator,profile,g:r.mass.gravity,solveGlobal:(checked,k)=>{assert.equal(checked,model);assert.equal(k,40);realCalls++;return realModes=sparse68tnSolve(checked,k)}});
 assert.equal(independent.status,'PARTIAL_GLOBAL_Z_PREFIX_DIAGNOSTIC',independent.reason);locked(independent);assert.equal(realCalls,1);assert.equal(independent.requested,40);assert.equal(independent.records.length,partList.length);assert.ok(api.matches(independent,request));
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mv=(A,x)=>A.map(row=>dot(row,x)),fullMass=model.fullMassDiagonal.map((v,i)=>model.translationAxes[i]===2?v:0);
 const whole=fullMass.reduce((s,v)=>s+v,0),modes=realModes.modes.filter(m=>m.periodS<=3).map(m=>({m,gamma:dot(m.fullVector,fullMass)})),period=modes.map(v=>v.m.periodS);
 const measured=modes.reduce((s,v)=>s+v.gamma**2,0);near(independent.totalPhysicalZMassT,whole);near(independent.capturedFullMassT,measured,1e-6);near(independent.observedFullPhysicalMassRatio,measured/whole,1e-6);
 assert.ok(independent.observedFullPhysicalMassRatio>.95);
 let maxMy=0,stationComponents=0;
 for(const [i,part] of independent.records.entries()){
  const b=partList[i];assert.equal(part.id,b.id);
  const force=modes.map(({m,gamma})=>{
   const global=mv(b.Kglobal,b.dofs.map(id=>m.fullVector[id-1])),local=Array.from({length:4},(_,k)=>mv(b.axes,global.slice(3*k,3*k+3))).flat().map((v,j)=>j<6?-v:v),factor=gamma*Sa(m.periodS)*r.mass.gravity/m.lambda;
   return local.map(v=>v*factor);
  });
  for(const [j,st] of part.stations.entries())for(const [k,c] of st.components.entries()){
   const expected=force.map(v=>v[6*j+k]);expected.forEach((v,z)=>near(c.fullVectors[z],v,1e-6));near(c.fullCqc,cqc(expected,period),1e-6);
   if(c.key==='My')maxMy=Math.max(maxMy,c.fullCqc);
   stationComponents++;
  }
 }
 assert.ok(maxMy>1);
 return {diagonalComparisons,analyticInSpectrumCount:out.inSpectrumCount,analyticExcludedCount:out.excludedLongPeriodCount,analyticMassRatio:out.observedFullPhysicalMassRatio,negativeCount:negatives.length,negatives,real:{reducedDofs:model.reducedDofs,parts:partList.length,stationComponents,modeCount:independent.inSpectrumCount,excludedCount:independent.excludedLongPeriodCount,massRatio:independent.observedFullPhysicalMassRatio,maxMyKNm:maxMy,comparisons:count-diagonalComparisons},count,maxError};
}`;
const run=new Function('self','postMessage','assert',worker+'\n'+modules.map(read).join('\n')+'\n'+body);
console.log(JSON.stringify(run({},()=>{},assert),null,2));
