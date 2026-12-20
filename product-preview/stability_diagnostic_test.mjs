import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const run=new Function(read('special_vertical_modes.js')+'\n'+read('stability_diagnostic.js')+'\nreturn geometricStabilityDiagnostic;')();
const rows=a=>a.map(r=>new Map(r.flatMap((v,j)=>v!==0?[[j,v]]:[])));
const snapshot=a=>JSON.stringify(a.map(r=>r instanceof Map?[...r]:r));
const result=[];
function check(name,K,G,critical,extras={}){
 const beforeK=snapshot(K),beforeG=snapshot(G);
 const x=run({K,G,maxScale:32,maxChecks:32,relativeTolerance:.002,...extras});
 assert.equal(snapshot(K),beforeK); assert.equal(snapshot(G),beforeG);
 for(const k of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','stabilityVerified','normativeSecondOrderVerified','localBucklingVerified','globalBucklingVerified','geometricNonlinearSolvePerformed'])assert.equal(x[k],false,name);
 if(critical===null){
  assert.ok(['NO_LOSS_THROUGH_LIMIT','NO_LOSS_FOR_ZERO_GEOMETRIC_MATRIX'].includes(x.status),name+' '+JSON.stringify(x));
  assert.equal(x.bracket.upperScale,null); assert.equal(x.current.status,'POSITIVE_DEFINITE');
 }else if(critical==='OUTSIDE'){
  assert.equal(x.status,'NO_LOSS_THROUGH_LIMIT',name);assert.equal(x.bracket.lowerScale,x.maxScale);assert.equal(x.bracket.upperScale,null);
 }else{
  assert.equal(x.status,'BRACKETED_FROZEN_PRESTRESS_LOSS',name+' '+JSON.stringify(x));
  assert.ok(x.bracket.lowerScale<critical&&critical<x.bracket.upperScale,name+' '+JSON.stringify(x.bracket));
  assert.ok(x.bracket.relativeWidth<=.002,name+' '+JSON.stringify(x.bracket));
  if(critical<1)assert.ok(['NEGATIVE_DIRECTIONS','NEGATIVE_DIRECTION_EXISTS'].includes(x.current.status));
  if(critical>1)assert.equal(x.current.status,'POSITIVE_DEFINITE');
  if(critical===1)assert.equal(x.current.status,'UNRESOLVED');
  assert.ok(x.checks.some(q=>q.scale===x.bracket.lowerScale&&q.status==='POSITIVE_DEFINITE'));
  assert.ok(x.checks.some(q=>q.scale===x.bracket.upperScale&&q.status==='NEGATIVE_DIRECTIONS'));
 }
 result.push({name,status:x.status,current:x.current.status,bracket:x.bracket,checks:x.checks.length,work:x.work});
}
check('compression scalar',rows([[100]]),rows([[-40]]),2.5);
check('loss already below active prestress',rows([[20]]),rows([[-40]]),.5);
check('exact singular active tangent',rows([[40]]),rows([[-40]]),1);
check('pure tension',rows([[100]]),rows([[40]]),null);
check('zero Kg exact',rows([[10,-2],[-2,10]]),rows([[0,0],[0,0]]),null);
check('critical root above cap',rows([[1000]]),rows([[-1]]),'OUTSIDE');
check('mixed tension/compression',rows([[8,0,0],[0,9,0],[0,0,7]]),rows([[2,0,0],[0,-3,0],[0,0,-1]]),3);
check('coupled analytical eigenroots',rows([[3,1],[1,3]]),rows([[-2,-1],[-1,-2]]),4/3);
// Dense congruence and mixed scaling: congruence preserves sign and roots of
// diag(K)+s diag(G). Large tension cannot hide the negative compressive mode.
const h=[[1,.5,-.25],[0,1,2],[0,0,1]],c=d=>rows(h.map((_,i)=>h.map((_,j)=>h.reduce((s,r,k)=>s+r[i]*d[k]*r[j],0))));
check('mixed signed congruence',c([3,9,1]),c([-1,-2,1000]),3);
check('upper triplets',[[1,1,4],[2,2,3]],[[1,1,-1],[2,2,9]],4,{dimension:2});
for(const n of [5,10,20]){
 const K=Array.from({length:n},(_,i)=>new Map([[i,2],...(i>0?[[i-1,-1]]:[]),...(i<n-1?[[i+1,-1]]:[])]));
 const G=Array.from({length:n},(_,i)=>new Map([[i,-1]]));
 check('chain exact analytical root n='+n,K,G,2-2*Math.cos(Math.PI/(n+1)));
}
const invalid=[
 ['nonsymmetric',rows([[2,1],[0,2]]),rows([[-1,0],[0,-1]])],
 ['bad G nonfinite',rows([[2]]),[new Map([[0,Infinity]])]],
 ['positive diagonals but indefinite K',rows([[1,2],[2,1]]),rows([[-1,0],[0,-1]])],
 ['singular elastic K',rows([[1,1],[1,1]]),rows([[-1,0],[0,-1]])],
 ['invalid lock',rows([[1]]),rows([[-1]]),{locks:{stabilityVerified:true}}],
 ['exhausted work',rows([[1]]),rows([[-1]]),{workLimit:1}],
 ['invalid upper duplicate',[[1,1,1],[1,1,2]],[],{dimension:1}],
];
for(const [name,K,G,extra] of invalid){
 const r=run({K,G,...extra});assert.ok(['UNRESOLVED_FROZEN_PRESTRESS','ELASTIC_K_NOT_POSITIVE'].includes(r.status),name+' '+JSON.stringify(r));
 assert.equal(r.bracket,null);assert.equal(r.stabilityVerified,false);assert.equal(r.current.intervalVerified,false);
 result.push({name,status:r.status,reason:r.reason});
}
// Cap exactly equal to critical is unresolved, never certified loss or safe to cap.
const cap=run({K:rows([[2]]),G:rows([[-1]]),maxScale:2});
assert.equal(cap.status,'PARTIAL_FROZEN_PRESTRESS_CHECK');assert.equal(cap.bracket.lowerScale,1);assert.equal(cap.bracket.upperScale,null);
result.push({name:'exact singular search cap',status:cap.status,bracket:cap.bracket});
// Partial budget with positive base and known current but no upper sign.
const short=run({K:rows([[2]]),G:rows([[-1]]),maxScale:8,maxChecks:2});
assert.equal(short.status,'PARTIAL_FROZEN_PRESTRESS_CHECK');assert.equal(short.bracket.lowerScale,1);assert.equal(short.bracket.upperScale,null);
result.push({name:'limited check count',status:short.status,bracket:short.bracket});
console.log(JSON.stringify({analyticScenarios:result.length,results:result},null,2));
// Optionally exercise the real remeshed G+Q physical tangent, without touching
// product source so this test independently follows the existing assembly.
// The injection returns the diagonal-scaled sparse represented K,G directly
// from the function's pre-factor stage and invokes precisely our interval solver.
if(process.argv[2]){
 const name=process.argv[2],html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
 const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
 const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
 const modules=['../v69j-vertical-shell-gravity/live_gravity.js','../v69j-vertical-shell-gravity/active_gravity.js','eccentric_candidates.js','story_irregularity.js','modal_sufficiency.js','story_cases.js','drift_limit.js','a1_amplification.js','b3_geometry.js','second_order.js','vertical_requirement.js','special_vertical_modes.js','special_vertical_prefix.js','stability_diagnostic.js','geometric_second_order.js','dynamic_form.js','static_form.js'];
 const code=modules.map(p=>{
  let js=read(p);
  if(p==='geometric_second_order.js'){
   const tag="need(S.every(v=>finite(v)&&v>0),'Elastik rijitlik köşegeni');";
   assert.ok(js.includes(tag),'assembly injection point missing');
   js=js.replace(tag,tag+"\n  return geometricStabilityDiagnostic({K,G,locks});");
  }
  return js;
 }).join('\n');
 const main=`
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),f={modelHash:s.modelHash,source:'Synthetic frozen stability integration',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const input=miniCadStaticProduct.input(f),opts={modeCount:4,eccentric:false,SDS:.01,SD1:.004,source:'Synthetic small elastic spectrum',confirm:true};return miniCadDynamicProduct.solve(input,opts).geometricSecondOrder;`;
 const actual=new Function('self','postMessage','caseName',worker+'\n'+code+'\n'+main)({},()=>{},name);
 assert.ok(actual.current&&actual.dimension>0,JSON.stringify(actual));assert.equal(actual.stabilityVerified,false);
 assert.ok(actual.current.status==='POSITIVE_DEFINITE'||actual.current.status==='UNRESOLVED',JSON.stringify(actual));
 console.log(JSON.stringify({name,actual},null,2));
}
