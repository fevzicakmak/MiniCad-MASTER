import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const modules=['../v69j-vertical-shell-gravity/live_gravity.js','../v69j-vertical-shell-gravity/active_gravity.js','eccentric_candidates.js','story_irregularity.js','modal_sufficiency.js','story_cases.js','drift_limit.js','a1_amplification.js','b3_geometry.js','second_order.js','vertical_requirement.js','special_vertical_modes.js','special_vertical_prefix.js','stability_diagnostic.js','iterative_geometric.js','geometric_second_order.js','dynamic_form.js','static_form.js'];
const main=`
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const schema=miniCadStaticProduct.schema(),ref=reference68a.inputs(),input=miniCadStaticProduct.input({modelHash:schema.modelHash,source:'Synthetic geometric member integration',confirm:true,h:200,psi:.3,elements:schema.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'});
const opts={modeCount:4,eccentric:false,SDS:1,SD1:.4,source:'Synthetic elastic spectrum',confirm:true,iterativeSecondOrder:true},doc=JSON.parse(JSON.stringify(miniCadDynamicProduct.solve(input,opts)));
const extract=(c,p,s)=>miniCadDynamicProduct.geometricMemberReceipt(doc,c,p,s);
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-7*Math.max(1,Math.abs(x),Math.abs(y)),x+' vs '+y);
let inspected=0,checks=0,split=0,maxResidual=0,first;
for(const c of doc.geometricSecondOrder.cases){
 const q=c.iterative?.signedSectionReceipt;if(q?.status!=='SIGNED_MATERIAL_SECTION_RECEIPT')continue;
 const accepted=doc.geometricSecondOrder.signedDemandReview.cases.find(x=>x.caseId===q.caseId);
 assert.equal(accepted.status,'TRACEABLE_MATERIAL_DEMAND_ONLY',accepted.reason);
 const f=q.records.filter(v=>v.kind==='frame'),unique=[...new Set(f.map(v=>v.element))].map(e=>f.find(v=>v.element===e));
 for(const p of [...unique,q.records.find(v=>v.kind==='shell')]){
  const s=p.kind==='frame'?Math.min(1,p.stations.length-1):2,a=extract(q.caseId,p.id,s);
  if(!first)first={case:q.caseId,part:p.id,station:s};
  const expected=p.kind==='frame'?f.filter(v=>v.element===p.element):[p];
  assert.deepEqual(a.partIds,expected.map(v=>v.id));assert.deepEqual(a.selection.material,p.stations[s].material);assert.equal(a.selection.stationIndex,s);
  assert.equal(a.designAllowed,false);assert.equal(a.physicalSecondOrderSectionVerified,false);assert.equal(a.geometricNodalActionsAreSectionForces,false);
  const map=new Map();
  for(const item of expected)for(let k=0;k<item.dofs.length;k++){
    const id=item.dofs[k];map.set(id,(map.get(id)||0)+item.geometricGlobal[k]);
  }
  const got=new Map(a.nodes.flatMap(n=>n.dofs.map((id,i)=>[id,n.globalActions[i]])));
  assert.equal(got.size,map.size);for(const [id,x] of map){close(got.get(id),x);checks++}
  const work=[...map].reduce((t,[id,v])=>t+v*c.iterative.incrementFull[id-1],0);close(a.assembledQuadraticWorkKNm,work);checks++;
  assert.ok(a.translationResidual<1e-7&&a.workResidual<1e-7);
  if(p.kind==='frame'){assert.equal(a.nodes.filter(n=>n.kind==='MEMBER_END').length,2);assert.equal(a.nodes.filter(n=>n.kind==='INTERNAL_MESH_NODE').length,expected.length-1);if(expected.length>1)split++}
  else assert.equal(a.nodes.length,3);
  maxResidual=Math.max(maxResidual,a.translationResidual,a.workResidual);inspected++;
 }
}
assert.ok(inspected>0&&split>0,'real remeshed members required');
const {case:cid,part:pid,station:s}=first,record=d=>d.geometricSecondOrder.cases.find(c=>c.iterative?.signedSectionReceipt?.caseId===cid).iterative.signedSectionReceipt.records.find(x=>x.id===pid);
const reject=(change,label)=>{const bad=structuredClone(doc);change(bad);assert.throws(()=>miniCadDynamicProduct.geometricMemberReceipt(bad,cid,pid,s),undefined,label);return label};
const negatives=[
 reject(d=>d.modelHash='stale','source'),reject(d=>record(d).geometricAudit.globalNodalActions[0]+=1,'nodal action tamper'),
 reject(d=>record(d).geometricAudit.physicalSecondOrderSectionVerified=true,'forbidden scope'),
 reject(d=>record(d).geometricAudit.signedQuadraticWorkKNm+=1,'work tamper'),
 reject(d=>record(d).dofs[1]=record(d).dofs[0],'duplicate DOF'),
 reject(d=>d.geometricSecondOrder.signedDemandReview.cases.find(x=>x.caseId===cid).status='BLOCKED','blocked case')
];
assert.throws(()=>extract(cid,pid,999));assert.throws(()=>extract('missing',pid,s));
return {caseName,inspected,split,checks,maxResidual,negatives:[...negatives,'station','case'],designAllowed:false};
`;
console.log(JSON.stringify(new Function('self','postMessage','caseName','assert',worker+'\n'+modules.map(read).join('\n')+'\n'+main)({},()=>{},process.argv[2]??'R1',assert),null,2));
