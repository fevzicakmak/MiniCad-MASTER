/* Real legacy model functions + pure trim proposal. No engineering acceptance. */
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const body=`
let checks=0;const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++},close=(a,b,m)=>{assert.ok(Math.abs(a-b)<1e-5,m+': '+a+' ≠ '+b);checks++};
const c=(id,a,w=100,h=80,rot=0)=>({type:'Kolon',id,name:id,a,w,h,anchor:4,rot,grid:5});
const b=(id,a,bb,w=30,grip=15,type='Kiriş')=>({type,id,name:id,a,b:bb,w,h:60,beamGrip:grip,grid:5,...(type==='Perde'?{wallHeight:300}:{})});
const raft=(id,nodes)=>({type:'Temel',kind:'radye',id,name:id,a:nodes[0].slice(),nodes,w:1,h:1,thickness:50});
const point=(n,m)=>pt(n,m),floor=(e,axisKeys)=>({name:'Kat 1',h:300,ground:true,e,...(axisKeys?{axisKeys}: {})});
const fresh=(e,other=[],add={})=>validateProject({x:[0,100,150,200,400,500,600],y:[0,85,100,115,200,400,600],oblique:[],floors:[floor(e),{name:'Kat 2',h:300,e:other}],...add});
function run(m,id,k,i,keep){
 const before=JSON.stringify(m),idx=m.floors[0].e.findIndex(q=>q.id===id),r=miniCadAxisTrim.plan(m,{floorIndex:0,elementId:id,axis:{k,i},keep});
 eq(JSON.stringify(m),before,'planner input untouched');M=r.model;fi=0;
 validateProject(M,true);eq(reconcileSlabSplits(M,m),[],'dependent slab splitting forbidden');validateProject(M);checkParapets(M,m);
 const q=M.floors[0].e[idx];eq(q.id,id,'identity unchanged');eq(M.floors[0].e.map(x=>x.id),m.floors[0].e.map(x=>x.id),'same element set');
 eq(M.floors[1].e.map(x=>x.id),m.floors[1].e.map(x=>x.id),'other floor identity');
 for(let j=0;j<m.floors.length;j++)for(let k=0;k<m.floors[j].e.length;k++)if(j!==0||k!==idx){let e=m.floors[j].e[k],n=M.floors[j].e[k];for(const field of ['a','b'])if(e[field])eq(pt(e[field],m),pt(n[field],M),'other element coordinate preserved')}
 return [r,q];
}
function reject(m,id,k,i,keep,pattern){const before=JSON.stringify(m);assert.throws(()=>miniCadAxisTrim.plan(m,{floorIndex:0,elementId:id,axis:{k,i},keep}),pattern);eq(JSON.stringify(m),before,'failed trim immutable')}
let m=fresh([b('K1',[0,2],[4,2])],[c('S9',[5,5])]),r,q;[r,q]=run(m,'K1','x',3,-1);eq(pt(q.b,r.model),[200,100]);eq(pt(q.a,r.model),[0,100]);close(r.after.length,200,'beam cut');
[r,q]=run(m,'K1','x',3,1);eq(pt(q.a,r.model),[200,100]);eq(pt(q.b,r.model),[400,100]);
[r,q]=run(m,'K1','y',2,-1);close(q.w,15,'parallel width');close(q.beamGrip,15,'unchanged reference position');
m=fresh([b('P1',[0,2],[4,2],40,20,'Perde')]);[r,q]=run(m,'P1','x',2,1);eq(pt(q.a,r.model),[150,100]);eq(q.wallHeight,300);eq(q.w,40);
m=fresh([c('S1',[2,2])]);[r,q]=run(m,'S1','x',2,-1);close(q.w,50,'column edge trim');close(q.grabX,50,'column reference retained');close(q.h,80,'other column dimension unchanged');eq(pt(q.a,r.model),[150,100]);
m=fresh([c('S1',[2,2],80,100,90)]);[r,q]=run(m,'S1','x',2,-1);close(q.h,50,'rotated column physical cut');close(q.grabY,0,'rotated anchor retained');eq(q.rot,90);
m=fresh([c('S1',[2,2],100,80,45)]);reject(m,'S1','x',2,-1,/paralel/);
m=fresh([c('S1',[2,2])]);reject(m,'S1','x',1,-1,/içinden|referans/);reject(m,'S1','x',3,1,/içinden|referans/);
m=fresh([b('K1',[0,2],[4,2]),c('S1',[4,2],20,20)]);reject(m,'K1','x',3,-1,/bağlı eleman|temas/);
m=fresh([b('K1',[0,2],[4,2]),c('S1',[0,2],20,20)]);[r,q]=run(m,'K1','x',3,-1);eq(pt(q.b,r.model),[200,100]);
m=fresh([raft('RT1',[[0,0],[4,0],[4,5],[0,5]]),c('S1',[2,2],20,20)]);
[r,q]=run(m,'RT1','x',3,-1);close(r.after.area,80000,'convex raft safe cut');eq(q.nodes.map(x=>pt(x,r.model)),[[0,0],[200,0],[200,400],[0,400]]);
reject(m,'RT1','x',1,-1,/bağlı eleman|temas/);
m=fresh([raft('RT1',[[0,0],[4,0],[4,5],[0,5]])],[],{outline:[[0,0],[4,0],[4,5],[0,5]]});reject(m,'RT1','x',3,-1,/kitle/);
m=fresh([c('S1',[2,2]),raft('RT1',[[0,0],[4,0],[4,5],[0,5]])]);[r,q]=run(m,'S1','x',2,-1);close(q.w,50,'lower unmodified footing retains support');
const a={nx:Math.SQRT1_2,ny:Math.SQRT1_2,d:225*Math.SQRT1_2},aa={nx:-Math.SQRT1_2,ny:Math.SQRT1_2,d:0};
// Diagonal beam 0,0 -> 400,400, perpendicular oblique axis x+y=225.
// Exact intersection (112.5,112.5) needs one added x or y axis; unrelated upper geometry retained.
m=fresh([b('K1',[0,0],[4,5])],[c('S9',[5,5])],{oblique:[a,aa]});
[r,q]=run(m,'K1','o',0,-1);close(pt(q.b,r.model)[0],112.5,'exact angled endpoint x');close(pt(q.b,r.model)[1],112.5,'exact angled endpoint y');
// Same supporting oblique axis existing already encodes the exact junction.
eq(r.addedAxes,{x:[],y:[]},'existing oblique pair reused');
m=fresh([b('K1',[0,0],[4,5])],[c('S9',[5,5])],{oblique:[a]});
[r,q]=run(m,'K1','o',0,-1);close(pt(q.b,r.model)[0],112.5,'added-axis endpoint x');eq(r.addedAxes.x,[112.5]);eq(pt(r.model.floors[1].e[0].a,r.model),[500,400]);
assert.ok(!r.model.floors[1].axisKeys.includes('x:'+r.model.x.indexOf(112.5)),'new axis kept on active floor');
reject(m,'K1','x',3,-1,/yamuk/);
m=fresh([b('K1',[0,2],[4,2])],[],{baseAxisKeys:['x:0','x:4','y:2'],floors:[floor([b('K1',[0,2],[4,2])],['x:0','x:4','y:2']),{name:'Kat 2',h:300,e:[],axisKeys:['x:3']}]});reject(m,'K1','x',3,-1,/aktif kat/);
return {checks,modelValidation:true,slabReconciliation:true,activeFloorOnly:true,dependencyRejection:true,exactAxis:true,foundationCheck:true,designApproval:false};
`;
const out=new Function('self','postMessage','assert',worker+'\n'+read('axis_trim.js')+'\n'+body)({},()=>{},assert);console.log(JSON.stringify(out));
