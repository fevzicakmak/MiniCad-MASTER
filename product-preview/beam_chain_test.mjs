/* Synthetic drawing geometry tests. No existing user models or log data. */
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const helper=readFileSync(new URL('./beam_chain.js',import.meta.url),'utf8');
const {plan,point}=new Function(helper+'\nreturn miniCadBeamChain;')();
const blank=()=>({title:'Sentetik hat',x:[0,100,200,300,400,500,600],y:[0,200,400],baseAxisKeys:['x:0','x:2','x:4','x:6','y:0','y:1','y:2'],floors:[{name:'Alt',h:300,ground:true,axisKeys:['x:0','x:1','x:2','x:3','x:4','x:5','x:6','y:0','y:1','y:2'],e:[]},{name:'Üst',h:300,axisKeys:['x:0','x:6','y:0','y:2'],e:[]}]});
const col=(id,a,more={})=>({id,name:id,type:'Kolon',a,w:40,h:40,anchor:4,rot:0,...more});
const beam=(id,a,b,more={})=>({id,name:id,type:'Kiriş',a,b,w:30,h:55,beamGrip:15,...more});
const wall=(id,a,b,more={})=>({id,name:id,type:'Perde',a,b,w:25,h:60,beamGrip:12.5,...more});
let counter=0;
const run=(m,start,end,more={})=>plan(m,{floorIndex:0,start,end,dimensions:{w:30,h:60,grid:5,thickness:50,anchor:4,rot:0},beamGrip:15,idFactory:()=>`new-${++counter}`,...more});
const eu=(m,i=0)=>m.floors[i].e;
const validateSpans=(r,want,i=0)=>{
 assert.equal(r.created.length,want.length);const actual=eu(r.model,i).filter(e=>r.created.includes(e.id)).map(e=>[point(r.model,e.a),point(r.model,e.b)]);
 const rounded=x=>x.map(pair=>pair.map(p=>p.map(v=>Math.round(v*1e6)/1e6)));
 assert.deepEqual(rounded(actual),rounded(want));assert.deepEqual(rounded(r.spans),rounded(want));
};
const stable=(before,fn)=>{let text=JSON.stringify(before);let out=fn();assert.equal(JSON.stringify(before),text);return out};
const rejected=(before,fn,pattern)=>{let text=JSON.stringify(before);assert.throws(fn,pattern);assert.equal(JSON.stringify(before),text)};
let m=blank();eu(m).push(col('C1',[0,1]),col('C2',[2,1]),col('C3',[6,1]),beam('Existing',[4,0],[4,2]));eu(m,1).push(col('Upper only',[3,1]));
let r=stable(m,()=>run(m,[0,200],[600,200]));validateSpans(r,[[[0,200],[200,200]],[[200,200],[400,200]],[[400,200],[600,200]]]);
assert.deepEqual(eu(r.model).find(e=>e.id==='Existing'),eu(m)[3]);assert.deepEqual(eu(r.model,1),eu(m,1));assert.deepEqual(r.addedAxes,{x:[],y:[]});
r=run(m,[600,200],[0,200]);validateSpans(r,[[[600,200],[400,200]],[[400,200],[200,200]],[[200,200],[0,200]]]);
m=blank();eu(m).push(beam('Keep',[2,1],[4,1],{custom:'keep me'}));r=run(m,[0,200],[600,200]);validateSpans(r,[[[0,200],[200,200]],[[400,200],[600,200]]]);assert.deepEqual(eu(r.model)[0],eu(m)[0]);assert.equal(r.skippedExisting,1);
rejected(m,()=>run(m,[200,200],[400,200]),/zaten mevcut/);
m=blank();eu(m).push(wall('Low wall',[2,0],[2,2],{wallHeight:100}),wall('Tall wall',[4,0],[4,2],{wallHeight:300}));r=run(m,[0,200],[600,200]);validateSpans(r,[[[0,200],[400,200]],[[400,200],[600,200]]]);
rejected(m,()=>run(m,[400,0],[400,400]),/mevcut perde/);
// Non-grid beam-to-beam endpoint and non-grid crossing; insertion remaps old axes,
// floor membership, outline nodes, and all indexed boundary fields; old IDs intact.
m=blank();m.outline=[[0,0],[6,0],[6,2],[0,2]];eu(m).push(beam('Left',[0,0],[0,2]),beam('Right',[6,0],[6,2]),beam('Diagonal',[2,0],[4,2]),col('Off-floor-line',[3,0]));
eu(m,1).push(col('Upper',[6,2]),beam('UpperSpan',[0,2],[6,2]));
r=stable(m,()=>run(m,[0,150],[600,150]));
validateSpans(r,[[[0,150],[275,150]],[[275,150],[600,150]]]);assert.deepEqual(r.addedAxes,{x:[275],y:[150]});
assert.deepEqual(eu(r.model).slice(0,4).map(e=>e.id),eu(m).map(e=>e.id));assert.deepEqual(r.model.outline.map(n=>point(r.model,n)),m.outline.map(n=>point(m,n)));
assert.deepEqual(r.model.floors[1].axisKeys,['x:0','x:7','y:0','y:3']);
assert.deepEqual(eu(r.model,1).map(e=>[point(r.model,e.a),e.b?point(r.model,e.b):null]),eu(m,1).map(e=>[point(m,e.a),e.b?point(m,e.b):null]));
// Offset/rotated column encountered in section although its grid anchor is not on path.
m=blank();eu(m).push(col('Offset',[2,1],{w:60,h:100,grabX:30,grabY:90,rot:0}));r=run(m,[0,150],[600,150]);validateSpans(r,[[[0,150],[200,150]],[[200,150],[600,150]]]);
// Rotated column anchor exactly on line; no unnecessary bare-axis split.
m=blank();eu(m).push(col('Rot',[2,1],{rot:30,w:70,h:40}));r=run(m,[0,200],[600,200]);validateSpans(r,[[[0,200],[200,200]],[[200,200],[600,200]]]);
m=blank();eu(m).push(col('Over1',[2,1]),col('Over2',[2,1]));rejected(m,()=>run(m,[0,200],[600,200]),/Çakışan kolon/);
m=blank();rejected(m,()=>run(m,[0,200],[0,200]),/Farklı/);
m=blank();m.x=Array.from({length:50},(_,i)=>i*20);m.baseAxisKeys=undefined;m.floors.forEach(f=>delete f.axisKeys);rejected(m,()=>run(m,[1,200],[999,200]),/Aks sınırı/);
// Real generated engine validates new models and preserves slab dependencies.
const html=readFileSync(process.env.MINICAD_TEST_HTML||new URL('../v69j-vertical-review/index.html',import.meta.url),'utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const engineCheck=new Function('self','postMessage','assert','planner',worker+`\n
 const x=[0,500,1000],y=[0,250,500];const m={title:'Döşeme sentetik',x,y,floors:[{name:'Alt',h:300,ground:true,e:[
 {id:'L',name:'K1',type:'Kiriş',a:[0,0],b:[0,2],w:30,h:60,beamGrip:15},
 {id:'R',name:'K2',type:'Kiriş',a:[2,0],b:[2,2],w:30,h:60,beamGrip:15},
 {id:'B',name:'K3',type:'Kiriş',a:[0,0],b:[2,0],w:30,h:60,beamGrip:15},
 {id:'T',name:'K4',type:'Kiriş',a:[0,2],b:[2,2],w:30,h:60,beamGrip:15}
 ]}]};
 ensureFloorAxes(m);validateProject(m);let f=m.floors[0],face=eyeAt([500,100],m,f);assert.ok(face);
 let sl={id:'S',name:'D1',type:'Döşeme',w:1,h:15,kot:0,boundary:face.boundary};f.e.push(sl);
 validateProject(m);let counter=0;
 const r=planner(m,{floorIndex:0,start:[0,250],end:[1000,250],dimensions:{w:30,h:60,grid:5},beamGrip:15,idFactory:()=>('chain-'+(++counter))});
 validateProject(r.model,true);const notes=reconcileSlabSplits(r.model,m);validateProject(r.model);
 let old=m.floors[0].e.slice(0,4),now=r.model.floors[0].e.slice(0,4);assert.deepEqual(old,now);
 assert.equal(r.created.length,1);assert.ok(notes.length);assert.equal(r.model.floors[0].e.filter(e=>e.type==='Döşeme').length,2);
 return 'real engine validation and slab split';
 `)( {},()=>{},assert,plan);
console.log(JSON.stringify({maximalSpans:true,reverse:true,existingAndWallProtection:true,beamToBeamNonGrid:true,axisRemapOtherFloor:true,offsetRotatedColumn:true,rejectedWithoutMutation:true,engineCheck}));
