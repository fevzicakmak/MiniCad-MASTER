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
const rectangular=await (async()=>{
const makeRectangularFixture=(angle,w,h)=>{
 const model=caseName==='W2-offset'?reference68e.project(caseName):reference68a.project(caseName);
 for(const floor of model.floors)for(const e of floor.e)if(e.type==='Kolon'){e.w=w;e.h=h;e.rot=angle;e.grabX=w/2;e.grabY=h/2}
 M=validateProject(model);fi=0;
 const rs=miniCadStaticProduct.schema(),ref=reference68a.inputs();
 return miniCadStaticProduct.input({modelHash:rs.modelHash,source:'Synthetic rectangular regression only',confirm:true,h:200,psi:.3,elements:rs.elements.map(e=>({...ref.elements.find(x=>x.key===e.key),cls:e.allowedClasses[0]})),foundations:ref.foundations,connectionConfirm:true,connectionSource:'Synthetic monolithic reference'});
};
const angle=caseName==='W2-offset'?90:0,w=caseName==='W2-offset'?35:40,h=caseName==='W2-offset'?60:55;
const ri=makeRectangularFixture(angle,w,h),rreq=activeGravity69j.request(ri,[cases[0]],'batch'),rdoc=JSON.parse(JSON.stringify(activeGravity69j.solveCases(ri,[cases[0]])));
const rp=rdoc.meshInventory.parts.find(p=>p.cls==='column');
if(!rp)throw Error('no rectangular column');
const rd=activeGravity69j.columnDemand(rdoc,rreq,ri,'GQ',rp.element,rp.id,.43),{n:legacy,...otherMaterial}=material,rm={...otherMaterial,nx:3,ny:4};
const rl=activeGravity69j.columnInteraction(rd,rm),g=rd.geometry,near=(a,b,t=1e-7)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(a),Math.abs(b));
const eq=(v,expected,label)=>{if(v.length!==expected.length||v.some((x,i)=>!near(x,expected[i])))throw Error(label+' '+v+' vs '+expected)};
const expectedAxes=angle===0?[[0,0,1],[1,0,0],[0,1,0]]:[[0,0,1],[0,1,0],[-1,0,0]];
if(g.b!==10*w||g.h!==10*h||g.rotationDeg!==angle||g.geometryVerified!==true||!near(g.sectionIyM4,(w/100)*(h/100)**3/12)||!near(g.sectionIzM4,(h/100)*(w/100)**3/12))throw Error('independent rectangular geometry');
eq(g.axes.flat(),expectedAxes.flat(),'independent frame axes');
eq(g.labAxes.flat(),[expectedAxes[1],expectedAxes[2],expectedAxes[0]].flat(),'independent lab axes');
eq(g.centerXYM,rp.stations[0].xyzM.slice(0,2),'centroid station plane');
const raw=rdoc.results[0].frames.find(f=>f.id===rp.id),x=raw.sectionLoad.lengthM*.43,[qx,qy,qz]=raw.sectionLoad.qLocalKNm,[N,Vy,Vz,T,My,Mz]=raw.I;
eq(rd.signed,[N-qx*x,Vy-qy*x,Vz-qz*x,T,My+Vz*x-qz*x*x/2,Mz-Vy*x+qy*x*x/2],'independent signed rectangle station');
const globalM=[0,1,2].map(i=>-rd.signed[4]*expectedAxes[1][i]-rd.signed[5]*expectedAxes[2][i]);
eq(globalM,[0,1,2].map(i=>rd.mapped.Mx*g.labAxes[0][i]+rd.mapped.My*g.labAxes[1][i]),'compression-positive lab moment projection');
if(rd.mapped.N!==-rd.signed[0]||rl.material.nx!==3||rl.material.ny!==4||rl.ring.length!==48||rl.designAllowed!==false||rl.rcDesignAllowed!==false)throw Error('rectangular section lab result');
// An independent cardinal-axis analytical integration. The bar coordinates are
// reconstructed on the four edges; integrate a concrete rectangular strip,
// remove steel circular caps by trigonometric segment integrals and add each
// steel stress force. No rc57Section/rc57Bars calls in this comparison.
const b=g.b,depth=g.h,r=rm.phi/2,As=Math.PI*r*r,bars=[];
const xx=b/2-rm.cover-r,yy=depth/2-rm.cover-r;
for(let i=0;i<rm.nx;i++){const px=-xx+2*xx*i/(rm.nx-1);bars.push([px,-yy],[px,yy])}
for(let j=1;j<rm.ny-1;j++){const py=-yy+2*yy*j/(rm.ny-1);bars.push([-xx,py],[xx,py])}
if(bars.length!==2*rm.nx+2*rm.ny-4||!near(rl.limits.min,-rm.fy*As*bars.length/1000)||!near(rl.limits.max,(.85*rm.fc*(b*depth-As*bars.length)+Math.min(rm.fy,rm.E*rm.eps)*As*bars.length)/1000))throw Error('independent axial bounds');
let maxCardinalResidual=0;
for(const j of [0,12,24,36]){
 const point=rl.ring[j],axis=j%24===0?0:1,sign=j<24?1:-1,half=(axis===0?b:depth)/2,perp=axis===0?depth:b,c=point.c;
 if(!(c>0&&Number.isFinite(c)))throw Error('cardinal station neutral axis');
 const t=half-rm.k*c,start=Math.max(-half,Math.min(half,t)),stress=.85*rm.fc;
 let area=perp*(half-start),momentIntegral=perp*(half*half-start*start)/2,steelF=0,steelM=0;
 for(const bar of bars){const u=sign*bar[axis],cut=Math.max(-1,Math.min(1,(t-u)/r)),theta=Math.asin(cut),cap=r*r*(Math.PI/2-theta-Math.sin(2*theta)/2),first=2*r**3*Math.cos(theta)**3/3;
  area-=cap;momentIntegral-=cap*u+first;
  const force=As*Math.max(-rm.fy,Math.min(rm.fy,rm.E*rm.eps*(1-(half-u)/c)));steelF+=force;steelM+=force*u;
 }
 const nn=(area*stress+steelF)/1000,mm=sign*(momentIntegral*stress+steelM)/1e6,expected=[nn,axis===1?mm:0,axis===0?-mm:0];
 const actual=[point.N,point.Mx,point.My];
 eq(actual,expected,'cardinal integration');maxCardinalResidual=Math.max(maxCardinalResidual,...actual.map((v,i)=>Math.abs(v-expected[i])));
}
for(let i=0;i<24;i++)eq([rl.ring[i].Mx,rl.ring[i].My],[-rl.ring[i+24].Mx,-rl.ring[i+24].My],'central symmetry');
const edited=structuredClone(rdoc),editedPart=edited.meshInventory.parts.find(p=>p.id===rp.id);
[editedPart.columnSection.widthM,editedPart.columnSection.depthM]=[editedPart.columnSection.depthM,editedPart.columnSection.widthM];
const editedInertia=structuredClone(rdoc);editedInertia.meshInventory.parts.find(p=>p.id===rp.id).columnSection.IyM4*=1.1;
const rotatedAxes=structuredClone(rdoc);const ap=rotatedAxes.meshInventory.parts.find(p=>p.id===rp.id);ap.axes=[ap.axes[0],ap.axes[2],ap.axes[1].map(v=>-v)];
const rectangleFailures=[
 reject(()=>activeGravity69j.columnInteraction(rd,material),'legacy square layout on rectangle'),
 reject(()=>activeGravity69j.columnInteraction(rd,{...rm,ny:undefined}),'missing y rows'),
 reject(()=>activeGravity69j.columnInteraction(rd,{...rm,n:3}),'ambiguous layouts'),
 reject(()=>activeGravity69j.columnInteraction(rd,{...rm,nx:8,ny:8,cover:b/2}),'invalid perimeter layout'),
 reject(()=>activeGravity69j.columnDemand(edited,rreq,ri,'GQ',rp.element,rp.id,.43),'edited dimensions'),
 reject(()=>activeGravity69j.columnDemand(editedInertia,rreq,ri,'GQ',rp.element,rp.id,.43),'edited inertia'),
 reject(()=>activeGravity69j.columnDemand(rotatedAxes,rreq,ri,'GQ',rp.element,rp.id,.43),'edited axes')
];
await self.onmessage({data:{columnLab:true,blob:new Blob([JSON.stringify(rdoc)]),req:rreq,input:ri,model:M,floor:fi,caseId:'GQ',elementId:rp.element,partId:rp.id,station:.43,material:rm}});
const rmessage=sent.at(-1);
if(rmessage?.error||rmessage?.columnLab?.scope!=='COLUMN_N_MM_LAB_ONLY'||rmessage.columnLab.demand.demandHash!==rd.demandHash||rmessage.columnLab.material.ny!==4)throw Error('rectangular Worker packet '+JSON.stringify(rmessage?.error));
let obliqueBlock=null;
if(caseName==='R1'){
 const oi=makeRectangularFixture(30,w,h);
 obliqueBlock=reject(()=>{const or=activeGravity69j.request(oi,[cases[0]],'batch'),odoc=activeGravity69j.solveCases(oi,[cases[0]]),op=odoc.meshInventory.parts.find(p=>p.cls==='column');return activeGravity69j.columnDemand(odoc,or,oi,'GQ',op.element,op.id,.43)},'unverified oblique rotation');
}
return {geometry:g,workerProtocolPassed:true,barCount:bars.length,rows:[3,4],ringCount:rl.ring.length,maxCardinalResidual,centralSymmetryPairs:24,station:rd.station,replayResidual:rd.replayResidual,failures:rectangleFailures,obliqueBlock};
})();
return {name:caseName,workerProtocolPassed:true,records,single:{weights:singleDemand.weights,signed:singleDemand.signed,replayResidual:singleDemand.replayResidual},outsideAxialRangeHeld:true,failures,rectangular,designAllowed:false};

`;
const sent=[],AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
console.log(JSON.stringify(await new AsyncFunction('self','postMessage','caseName','sent',worker+'\n'+read('../v69j-vertical-shell-gravity/live_gravity.js')+'\n'+read('../v69j-vertical-shell-gravity/active_gravity.js')+'\n'+read('./static_form.js')+'\n'+body)({},v=>sent.push(v),process.argv[2]??'R1',sent),null,2));
