// Real analytical Worker geometry + derived 2D view, not a substitute for
// physical iOS/browser acceptance or a code-compliance/structural test.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../v69j-vertical-review/index.html',import.meta.url),'utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const join=readFileSync(new URL('join_correction.js',import.meta.url),'utf8');
const result=new Function('self','postMessage','assert',worker+'\n'+join+String.raw`
const x=[-600,-400,-200,0,200,400,600],y=x.slice(),p=(i,j)=>[i,j],o=p(3,3);
const C=(id,a=o,w=60,h=60,extra={})=>({id,name:id,type:'Kolon',a,w,h,anchor:4,rot:0,...extra});
const K=(id,a,b,w=30,h=60,extra={})=>({id,name:id,type:'Kiriş',a,b,w,h,beamGrip:w/2,...extra});
const P=(id,a,b,w=30,extra={})=>({id,name:id,type:'Perde',a,b,w,h:300,beamGrip:w/2,...extra});
const mk=(e,f2=[])=>({title:'2D birleşim sentetik',x:x.slice(),y:y.slice(),floors:[{name:'B',h:300,ground:true,e},{name:'U',h:300,e:f2}]});
function scenario(es,fn,f2=[]){
 let m=validateProject(mk(es,f2)),f=m.floors[0],before=JSON.stringify(m),r=joinDrawingFrame(m,f,true);
 fn(r,m,f);
 assert.equal(JSON.stringify(m),before);
 assert.equal(joinDrawingFrame(m,f,false).corrected.size,0);
 assert.equal(JSON.stringify(m),before);
 return r;
}
const area=x=>Math.abs(joinArea(x)),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-4,a+' != '+b);
let c=0;
scenario([C('S1'),K('K1',o,p(5,3))],(r,m,f)=>{
 assert.equal(r.manual.length,0);assert.equal(r.changes.length,1);
 assert.equal(r.changes[0].target,1);near(r.changes[0].removedPlanAreaCm2,900);
 near(area(r.corrected.get(f.e[1])),11100);near(area(supportFootprint(f.e[1],m)),12000);
 assert.equal(r.corrected.has(f.e[0]),false);c++;
});
scenario([C('S1',o,70,80,{rot:25,grabX:30,grabY:40}),K('K1',o,p(5,3),30,60,{beamGrip:10})],(r,m,f)=>{
 assert.equal(r.manual.length,0);assert.equal(r.changes.length,1);
 let q=r.corrected.get(f.e[1]),raw=supportFootprint(f.e[1],m),overlap=joinConvexIntersection(raw,rect(f.e[0],m));
 assert.ok(q.length>=4&&polygonWorldValid(q));
 near(area(q)+area(overlap),area(raw));c++;
});
scenario([K('K1',p(1,3),p(5,3)),K('K2',o,p(3,5),20)],(r,m,f)=>{
 assert.equal(r.manual.length,0);assert.equal(r.changes.length,1);assert.equal(r.changes[0].target,1);
 near(r.changes[0].removedPlanAreaCm2,300);c++;
});
scenario([K('K1',o,p(5,3),40),K('K2',o,p(3,5),20)],(r,m,f)=>{
 assert.equal(r.manual.length,0);assert.equal(r.changes.length,1);assert.equal(r.changes[0].target,1);
 near(r.changes[0].removedPlanAreaCm2,200);c++;
});
scenario([P('P1',p(1,3),p(5,3),40),K('K2',o,p(3,5),30)],(r,m,f)=>{
 assert.equal(r.manual.length,0);assert.equal(r.changes.length,1);assert.equal(r.changes[0].target,1);
 near(r.changes[0].removedPlanAreaCm2,600);c++;
});
scenario([C('S1'),P('P1',o,p(5,3),30)],(r,m,f)=>{
 assert.equal(r.manual.length,0);assert.equal(r.changes.length,1);
 near(r.changes[0].removedPlanAreaCm2,900);c++;
});
scenario([K('K1',o,p(5,3)),K('K2',o,p(5,3))],r=>{
 assert.equal(r.corrected.size,0);assert.ok(r.manual.length>0);c++;
});
scenario([K('K1',p(1,3),p(5,3)),K('K2',p(3,1),p(3,5))],r=>{
 assert.equal(r.corrected.size,0);assert.ok(r.manual.length>0);c++;
});
scenario([P('P1',p(1,3),p(5,3),40,{wallHeight:275}),K('K2',o,p(3,5),30)],r=>{
 assert.equal(r.corrected.size,0);assert.ok(r.manual.length>0);c++;
});
scenario([C('S1',o,700,70),K('K1',o,p(4,3))],r=>{
 assert.equal(r.corrected.size,0);assert.ok(r.manual.length>0);c++;
});
scenario([K('K1',o,p(5,3))],r=>{
 assert.equal(r.corrected.size,0);assert.equal(r.manual.length,0);c++;
},[C('UPPER')]);
scenario([K('K1',o,p(5,3),30),K('K2',o,p(1,3),30)],r=>{
 assert.equal(r.corrected.size,0);assert.equal(r.manual.length,0);c++;
});
scenario([C('S1',p(5,3)),C('S2'),K('K1',o,p(5,3))],(r,m,f)=>{
 assert.equal(r.manual.length,0);assert.equal(r.changes.length,1);assert.equal(r.changes[0].supports.length,2);
 near(r.changes[0].removedPlanAreaCm2,1800);c++;
});
const base=[[0,0],[100,0],[100,100],[0,100]];
assert.equal(joinSubtractRing(base,[[[40,-20],[60,-20],[60,120],[40,120]]]),null,'multipart must reject');
assert.equal(joinSubtractRing(base,[[[40,40],[60,40],[60,60],[40,60]]]),null,'interior hole must reject');
let concave=joinSubtractRing(base,[[[-20,40],[30,40],[30,60],[-20,60]]]);
assert.ok(concave&&concave.length===8&&polygonWorldValid(concave));near(area(concave),9400);
// Minimal report interaction harness; actual canvas browser acceptance is separate.
M=validateProject(mk([C('S1'),K('K1',o,p(5,3)),K('DUP1',p(1,1),p(5,1)),K('DUP2',p(1,1),p(5,1))]));
const dom=[],geoIdCounts=m=>new Map(m.floors.flatMap(f=>f.e).map(e=>[e.id,1]));let renders=0,reports=0;
function make(tag,text,parent){let x={tag,text,parent,attrs:{},setAttribute(k,v){this.attrs[k]=v}};dom.push(x);return x}
function button(text,callback,parent){let b=make('button',text,parent);b.onclick=callback;return b}
function render(){renders++}
function report(){reports++}
const orig=JSON.stringify(M);let data={floorIndices:[0],issues:[]};joinReport(data,{},button);
let toggle=dom.find(x=>x.id==='joinDrawingToggle'),summary=dom.find(x=>x.id==='joinDrawingSummary');
assert.ok(toggle&&summary.text.includes('1 eleman ucu'));assert.ok(data.issues.some(x=>x.code==='JOIN_GEOMETRY'&&x.id==='DUP1'));
toggle.onclick();assert.equal(joinDrawingEnabled,false);assert.equal(renders,1);assert.equal(reports,1);
assert.equal(joinDrawingFrame(M,M.floors[0]).corrected.size,0);
toggle.onclick();assert.equal(joinDrawingEnabled,true);assert.equal(joinDrawingFrame(M,M.floors[0]).corrected.size,1);
assert.equal(JSON.stringify(M),orig);
return {scenarios:c,concaveRing:true,multipartRejected:true,holeRejected:true,modelUnchanged:true,projectionOnly:true,reportToggleAndWarnings:true};
`)({},()=>{},assert);
console.log(JSON.stringify(result));
