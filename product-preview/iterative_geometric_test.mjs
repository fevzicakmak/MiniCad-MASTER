import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const modules=['../v69j-vertical-shell-gravity/live_gravity.js','../v69j-vertical-shell-gravity/active_gravity.js','eccentric_candidates.js','story_irregularity.js','modal_sufficiency.js','story_cases.js','drift_limit.js','a1_amplification.js','b3_geometry.js','second_order.js','vertical_requirement.js','special_vertical_modes.js','special_vertical_prefix.js','stability_diagnostic.js','iterative_geometric.js','geometric_second_order.js','dynamic_form.js','static_form.js'];
const main=`
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const schema=miniCadStaticProduct.schema(),ref=reference68a.inputs(),form={modelHash:schema.modelHash,source:'Synthetic iterative integration',confirm:true,h:200,psi:.3,elements:schema.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'};
const input=miniCadStaticProduct.input(form),opts={modeCount:4,eccentric:false,SDS:spectrumScale,SD1:.4*spectrumScale,source:'Synthetic elastic spectrum',confirm:true,iterativeSecondOrder:true};
const doc=miniCadDynamicProduct.solve(input,opts),diag=doc.geometricSecondOrder;
assert.ok(diag.cases.length===4,diag.reason);
const checked=diag.cases.map(c=>c.iterative);
const assembly=staticGravityAssembly69j.assemble(input),mesh=verticalIntegration69j.prepare(assembly.r,assembly.raw,assembly.source),baseCase=liveGravity69j.prepareBatch(assembly.r,assembly.source,mesh).solve(1,1);
const partMap=new Map(mesh.els.map(t=>[t.id,t])),baseFrame=new Map(baseCase.frames.map(t=>[t.id,t])),baseShell=new Map(baseCase.shells.map(t=>[t.id,t])),baseContacts=new Map(baseCase.contacts.map(t=>[t.dof,t]));
const dot=(x,y)=>x.reduce((s,v,k)=>s+v*y[k],0);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),a+' vs '+b);
let independentChecks=0;
for(const a of checked){
 assert.ok(a);
 for(const k of ['designAllowed','realDesignAllowed','dynamicDesignAllowed','rcDesignAllowed','combinationTransferAllowed','normativeSecondOrderVerified','stabilityVerified','geometricNonlinearSolvePerformed'])assert.equal(a[k],false);
 if(a.status==='CONVERGED_REFERENCE_GEOMETRY_SECANT_INCREMENT'){
  assert.equal(a.acceptedScale,1);assert.ok(a.history.length>=4&&a.history.every((r,i)=>r.localResidual<=5e-7&&r.residual<=5e-8&&r.minScaledSecantPivot>0&&(!i||r.loadFactor>a.history[i-1].loadFactor)));
  assert.ok(a.finalContact.every(c=>c.compressionKN>=0&&c.freeGapM>=0&&c.compressionKN*c.freeGapM===0));
  assert.equal(a.finalContact.filter(c=>c.active!==c.was).length,a.finalContactChanges.length);
  assert.equal(a.framePrestress.length,diag.frameCount);assert.equal(a.shellPrestress.length,diag.shellCount);
  assert.equal(a.incrementalEquilibriumVerified,true);
  for(const c of a.finalContact){const b=baseContacts.get(c.dof),ut=baseCase.displacements[c.dof-1]+a.incrementFull[c.dof-1];close(c.freeGapM,Math.max(0,ut));close(c.compressionKN,-b.k*Math.min(ut,0));assert.equal(c.active,ut<0);independentChecks+=3}
  for(const v of a.framePrestress){const f=partMap.get(v.id),b=baseFrame.get(v.id),disp=f.dofs.map(i=>a.incrementFull[i-1]),local=Array.from({length:4},(_,i)=>f.axes.map(row=>dot(row,disp.slice(3*i,3*i+3)))).flat();close(v.N0,b.I[0]-dot(f.Klocal[0],local));close(v.N1,b.J[0]+dot(f.Klocal[6],local));independentChecks+=2;}
  for(const v of a.shellPrestress){const f=partMap.get(v.id),b=baseShell.get(v.id),mat=memTri(f.xyz,f.tCm,f.E,f.nu,f.effective.slice(0,2)),disp=f.dofs.map(i=>a.incrementFull[i-1]),uv=[];for(let i=0;i<3;i++)uv.push(dot(mat.axes.u,disp.slice(6*i,6*i+3)),dot(mat.axes.v,disp.slice(6*i,6*i+3)));const eps=mat.B.map(row=>dot(row,uv)),deltaN=mat.D.map(row=>dot(row,eps)*mat.thicknessM);v.N.forEach((x,i)=>close(x,b.stations[0].values[i]+deltaN[i]));independentChecks+=3;}
 }else {assert.equal(a.status,'BLOCKED');assert.ok(!('incrementFull' in a)&&!('framePrestress' in a));}
}
assert.equal(diag.stability.designAllowed,false);
assert.equal(diag.stability.stabilityVerified,false);
assert.equal(miniCadDynamicProduct.matches(doc,miniCadDynamicProduct.request(input,{...opts,iterativeSecondOrder:false})),false);
const result={model:caseName,scale:spectrumScale,independentChecks,status:diag.status,stability:diag.stability.status,bracket:diag.stability.bracket,cases:checked.map((a,i)=>({axis:a.axis,sign:a.sign,status:a.status,reason:a.reason,acceptedScale:a.acceptedScale,history:a.history,attempts:a.attempts,finalChanges:a.finalContactChanges?.length,maxContactChanges:a.maxContactChanges,maxM:a.maxM,frozenRatio:diag.cases[i].secondMaxM&&a.maxM?a.maxM/diag.cases[i].secondMaxM:null,evaluations:a.evaluations,factorizations:a.factorizations}))};
if(spectrumScale<=.01)assert.ok(checked.every(a=>a.status==='CONVERGED_REFERENCE_GEOMETRY_SECANT_INCREMENT'),JSON.stringify(result));
if((spectrumScale===3&&caseName==='W2-offset')||(spectrumScale===2.4&&caseName==='R1'))assert.ok(checked.some(a=>a.status==='CONVERGED_REFERENCE_GEOMETRY_SECANT_INCREMENT'&&a.finalContactChanges.length>0),JSON.stringify(result));
if(spectrumScale===3&&caseName==='R1')assert.ok(checked.some(a=>a.status==='BLOCKED'&&a.acceptedScale<1),JSON.stringify(result));
return result;
`;
const name=process.argv[2]??'R1',scale=Number(process.argv[3]??.01);
const out=new Function('self','postMessage','caseName','assert','spectrumScale',worker+'\n'+modules.map(read).join('\n')+'\n'+main)({},()=>{},name,assert,scale);
console.log(JSON.stringify(out,null,2));
