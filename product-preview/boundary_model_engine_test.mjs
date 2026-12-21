/* Geometry acceptance through the original validator, real remeshing and signed G/Q
   solver. These checks are diagnostic, not engineering design acceptance. */
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const body=`
const cloneJSON=o=>JSON.parse(JSON.stringify(o)), model=validateProject(modelName==='R1'?reference68a.project('R1'):reference68e.project('W2-offset'));
M=model;fi=0;
const original=JSON.stringify(M), originalRaft=M.floors[0].e.find(e=>isRadye(e)),raftId=originalRaft.id,raftKey='0:'+M.floors[0].e.indexOf(originalRaft)+':'+raftId;
let checks=0;
const equal=(a,b,msg)=>{assert.deepEqual(a,b,msg);checks++},close=(a,b,msg)=>{assert.ok(Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-7*Math.max(1,Math.abs(a),Math.abs(b)),msg+': '+a+' vs '+b);checks++};
const area=p=>Math.abs(p.reduce((s,x,i)=>s+x[0]*p[(i+1)%p.length][1]-x[1]*p[(i+1)%p.length][0],0))/2/10000;
const world=(nodes,m)=>nodes.map(n=>pt(n,m)),raft=m=>m.floors[0].e.find(e=>e.id===raftId),oldRaft=world(originalRaft.nodes,model),oldOutline=world(model.outline,model);
const snapshot=m=>m.floors.map(f=>({name:f.name,h:f.h,axisValues:f.axisKeys.map(k=>{const [t,i]=k.split(':');return [t,m[t]?.[+i]??m.oblique?.[+i]]}),e:f.e.map(e=>{
 const meta=Object.fromEntries(Object.entries(e).filter(([k])=>!['a','b','nodes','boundary'].includes(k)));
 const refs=(e.boundary??[]).map(b=>{
  const {a,b:q,i,...info}=b;return {...info,...(a?{a:pt(a,m)}:{}),...(q?{b:pt(q,m)}:{}),...(b.kind==='axis'?{value:m[b.k]?.[i]??m.oblique?.[i]}:{})};
 });
 return {meta,a:e.a?pt(e.a,m):null,b:e.b?pt(e.b,m):null,nodes:e.nodes?world(e.nodes,m):null,refs,polygon:e.type==='Döşeme'?slabReferencePolygon(e,m,f):null};
})}));
const beforeSnapshot=snapshot(model);
function preservation(m,{editedRaft=false}={}){
 const now=snapshot(m);
 equal(now.length,beforeSnapshot.length,'floor count');
 now.forEach((f,k)=>{
  equal([f.name,f.h],[beforeSnapshot[k].name,beforeSnapshot[k].h],'floor height');
  assert.ok(beforeSnapshot[k].axisValues.every(v=>f.axisValues.some(w=>JSON.stringify(v)===JSON.stringify(w))),'old floor axis references');
  equal(f.e.length,beforeSnapshot[k].e.length,'floor element count');
  f.e.forEach((e,i)=>{const prior=beforeSnapshot[k].e[i];equal(e.meta,prior.meta,'element IDs and section metadata');
   if(!(editedRaft&&k===0&&e.meta.id===raftId))equal(e,prior,'existing element world geometry/axis references');
  });
 });
 for(const key of ['x','y'])assert.ok(model[key].every(x=>m[key].some(v=>Math.abs(v-x)<1e-8)), 'all original grid positions persist');
}
const cases=[{id:'GQ',G:1,Q:1},{id:'signedQ',G:1,Q:-.25}],ref=reference68a.inputs();
function realSolve(m){
 M=validateProject(cloneJSON(m));fi=0;
 const schema=miniCadStaticProduct.schema();
 const input=miniCadStaticProduct.input({modelHash:schema.modelHash,source:'Boundary geometry synthetic acceptance',confirm:true,h:200,psi:.3,elements:schema.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'});
 const req=activeGravity69j.request(input,cases,'batch'),doc=activeGravity69j.solveCases(input,cases);
 equal(doc.modelHash,schema.modelHash,'solved new project');equal(doc.cases,cases,'signed load identities');
 for(const k of ['designAllowed','realDesignAllowed','rcDesignAllowed','dynamicDesignAllowed','combinationTransferAllowed','normVerified'])equal(doc[k],false,'design lock '+k);
 const inv=doc.meshInventory,byId=new Map(inv.nodes.map(n=>[n.id,n.xyzM])),
  meshArea=inv.parts.filter(p=>p.element===raftKey&&p.cls==='raft').reduce((s,p)=>{
   const t=p.nodeIds.map(id=>byId.get(id));return s+Math.abs((t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[2][0]-t[0][0])*(t[1][1]-t[0][1]))/2;
  },0),expectedArea=area(world(raft(M).nodes,M));
 close(meshArea,expectedArea,'physical remeshed raft area');
 close(inv.contactInventory.filter(c=>c.element===raftKey).reduce((s,c)=>s+c.area,0),expectedArea,'spring tributary area');
 const result=doc.results.map((r,i)=>{
  equal(r.caseId,cases[i].id,'load case ID');equal(r.weights,{G:1,Q:cases[i].Q},'signed weights');
  assert.ok(r.equilibriumError<1e-7&&r.assemblyResidual<1e-7&&r.globalAudit.relative.every(x=>x<1e-7),'solved balance');equal(r.designAllowed,false,'case lock');
  equal(r.frames.length+r.shells.length,inv.parts.length,'full element result coverage');
  assert.ok(r.frames.every(f=>f.I.length===6&&f.J.length===6&&[...f.I,...f.J].every(Number.isFinite))&&r.shells.every(s=>s.stations.length===3&&s.stations.every(x=>x.values.every(Number.isFinite))),'finite signed force vectors');
  close(r.contacts.filter(c=>c.element===raftKey).reduce((s,c)=>s+c.area,0),expectedArea,'result raft area');
  for(const c of r.contacts){
   const uz=r.displacements[c.dof-1],pressure=c.k*Math.max(0,-uz);
   close(c.reactionKN,pressure,'independent contact law');close(c.pressureKPa,pressure/c.area,'tributary pressure');equal(c.state,uz<0?'COMPRESSION':'OPEN','contact mask');
  }
  const reaction=r.contacts.reduce((s,c)=>s+c.reactionKN,0);close(reaction,r.globalAudit.vertical[2],'vertical reaction resultant');
  return {id:r.caseId,contacts:r.contacts.length,open:r.open,appliedZ:r.globalAudit.applied[2],reaction,equilibriumError:r.equilibriumError,assemblyResidual:r.assemblyResidual};
 });
 assert.notEqual(result[0].appliedZ,result[1].appliedZ,'separate signed case result');
 return {input,req,doc,info:{modelHash:doc.modelHash,raftAreaM2:expectedArea,meshAreaM2:meshArea,nodeCount:inv.nodeCount,partCount:inv.partCount,result}};
}
const before=realSolve(model);
const outlineEdit=miniCadBoundaryEdit.apply(model,{kind:'outline',floorIndex:0,offsets:[0,25,0,0],linkIdenticalRafts:false});
equal(JSON.stringify(model),original,'immutable input outline');
const outlined=validateProject(outlineEdit.model);
equal(outlineEdit.updatedRafts,[],'unlink preserves foundation');
equal(world(raft(outlined).nodes,outlined),oldRaft,'unlinked raft unchanged');
equal(world(outlined.outline,outlined),oldOutline.map((p,i)=>[p[0]+(i===1||i===2?25:0),p[1]]),'outline extension from specific edge');
preservation(outlined);
const outlineSolved=realSolve(outlined);
assert.notEqual(outlineSolved.req.modelHash,before.req.modelHash,'outline identity changed');
close(outlineSolved.info.raftAreaM2,before.info.raftAreaM2,'outline-only edit did not alter raft');
equal(activeGravity69j.receiptMatches(before.req,outlineSolved.req),false,'stale receipt after outline');
const p0=before.doc.meshInventory.parts.find(p=>p.cls==='column');
assert.throws(()=>activeGravity69j.columnDemand(before.doc,before.req,before.input,'GQ',p0.element,p0.id,.5),/kaynak kimliği/i);
assert.throws(()=>activeGravity69j.solveCases(before.input,cases));
const raftEdit=miniCadBoundaryEdit.apply(outlined,{kind:'raft',floorIndex:0,raftId,offsets:[0,50,0,0],linkIdenticalRafts:false});
const extended=validateProject(raftEdit.model);
equal(world(extended.outline,extended),world(outlined.outline,outlined),'raft-only edit does not change outline');
equal(world(raft(extended).nodes,extended),oldRaft.map((p,i)=>[p[0]+(i===1||i===2?50:0),p[1]]),'raft extension from edge');
equal(raftEdit.updatedRafts,[{floorIndex:0,raftId}],'exact raft target');
preservation(extended,{editedRaft:true});
const after=realSolve(extended);
close(after.info.raftAreaM2,before.info.raftAreaM2+50*(oldRaft[2][1]-oldRaft[1][1])/10000,'extended raft area increment');
assert.ok(after.info.result[0].reaction>before.info.result[0].reaction,'extension changes actual own-weight/contact response');
assert.notEqual(after.req.modelHash,outlineSolved.req.modelHash,'raft identity changed');
equal(activeGravity69j.receiptMatches(outlineSolved.req,after.req),false,'stale receipt after raft');
const saved=JSON.stringify(extended),reopened=validateProject(JSON.parse(saved));
equal(snapshot(reopened),snapshot(extended),'serialized reopen preserves geometry');
M=reopened;fi=0;equal(miniCadStaticProduct.schema().modelHash,after.req.modelHash,'saved result identity');
M=validateProject(JSON.parse(original));fi=0;equal(snapshot(M),beforeSnapshot,'undo-like original restoration');equal(miniCadStaticProduct.schema().modelHash,before.req.modelHash,'restored original identity');
// Exact matching outline/raft fixture generated from real original reference:
// rotate the same vertices to ensure cyclic equivalence is respected.
const linkedFixture=validateProject(JSON.parse(original));linkedFixture.outline=[...raft(linkedFixture).nodes.slice(1),raft(linkedFixture).nodes[0]].map(n=>n.slice());
const linkedEdit=miniCadBoundaryEdit.apply(linkedFixture,{kind:'outline',floorIndex:0,offsets:[30,0,0,0],linkIdenticalRafts:true});
equal(linkedEdit.updatedRafts,[{floorIndex:0,raftId}],'linked exact matching raft');
const linked=validateProject(linkedEdit.model);
const sorted=p=>p.map(x=>x.join(',')).sort();equal(sorted(world(raft(linked).nodes,linked)),sorted(world(linked.outline,linked)),'linked world polygon equivalence');
preservation(linked,{editedRaft:true});
const unsafeFixture=JSON.parse(original),originalUnsafe=JSON.stringify(unsafeFixture);
assert.throws(()=>miniCadBoundaryEdit.apply(unsafeFixture,{kind:'raft',floorIndex:0,raftId,offsets:[0,-100,0,0],linkIdenticalRafts:false}),undefined,'inward raft cuts initially supported columns');
equal(JSON.stringify(unsafeFixture),originalUnsafe,'failed edit immutable input');
const badId={kind:'raft',floorIndex:0,raftId:'nonexistent',offsets:[0,50,0,0],linkIdenticalRafts:false};
assert.throws(()=>miniCadBoundaryEdit.apply(unsafeFixture,badId));
return {model:modelName,checks,original:before.info,outlineOnly:outlineSolved.info,raftExtended:after.info,addedAxes:outlineEdit.addedAxes.length+raftEdit.addedAxes.length,linkedRaftCount:linkedEdit.updatedRafts.length,invalidEditsRejected:2,oldReceiptsRejected:true,restorable:true,designAllowed:false};
`;
const modules=['../v69j-vertical-shell-gravity/live_gravity.js','../v69j-vertical-shell-gravity/active_gravity.js','static_form.js','boundary_geometry.js'];
const model=process.argv[2]??'R1';
const out=new Function('self','postMessage','modelName','assert',worker+'\n'+modules.map(read).join('\n')+'\n'+body)({},()=>{},model,assert);
console.log(JSON.stringify(out,null,2));
