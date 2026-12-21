/* Real generated UI geometry plus the analytical Worker's actual normalization.
   Browser canvas event tests are in active_floor_browser_test.py. */
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../v69j-vertical-review/index.html',import.meta.url),'utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const block=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);assert.ok(i>=0&&j>i);return source.slice(i,j)};
let membership=block('function ensureFloorAxes(','function floorAxes(');
assert.ok(worker.includes(membership),'UI and Worker floor membership must be identical');
const ui=block('function activeOutlineReference(','function extAxis(')+block('function axisExtent(','function outlineClick(')+block('function nearest(','function inside(')+block('function pickActive(','function click(');
const result=new Function('self','postMessage','assert',worker+'\n'+ui+`
const a=Math.SQRT1_2;
M=validateProject({title:'Kat görünümü sentetik',x:[0,400,12000,12400],y:[0,400,12000,12400],
 oblique:[{nx:-a,ny:a,d:0}],outline:[[0,0],[1,0],[1,1],[0,1]],baseAxisKeys:['x:0','x:1','y:0','y:1'],
 floors:[{name:'Alt kat',h:300,ground:true,axisKeys:['x:0','x:1','y:0','y:1'],e:[{id:'lower-column',name:'ALT_KOLON_TEST',type:'Kolon',a:[0,0],w:60,h:60,anchor:4,rot:0}]},
 {name:'Üst kat',h:300,axisKeys:['x:2','y:2','o:0'],e:[{id:'upper-column',name:'UST_KOLON_TEST',type:'Kolon',a:[3,3],w:60,h:60,anchor:4,rot:0},{id:'upper-beam',name:'UST_KIRIS_TEST',type:'Kiriş',a:[2,2],b:[3,2],w:30,h:60,beamGrip:15}]}]});
tool='Kolon';scale=.04;ox=oy=30;let global=gridBox(),boxes=[];
for(fi=0;fi<2;fi++){
 const expected=fi===0?['x:0','x:1','y:0','y:1']:['o:0','x:2','x:3','y:2','y:3'];
 assert.deepEqual([...floorAxisKeys(M,F())].sort(),expected);
 const own=fi===0?[0,0]:[3,3],foreign=fi===0?[3,3]:[0,0];
 const box=activeFloorBox();boxes.push(box);
 assert.ok(box[0][1]-box[0][0]<1000);
 assert.ok(visibleFloorNodes().some(n=>Math.hypot(...pt(n).map((v,i)=>v-pt(own)[i]))<1e-6));
 assert.equal(nearest(...xy(pt(foreign))),null);
 assert.ok(nearest(...xy(pt(own))));
 assert.equal(pickActive(...xy(pt(own)))?.id,fi===0?'lower-column':'upper-column');
 assert.equal(pickActive(...xy(pt(foreign))),null);
 assert.equal(!!activeOutlineReference(),fi===0);
 view='plan';assert.equal(visible2DElement({type:'Kiriş'}),false);
 view='form';assert.equal(visible2DElement({type:'Kiriş'}),true);
}
assert.deepEqual(gridBox(),global);assert.ok(global[0][1]-global[0][0]>12000);
const roundtrip=validateProject(JSON.parse(JSON.stringify(M)));
assert.deepEqual(roundtrip.floors.map(f=>f.axisKeys),M.floors.map(f=>f.axisKeys));
return {boxes,global,disjointFloorMembership:true,activeOnlySnap:true,activeOnlyPick:true,planFormFilter:true,roundtrip:true};
`)({},()=>{},assert);
console.log(JSON.stringify(result));
