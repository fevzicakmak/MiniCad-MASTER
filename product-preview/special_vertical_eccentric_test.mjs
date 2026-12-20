import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const js=read('./special_vertical_modes.js');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const run=new Function('self','postMessage','assert',worker+'\n'+js+String.raw`
{
 const req={modelHash:'model-X',inputHash:'input-Y',optionHash:'options-Z'},locks={realDesignAllowed:false,dynamicDesignAllowed:false,rcDesignAllowed:false,combinationTransferAllowed:false,fullShiftAuthorized:false,adequacyConfirmed:false,designAllowed:false,normVerified:false},safe={...locks,verticalSpecialModalVerified:false,localAdequacyConfirmed:false,completeModeSetVerified:false,combinedContactVerified:false,simultaneousVector:false,verticalScaleApplied:false,verticalReductionApplied:false,gapRecoveryIncluded:false,approximateVerticalApplied:false};
 const contactHash='contact-X',geometryHash='geometry-Y',gravity=9.80665,p={SDS:1,SD1:.4,TA:.08,TB:.4,TL:6,damping:.05,I:1,X:{R:4,D:2},Y:{R:5,D:2}},massT=120,modeCount=2;
 const matches=(a,b)=>!!a&&!!b&&Object.keys(req).every(k=>a[k]===b[k]);
 const order=['N','Vy','Vz','T','My','Mz'],units=['kN','kN','kN','kNm','kNm','kNm'];
 const ids=[['EX0','X'],['EX+','X'],['EX-','X'],['EY0','Y'],['EY+','Y'],['EY-','Y']];
 const hcases=['X','Y'].flatMap(main=>[-1,1].flatMap(x=>[-1,1].map(y=>({id:main+(x>0?'+':'-')+(y>0?'+':'-'),cx:x*(main==='X'?1:.3),cy:y*(main==='Y'?1:.3)}))));
 function componentCandidates(staticValue,EX,EY){const values=hcases.map(v=>staticValue+v.cx*EX+v.cy*EY),min=Math.min(...values),max=Math.max(...values);return {staticValue,EX,EY,values,min,max,minCase:hcases[values.indexOf(min)].id,maxCase:hcases[values.indexOf(max)].id}}
 // Numerical references independent of production CQC and scale helper.
 function rho(a,b){const r=Math.min(a,b)/Math.max(a,b);return 8*.05**2*r*Math.sqrt(r)/((1+r)*((1-r)**2+4*.05**2*r))}
 const ref=(v,period)=>Math.sqrt(v[0]**2+v[1]**2+2*rho(period[0],period[1])*v[0]*v[1]);
 const C=period=>period.map(a=>period.map(b=>rho(a,b)));
 // All fixture periods are on the elastic plateau: Sae=SDS. The response
 // reduction is the linear R_a ramp independently evaluated below TB.
 function spec(T,axis){assert.ok(T>=p.TA&&T<=p.TB);const Ra=p[axis].D+(p[axis].R/p.I-p[axis].D)*T/p.TB;return {T,Sae:p.SDS,Ra,SaR:p.SDS/Ra}}
 function scale(axis,modalKN,rigid){
  const Tp=.29,TpA=.4,limitS=1.4*TpA,periodS=Math.min(Tp,limitS),s=spec(periodS,axis),minKN=.04*massT*gravity*p.I*p.SDS,spectralKN=massT*gravity*s.SaR,equivalentKN=Math.max(minKN,spectralKN);
  return {...locks,status:rigid?'CONDITIONAL_GEOMETRIC_BASE_SCALE':'CONDITIONAL_PHYSICAL_BASE_SCALE',scaleApplied:false,axis,massT,modalKN,Tp,TpA,limitS,periodS,periodClipped:false,spec:s,minKN,spectralKN,equivalentKN,irregularity:'UNKNOWN',candidates:[.8,.9].map(gammaE=>{const beta=Math.max(1,gammaE*equivalentKN/modalKN);return {gammaE,beta,scaledModalKN:beta*modalKN}})};
 }
 function envelope(value,EX,EY,EZ,sign){
  const values=hcases.flatMap(h=>[-1,1].map(z=>({id:h.id+'/Z'+(z>0?'+':'-'),value:value+h.cx*EX+h.cy*EY+sign*z*EZ}))),min=Math.min(...values.map(v=>v.value)),max=Math.max(...values.map(v=>v.value));return {min,max,minCase:values.find(v=>v.value===min).id,maxCase:values.find(v=>v.value===max).id};
 }
 const cases=[{id:'GQ_S',weights:{G:1,Q:1,S:.2,H:0},verticalSign:.3,status:'STATIC_EFFECTS_CONTACT_MATCHED',contactHash},{id:'G09_H',weights:{G:.9,Q:0,S:0,H:1},verticalSign:-.3,status:'STATIC_EFFECTS_CONTACT_MATCHED',contactHash}];
 function fixture(){
  const parts=['beamA','columnB'].map((element,k)=>({id:element+'.0',parent:element,element,cls:k?'column':'beam',kind:'frame',order:order.slice(),units:units.slice(),dofs:Array.from({length:12},(_,i)=>k*12+i+1),axes:[[1,0,0],[0,1,0],[0,0,1]],stations:[{at:'I',xyzM:[k,0,0]},{at:'J',xyzM:[k,0,20]}]}));
  const physicalBase={...locks,...req,status:'DECLARED_NO_BASEMENT_PHYSICAL_CUT',massT,upperPartIds:parts.map(v=>v.id),directions:['X','Y'].map((axis,i)=>({axis,modalKN:20+5*i,scale:scale(axis,20+5*i,false)}))};
  const branches=[.8,.9].map((gammaE,i)=>({id:'gamma-'+gammaE,gammaE,betaX:physicalBase.directions[0].scale.candidates[i].beta,betaY:physicalBase.directions[1].scale.candidates[i].beta}));
  const actions={...locks,...req,status:'SIGNED_MODAL_ELEMENT_ACTION_DIAGNOSTIC',contactHash,scaleApplied:false,directionCombinationApplied:false,parts};
  const scaled={...locks,...req,status:'CONDITIONAL_SCALED_PARTIAL_COMPONENT_CANDIDATES',contactHash,geometryHash,scaleApplied:true,branches,records:parts.map((f,k)=>({id:f.id,element:f.element,cls:f.cls,stations:f.stations.map((s,i)=>({at:s.at,components:order.map((key,j)=>({key,unit:units[j],baselines:[{caseId:'GQ',staticValue:-j,branches:branches.map(br=>({branchId:br.id,EX:.8*(k+1)*(i+1)*(j+1)*br.betaX,EY:.5*(k+1)*(i+1)*(j+1)*br.betaY}))}]}))}))}))};
  const systems=parts.map((f,k)=>({seed:f.element,status:'MATCHED_SYSTEM_SCALED_PARTIAL_COMPONENT_CANDIDATES',matchedCaseCount:2,candidateCount:12*2*branches.length*16,records:[{...f,stations:f.stations.map((s,i)=>({...s,components:order.map((key,j)=>{
   const EZ=2.75*(k+1)*(i+1)*(j+1);
   return {key,unit:units[j],EZ,baselines:cases.map((v,l)=>{const staticValue=(l?8:-3)*(k+1)*(i+1)*(j+1);return {caseId:v.id,staticValue,EZ,verticalSign:v.verticalSign,branches:branches.map((b,k2)=>{
    const {EX,EY}=scaled.records[k].stations[i].components[j].baselines[0].branches[k2];return {branchId:b.id,EX,EY,EZ,...envelope(staticValue,EX,EY,EZ,v.verticalSign)};
   })}})};
  })}))}]}));
  const specialScaled={...safe,...req,status:'CONDITIONAL_SPECIAL_VERTICAL_SCALED_COMPONENT_CANDIDATES',contactHash,geometryHash,scaleApplied:true,reductionApplied:true,matchedCaseCount:2,branches:branches.map(v=>({...v})),systems,cases:cases.map(v=>({...v,weights:{...v.weights}}))};
  const caseDirections=ids.map(([id,axis],k)=>{
   const period=[.3+.006*k,.2+.004*k];
   const modes=period.map((periodS,i)=>{
    const s=spec(periodS,axis),participation=i?-1.2:1.5,gammaPart=(i?-.6:2)*(1+k*.17),acc=participation*s.SaR*gravity,coef=acc/(2*Math.PI/periodS)**2,inertiaKN=gammaPart*acc;
    return {mode:i+1,periodS,Ra:s.Ra,SaR:s.SaR,participation,gammaPart,coef,inertiaKN,restoringKN:inertiaKN,error:0,eigenError:1e-9};
   });
   const s=scale(axis,ref(modes.map(v=>v.inertiaKN),period),true);
   const specialParts=parts.map((f,q)=>({...f,axes:f.axes.map(v=>v.slice()),dofs:f.dofs.slice(),order:f.order.slice(),units:f.units.slice(),stations:f.stations.map((st,i)=>{
    const vectors=Array.from({length:2},(_,m)=>order.map((_,j)=>(q+1)*(i+1)*(j+1)*(k+1)*(m?-.45:1.2)*((k===1||k===5)?3:1)));
    return {...st,xyzM:st.xyzM.slice(),vectors,cqc:order.map((_,j)=>ref(vectors.map(v=>v[j]),period))};
   })}));
   return {...locks,...req,id,axis,geometryHash,contactHash,specialPartsStatus:'SIGNED_SPECIAL_FRAME_HORIZONTAL_CASE',specialParts,scale:s,modes,correlation:C(period),restoringCqcKN:s.modalKN};
  });
  const fullEccentric={...locks,...req,status:'CONDITIONAL_FULL_LEVEL_ECCENTRIC_DIAGNOSTIC',modeCount,parameters:structuredClone(p),gravity,caseDirections};
  return {specialScaled,fullEccentric,physicalBase,scaled,actions,req:{...req},locks:{...locks},matches,componentCandidates};
 }
 let checks=0,maxError=0;
 function near(a,b,t=1e-8){const e=Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&e<=t,a+' != '+b+' error '+e);checks++;maxError=Math.max(maxError,e)}
 const input=fixture(),before=JSON.stringify(input),out=specialVerticalEccentricCandidates(input);
 assert.equal(JSON.stringify(input),before,'Input mutation');
 assert.equal(out.status,'CONDITIONAL_SPECIAL_VERTICAL_ECCENTRIC_COMPONENT_ENVELOPE',JSON.stringify(out));
 assert.equal(out.matchedCaseCount,2);assert.equal(out.matchedSystemCount,2);
 assert.equal(out.candidateCount,2*12*2*2*256);
 assert.equal(out.recordedEnvelopeCandidateCount,2*12*2*2*16);
 assert.equal(out.evaluatedDirectionPairs,2*12*2*2);
 for(const k of [...Object.keys(safe),'shiftedVerticalApplied','verticalShiftApplied','normativeCombinationVerified','designScaleVerified'])assert.equal(out[k],false,k);
 for(const [k,sys] of out.systems.entries()){
  assert.equal(sys.status,'MATCHED_SYSTEM_ECCENTRIC_PARTIAL_COMPONENT_ENVELOPE');assert.equal(sys.records.length,1);
  for(const [i,s] of sys.records[0].stations.entries())for(const [j,c] of s.components.entries())for(const [b,base] of c.baselines.entries())for(const [l,branch] of base.branches.entries()){
   const original=input.specialScaled.systems[k].records[0].stations[i].components[j].baselines[b],flex=original.branches[l],gamma=input.scaled.branches[l].gammaE;
   near(c.EZ,original.EZ);near(base.EZ,original.EZ);near(branch.EZ,original.EZ);near(base.staticValue,original.staticValue);
   const directions={X:[{id:'FLEX_X',value:flex.EX}],Y:[{id:'FLEX_Y',value:flex.EY}]};
   for(const caseData of input.fullEccentric.caseDirections){
    const component=caseData.specialParts[k].stations[i].vectors.map(v=>v[j]),period=caseData.modes.map(v=>v.periodS),amp=ref(component,period);
    const beta=Math.max(1,gamma*caseData.scale.equivalentKN/ref(caseData.modes.map(v=>v.inertiaKN),period));
    directions[caseData.axis].push({id:caseData.id,value:amp*beta});
   }
   // Independently enumerate every direction pair, 8 horizontal signs and
   // 2 vertical signs: all 256 scalar candidates, never vector combination.
   const values=directions.X.flatMap(x=>directions.Y.flatMap(y=>hcases.flatMap(h=>[-1,1].map(z=>base.staticValue+h.cx*x.value+h.cy*y.value+base.verticalSign*z*original.EZ))));
   assert.equal(values.length,256);
   near(branch.min,Math.min(...values));near(branch.max,Math.max(...values));
   near(branch.EX,Math.max(...directions.X.map(v=>v.value)));near(branch.EY,Math.max(...directions.Y.map(v=>v.value)));
   near(branch.EX,directions.X.find(v=>v.id===branch.EXCase).value);near(branch.EY,directions.Y.find(v=>v.id===branch.EYCase).value);
   const critical=envelope(base.staticValue,branch.EX,branch.EY,branch.EZ,base.verticalSign);assert.equal(branch.minCase,critical.minCase);assert.equal(branch.maxCase,critical.maxCase);
  }
 }
 const tamper=[];
 function check(name,edit,expected='BLOCKED',systems=0){
  const x=fixture();edit(x);const r=specialVerticalEccentricCandidates(x);assert.equal(r.status,expected,name+': '+JSON.stringify({reason:r.reason,systems:r.systems.map(s=>s.reason)}));
  if(expected==='BLOCKED'){assert.equal(r.candidateCount,0,name);assert.ok(r.reason,name)}
  if(expected==='CONDITIONAL_SPECIAL_VERTICAL_ECCENTRIC_COMPONENT_ENVELOPE')assert.equal(r.matchedSystemCount,systems,name);
  assert.ok(r.systems.filter(s=>s.status==='BLOCKED').every(s=>!s.records.length&&!s.candidateCount));
  tamper.push({name,status:r.status,matchedSystemCount:r.matchedSystemCount??0,candidateCount:r.candidateCount,reason:r.reason??null});
 }
 const conditional='CONDITIONAL_SPECIAL_VERTICAL_ECCENTRIC_COMPONENT_ENVELOPE';
 check('not requested',v=>v.fullEccentric.status='NOT_REQUESTED','NOT_REQUESTED');
 check('missing special scaled source',v=>v.specialScaled.status='BLOCKED');
 check('stale request hash',v=>v.specialScaled.optionHash='old');
 check('gap recovery wrongly included',v=>v.specialScaled.gapRecoveryIncluded=true);
 check('shifted vertical already claimed',v=>v.specialScaled.verticalShiftApplied=true);
 check('wrong case contact',v=>v.fullEccentric.caseDirections[0].contactHash='changed');
 check('wrong case geometry',v=>v.fullEccentric.caseDirections[0].geometryHash='changed');
 check('wrong case identity',v=>v.fullEccentric.caseDirections[0].inputHash='changed');
 check('wrong case lock',v=>v.fullEccentric.caseDirections[0].designAllowed=true);
 check('missing rigid origin',v=>v.fullEccentric.caseDirections.pop());
 check('wrong rigid origin axis',v=>v.fullEccentric.caseDirections[0].axis='Y');
 check('wrong rigid beta',v=>v.fullEccentric.caseDirections[0].scale.candidates[0].beta*=2);
 check('wrong rigid modal inertia CQC',v=>v.fullEccentric.caseDirections[0].scale.modalKN*=2);
 check('wrong physical mass',v=>v.fullEccentric.caseDirections[0].scale.massT+=1);
 check('wrong spectrum R',v=>v.fullEccentric.parameters.X.R+=1);
 check('wrong gravity',v=>v.fullEccentric.gravity+=1);
 check('wrong modal reduction',v=>v.fullEccentric.caseDirections[0].modes[0].SaR*=2);
 check('wrong modal force coefficient',v=>v.fullEccentric.caseDirections[0].modes[0].coef*=2);
 check('wrong modal signed inertia',v=>v.fullEccentric.caseDirections[0].modes[0].inertiaKN*=2);
 check('wrong modal correlation',v=>v.fullEccentric.caseDirections[0].correlation[0][1]*=.5);
 check('wrong modal case period',v=>v.fullEccentric.caseDirections[0].modes[0].periodS*=1.1);
 check('missing requested frame',v=>v.fullEccentric.caseDirections[0].specialParts.pop());
 check('unexpected extra frame',v=>v.fullEccentric.caseDirections[0].specialParts.push({...v.fullEccentric.caseDirections[0].specialParts[0],id:'extra'}));
 check('wrong rigid frame parent one system',v=>v.fullEccentric.caseDirections[0].specialParts[0].parent='other',conditional,1);
 check('wrong rigid frame dof one system',v=>v.fullEccentric.caseDirections[0].specialParts[0].dofs[0]=99,conditional,1);
 check('wrong rigid local axis one system',v=>v.fullEccentric.caseDirections[0].specialParts[0].axes[0][0]=-1,conditional,1);
 check('wrong rigid station xyz one system',v=>v.fullEccentric.caseDirections[0].specialParts[0].stations[0].xyzM[0]+=1,conditional,1);
 check('wrong signed rigid CQC one system',v=>v.fullEccentric.caseDirections[0].specialParts[0].stations[0].vectors[1][0]*=-1,conditional,1);
 check('wrong unshifted Z branch one system',v=>v.specialScaled.systems[0].records[0].stations[0].components[0].baselines[0].branches[0].EZ*=2,conditional,1);
 check('wrong flexible scaled X branch one system',v=>v.specialScaled.systems[0].records[0].stations[0].components[0].baselines[0].branches[0].EX*=2,conditional,1);
 check('wrong static vertical sign one system',v=>v.specialScaled.systems[0].records[0].stations[0].components[0].baselines[0].verticalSign=-.3,conditional,1);
 check('wrong flexible branch gamma',v=>v.specialScaled.branches[0].gammaE=.9);
 check('wrong input static weights',v=>v.specialScaled.cases[0].weights.S=.3);
 check('wrong candidate count one system',v=>v.specialScaled.systems[0].candidateCount++,conditional,1);
 return {comparisons:checks,maxError,representedCandidates:out.candidateCount,criticalCandidates:out.recordedEnvelopeCandidateCount,tamperTests:tamper.length,tamper};
}`);
console.log(JSON.stringify(run({},()=>{},assert),null,2));
