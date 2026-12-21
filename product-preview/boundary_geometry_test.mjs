import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const edit=new Function(read('boundary_geometry.js')+'\nreturn miniCadBoundaryEdit;')();
const {world,offsetPolygon,apply}=edit;
const copy=x=>JSON.parse(JSON.stringify(x));
const deepFreeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(deepFreeze);Object.freeze(x)}return x};
const almost=(a,b)=>assert.ok(a.length===b.length&&a.every((p,i)=>Math.hypot(p[0]-b[i][0],p[1]-b[i][1])<1e-6),JSON.stringify({a,b}));
const L=[[0,0],[700,0],[700,350],[350,350],[350,700],[0,700]];
almost(offsetPolygon(L,[10,20,30,40,50,60]),[[-60,-10],[720,-10],[720,380],[390,380],[390,750],[-60,750]]);
almost(offsetPolygon([...L].reverse(),L.map(()=>25)),offsetPolygon(L,L.map(()=>25)).reverse());
const rect=[[0,0],[100,0],[100,100],[0,100]];
almost(offsetPolygon(rect,[0,20,-10,0]),[[0,0],[120,0],[120,90],[0,90]]);
const splitEdge=[[0,0],[50,0],[100,0],[100,100],[0,100]];
almost(offsetPolygon(splitEdge,[12,12,8,7,6]),[[-6,-12],[50,-12],[108,-12],[108,107],[-6,107]]);
assert.throws(()=>offsetPolygon(splitEdge,[10,11,0,0,0]),/eşit ofset/);
assert.throws(()=>offsetPolygon([[0,0],[75,0],[50,0],[100,100],[0,100]],[0,0,0,0,0]),/ters yönde/);
const triangle=[[1,4],[105,50],[40,160]],shift=[17,-6,12],q=offsetPolygon(triangle,shift);
for(let i=0;i<3;i++){let j=(i+1)%3,dx=triangle[j][0]-triangle[i][0],dy=triangle[j][1]-triangle[i][1],len=Math.hypot(dx,dy);assert.ok(Math.abs((dy*(q[i][0]-triangle[i][0])-dx*(q[i][1]-triangle[i][1]))/len-shift[i])<1e-7)}
for(const [p,s] of [[rect,[-60,-60,-60,-60]],[rect,[0,0,0,0,0]],[rect,[0,0,NaN,0]],[rect,[0,0,'0',0]],[[[0,0],[100,100],[0,100],[100,0]],[0,0,0,0]],[[[0,0],[100,0],[100,0],[0,100]],[0,0,0,0]]])assert.throws(()=>offsetPolygon(p,s));
// Self-crossing after closing the deep notch is rejected, even when the area may be positive.
const U=[[0,0],[600,0],[600,600],[400,600],[400,200],[200,200],[200,600],[0,600]];
assert.throws(()=>offsetPolygon(U,[0,0,0,125,0,125,0,0]));
// Actual project fixture constructed by the unchanged application reference generator.
const html=read('../v69j-vertical-review/index.html'),start=html.indexOf('const reference68a=(()=>'),end=html.indexOf('function panel68a',start);
assert.ok(start>=0&&end>start);
const ref=new Function('engDefaults',html.slice(start,end)+';return reference68a;')(()=>({}));
const r2=deepFreeze(ref.project('R2')),snapshot=JSON.stringify(r2),r2Raft=r2.floors[0].e.find(e=>e.kind==='radye');
const raftOnly=apply(r2,{kind:'raft',floorIndex:0,raftId:r2Raft.id,offsets:[14,23,17,39]});
assert.equal(JSON.stringify(r2),snapshot);assert.notEqual(raftOnly.model,r2);
almost(world(raftOnly.model,raftOnly.model.outline),world(r2,r2.outline));
assert.deepEqual(raftOnly.updatedRafts,[{floorIndex:0,raftId:r2Raft.id}]);
assert.equal(raftOnly.updatedSlabRefs.length,0);assert.ok(raftOnly.addedAxes.length>0);
for(const a of raftOnly.addedAxes){const key=a.k+':'+a.i;assert.ok(raftOnly.model.floors[0].axisKeys.includes(key));assert.ok(!raftOnly.model.floors[1].axisKeys.includes(key));assert.ok(!raftOnly.model.baseAxisKeys.includes(key))}
const l1=deepFreeze(ref.project('L1')),lEdit=apply(l1,{kind:'outline',floorIndex:0,offsets:[10,20,30,40,50,60],linkIdenticalRafts:true});
almost(lEdit.newPoints,[[-60,-10],[720,-10],[720,380],[390,380],[390,750],[-60,750]]);assert.equal(lEdit.updatedRafts.length,0);
// Linked outlines, reverse/cyclic matches, exact reversed slab references, independent raft and mixed axis nodes.
const outline=[[0,0],[3,0],[3,3],[0,3]],raft=(id,nodes)=>({type:'Temel',kind:'radye',id,name:id,a:nodes[0],nodes,w:1,h:1,thickness:65});
const column={id:'col',name:'S1',type:'Kolon',a:[1,1],b:null,w:40,h:40,anchor:4,rot:15};
const wall={id:'wall',name:'P1',type:'Perde',a:[1,1],b:[2,1],w:30,h:80,beamGrip:12};
const ob={id:'ob',name:'K1',type:'Kiriş',a:['ob','o',0,'x',1],b:['ob','y',2,'o',0],w:25,h:45};
const slab={id:'slab',type:'Döşeme',w:1,h:15,boundary:[{kind:'outline',a:[3,0],b:[0,0]},{kind:'axis',k:'x',i:2},{kind:'beam',id:'ob',a:ob.a,b:ob.b},{kind:'axis',k:'o',i:0}],openings:[{id:'hole',p:[[150,150],[170,150],[170,170],[150,170]]}]};
const model=deepFreeze({x:[0,100,400,500],y:[0,100,400,500],oblique:[{nx:Math.SQRT1_2,ny:Math.SQRT1_2,d:300*Math.SQRT1_2}],outline,baseAxisKeys:['x:0','x:1','x:2','y:0','y:1','o:0'],floors:[
 {name:'A',h:300,e:[raft('linked0',outline),column,wall,ob,raft('independent',[[1,1],[2,1],[2,2],[1,2]])],axisKeys:['x:0','x:1','x:2','x:3','y:0','y:1','y:2','y:3','o:0']},
 {name:'B',h:300,e:[raft('linked1',[[3,3],[3,0],[0,0],[0,3]]),slab],axisKeys:['x:0','x:2','x:3','y:0','y:3','o:0']},
 {name:'C',h:300,e:[{...ob,id:'ob2'}],axisKeys:['x:1','y:2','o:0']}
 ]});
const src=JSON.stringify(model),offsets=[20,30,40,50],linked=apply(model,{kind:'outline',floorIndex:0,offsets,linkIdenticalRafts:true}),m=linked.model;
assert.equal(JSON.stringify(model),src);assert.deepEqual(linked.updatedRafts,[{floorIndex:0,raftId:'linked0'},{floorIndex:1,raftId:'linked1'}]);assert.deepEqual(linked.updatedSlabRefs,[{floorIndex:1,slabId:'slab',refIndex:0}]);
almost(linked.newPoints,[[-50,-20],[530,-20],[530,540],[-50,540]]);
almost(world(m,m.floors[1].e[0].nodes),[[530,540],[530,-20],[-50,-20],[-50,540]]);
for(const f of m.floors)for(const e of f.e.filter(e=>e.kind==='radye')){assert.deepEqual(e.a,e.nodes[0]);assert.equal(e.thickness,65)}
almost(world(m,[m.floors[1].e[1].boundary[0].a,m.floors[1].e[1].boundary[0].b]),[[530,-20],[-50,-20]]);
assert.equal(m.x[m.floors[1].e[1].boundary[1].i],400);assert.equal(m.floors[1].e[1].boundary[3].i,0);
assert.deepEqual(m.floors[1].e[1].openings,slab.openings);
// Preserve the world coordinates of every non-boundary element, including all regular and oblique references.
const nodes=e=>[e.a,e.b,...(e.nodes||[]),...(e.boundary||[]).filter(r=>r.kind!=='outline').flatMap(r=>[r.a,r.b])].filter(Array.isArray);
for(let i=0;i<model.floors.length;i++)for(let j=0;j<model.floors[i].e.length;j++){
 const e=model.floors[i].e[j],r=m.floors[i].e[j];if(e.id.startsWith('linked'))continue;almost(world(model,nodes(e)),world(m,nodes(r)));assert.equal(r.id,e.id)
}
for(const a of linked.addedAxes){let k=a.k+':'+a.i;assert.ok(m.floors[0].axisKeys.includes(k));assert.ok(m.floors[1].axisKeys.includes(k));assert.ok(!m.floors[2].axisKeys.includes(k));assert.ok(!m.baseAxisKeys.includes(k))}
const physicalKeys=(m,keys)=>keys.map(k=>{const [t,i]=k.split(':');return t==='o'?k:t+':'+m[t][i]});
assert.deepEqual(physicalKeys(m,m.baseAxisKeys),physicalKeys(model,model.baseAxisKeys));assert.deepEqual(physicalKeys(m,m.floors[2].axisKeys),physicalKeys(model,model.floors[2].axisKeys));
const notLinked=apply(model,{kind:'outline',floorIndex:0,offsets,linkIdenticalRafts:false});assert.equal(notLinked.updatedRafts.length,0);almost(world(notLinked.model,notLinked.model.floors[0].e[0].nodes),world(model,outline));
assert.throws(()=>apply(model,{kind:'raft',floorIndex:0,raftId:'linked0',offsets:[0,0,0,-125]}),/taşıyıcı izini/);
assert.throws(()=>apply(model,{kind:'outline',floorIndex:0,offsets:[0,0,0,-125],linkIdenticalRafts:true}),/taşıyıcı izini/);
assert.equal(JSON.stringify(model),src);
const mismatch=copy(model);mismatch.floors[1].e[1].boundary[0].b=[1,0];const mismatchBefore=JSON.stringify(mismatch);assert.throws(()=>apply(mismatch,{kind:'outline',floorIndex:0,offsets}),/eşleştirilemedi/);assert.equal(JSON.stringify(mismatch),mismatchBefore);
const full={x:Array.from({length:50},(_,i)=>i*10),y:[0,500],outline:[[0,0],[49,0],[49,1],[0,1]],floors:[{e:[]}]};assert.throws(()=>apply(full,{kind:'outline',floorIndex:0,offsets:[10,10,10,10]}),/Aks sınırı/);
assert.throws(()=>apply(model,{kind:'raft',floorIndex:2,raftId:'linked0',offsets}),/Tek bir radye/);
console.log('Boundary geometry: asymmetric and reversed L, split collinear edge, oblique triangle, malformed/crossing/collapse rejection, reference R2/L1, local axes, immutable linked/reversed rafts and slab refs, preserved nodes/openings, support/axis limits and dependency gates');
