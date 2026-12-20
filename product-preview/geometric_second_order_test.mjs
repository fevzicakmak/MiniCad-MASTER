import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const modules=['../v69j-vertical-shell-gravity/live_gravity.js','../v69j-vertical-shell-gravity/active_gravity.js','eccentric_candidates.js','story_irregularity.js','modal_sufficiency.js','story_cases.js','drift_limit.js','a1_amplification.js','b3_geometry.js','second_order.js','vertical_requirement.js','special_vertical_modes.js','special_vertical_prefix.js','stability_diagnostic.js','iterative_geometric.js','geometric_second_order.js','dynamic_form.js','static_form.js'];
const main=`
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const s=miniCadStaticProduct.schema(),ref=reference68a.inputs(),f={modelHash:s.modelHash,source:'Synthetic geometric integration',confirm:true,h:200,psi:.3,elements:s.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const input=miniCadStaticProduct.input(f),opts={modeCount:4,eccentric:false,SDS:.01,SD1:.004,source:'Synthetic small elastic spectrum',confirm:true};
const doc=miniCadDynamicProduct.solve(input,opts),diag=doc.geometricSecondOrder;
assert.equal(diag.status,'FROZEN_GQ_GEOMETRIC_INCREMENT_DIAGNOSTIC',diag.reason??JSON.stringify(diag.cases));
assert.ok(diag.frameCount>0&&diag.shellCount>0&&diag.geometricEntries>0);
assert.equal(diag.cases.length,4);
assert.equal(diag.cases.filter(c=>c.status==='FIXED_PRESTRESS_INCREMENT').length,4);
for(const c of diag.cases){
 assert.ok(c.residual0<1e-6&&c.residual1<1e-6&&c.localResidual<2e-6&&c.elasticError<2e-5);
 assert.ok(c.parts.length===diag.frameCount+diag.shellCount);
 assert.equal(c.contactChanges.length,0);assert.ok(c.displacementRatio>0);
 assert.ok(Math.abs(c.displacementRatio-1)>1e-7);
}
for(let i=0;i<4;i+=2){
 const a=diag.cases[i],b=diag.cases[i+1];assert.equal(a.axis,b.axis);assert.equal(a.sign,-b.sign);
 assert.ok(a.secondFull.every((v,j)=>v===-b.secondFull[j]));
}
for(const k of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','normativeSecondOrderVerified','stabilityVerified','geometricNonlinearSolvePerformed'])assert.equal(diag[k],false);
// Independent simple shell constant stress check, area=0.5, grad Ni=(-1,-1),(1,0),(0,1).
const testShellGeo=shell63rGeo([[0,0,0],[1,0,0],[0,1,0]],[-20,-10,0]);
assert.equal(testShellGeo[0][0],-15);assert.equal(testShellGeo[6][6],-10);assert.equal(testShellGeo[12][12],-5);assert.equal(testShellGeo[0][6],10);assert.equal(testShellGeo[0][12],5);
const large=miniCadDynamicProduct.solve(input,{...opts,SDS:3,SD1:1.2}).geometricSecondOrder;
assert.ok(large.cases.some(c=>c.status==='CONTACT_CHANGE_REJECTED'),JSON.stringify(large.cases.map(c=>[c.status,c.contactChanges])));
assert.ok(large.cases.filter(c=>c.status==='CONTACT_CHANGE_REJECTED').every(c=>!('parts' in c)&&!('secondFull' in c)));
return {model:caseName,status:diag.status,frames:diag.frameCount,shells:diag.shellCount,entries:diag.geometricEntries,cases:diag.cases.map(c=>({axis:c.axis,sign:c.sign,mode:c.mode,firstMaxM:c.firstMaxM,secondMaxM:c.secondMaxM,ratio:c.displacementRatio,elasticError:c.elasticError,residual0:c.residual0,residual1:c.residual1,localResidual:c.localResidual})),largeRejected:large.cases.filter(c=>c.status==='CONTACT_CHANGE_REJECTED').length};
`;
const name=process.argv[2]??'R1';
const out=new Function('self','postMessage','caseName','assert',worker+'\n'+modules.map(read).join('\n')+'\n'+main)({},()=>{},name,assert);
console.log(JSON.stringify(out,null,2));
