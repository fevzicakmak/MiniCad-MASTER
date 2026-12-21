import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const body=`
M=validateProject(caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName));fi=0;
const schema=miniCadStaticProduct.schema(),ref=reference68a.inputs(),input=miniCadStaticProduct.input({modelHash:schema.modelHash,source:'Synthetic regression only',confirm:true,h:200,psi:.3,elements:schema.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'});
const cases=[{id:'GQ',G:1,Q:1},{id:'signed',G:1,Q:-.25}],req=activeGravity69j.request(input,cases,'batch'),doc=JSON.parse(JSON.stringify(activeGravity69j.solveCases(input,cases)));
const col=doc.meshInventory.parts.find(p=>p.cls==='column'&&p.columnSection.widthM===p.columnSection.depthM&&p.axes[0][2]>.99999);
if(!col)throw Error('missing square column');
const material={source:'Synthetic laboratory only',confirm:true,fc:20,fy:365,E:200000,k:.82,eps:.003,cover:35,phi:16,n:3};
const records=[];
for(const [i,c] of cases.entries()){
 const s=i===0?.37:1,d=activeGravity69j.columnDemand(doc,req,input,c.id,col.element,col.id,s);
 const f=doc.results[i].frames.find(f=>f.id===col.id),sec=liveGravity69j.sectionDiagram(f.I,f.J,f.sectionLoad.lengthM,f.sectionLoad.qLocalKNm);
 const v=sec.polynomials.map(a=>a.reduceRight((x,k)=>x*s+k,0));
 if(d.signed.some((x,j)=>Math.abs(x-v[j])>1e-7)||d.mapped.N!==-d.signed[0]||d.mapped.Mx!==-d.signed[4]||d.mapped.My!==-d.signed[5]||d.caseId!==c.id||d.designAllowed!==false||d.secondOrderVerified!==false)throw Error('signed station provenance');
 const lab=activeGravity69j.columnInteraction(d,material);
 if(lab.ring.length!==48||lab.designAllowed!==false||lab.rcDesignAllowed!==false||lab.ring.some(r=>Math.abs(r.N-d.mapped.N)>1e-6))throw Error('lab ring '+lab.status);
 records.push({case:c.id,s,weights:d.weights,part:d.partId,signed:d.signed,replayResidual:d.replayResidual,ring:lab.ring.length,sampleResidual:lab.sampleResidual,demandHash:d.demandHash});
}
if(records[0].signed.every((v,i)=>v===records[1].signed[i]))throw Error('distinct weighted results');
const reject=(fn,label)=>{try{fn()}catch(e){return label+': '+e.message}throw Error('not rejected '+label)};
const d=activeGravity69j.columnDemand(doc,req,input,cases[0].id,col.element,col.id,0);
const stale={...req,caseHash:'stale'};
const bad=structuredClone(doc);const f=bad.results[0].frames.find(f=>f.id===col.id);f.I[0]+=20;f.J[0]+=20;
const outside=activeGravity69j.columnInteraction(d,{...material,fc:.001,fy:.001});
if(outside.status!=='AXIAL_OUTSIDE_LAB_RANGE'||outside.ring.length||outside.designAllowed!==false)throw Error('axial range hold');
const single=JSON.parse(JSON.stringify(activeGravity69j.solve(input,1,0))),singleReq=activeGravity69j.request(input,[{id:'single',G:1,Q:0}],'single');
const singleDemand=activeGravity69j.columnDemand(single,singleReq,input,'single',col.element,col.id,.5);
if(singleDemand.caseId!=='single'||singleDemand.mode!=='single'||singleDemand.weights.Q!==0)throw Error('single case provenance');
const failures=[
 reject(()=>activeGravity69j.columnDemand(doc,stale,input,cases[0].id,col.element,col.id,.5),'stale'),
 reject(()=>activeGravity69j.columnDemand(doc,req,input,'missing',col.element,col.id,.5),'case'),
 reject(()=>activeGravity69j.columnDemand(doc,req,input,cases[0].id,col.element,col.id,1.1),'station'),
 reject(()=>activeGravity69j.columnDemand(bad,req,input,cases[0].id,col.element,col.id,.5),'edited forces'),
 reject(()=>activeGravity69j.columnInteraction({...d,signed:d.signed.map(v=>v+1)},material),'tampered demand'),
 reject(()=>activeGravity69j.columnInteraction(d,{...material,confirm:false}),'unconfirmed'),
 reject(()=>activeGravity69j.columnInteraction(d,{...material,fc:null}),'blank strength'),
 reject(()=>activeGravity69j.columnInteraction(d,{...material,n:20}),'oversize rows')
];
await self.onmessage({data:{columnLab:true,blob:new Blob([JSON.stringify(doc)]),req,input,model:M,floor:fi,caseId:cases[0].id,elementId:col.element,partId:col.id,station:.37,material}});
const message=sent.at(-1);
if(message?.error||message?.columnLab?.scope!=='COLUMN_N_MM_LAB_ONLY'||!activeGravity69j.receiptMatches(message,req)||message.columnLab.demand.demandHash!==records[0].demandHash)throw Error('Worker packet '+JSON.stringify(message?.error));
return {name:caseName,workerProtocolPassed:true,records,single:{weights:singleDemand.weights,signed:singleDemand.signed,replayResidual:singleDemand.replayResidual},outsideAxialRangeHeld:true,failures,designAllowed:false};
`;
const sent=[],AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
console.log(JSON.stringify(await new AsyncFunction('self','postMessage','caseName','sent',worker+'\n'+read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js')+'\n'+read('./static_form.js')+'\n'+body)({},v=>sent.push(v),process.argv[2]??'R1',sent),null,2));
