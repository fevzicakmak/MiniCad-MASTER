/* Real generated Canvas drawing/selection helpers, exercised with deterministic
   Canvas recording rather than a claimed physical-device test. */
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../v69j-vertical-review/index.html',import.meta.url),'utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
assert.ok(start>=0&&end>start);
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const published=source.match(/\/\* MINICAD_SELECTION_LABELS_BEGIN \*\/([\s\S]*?)\/\* MINICAD_SELECTION_LABELS_END \*\//)?.[1];
const helper=readFileSync(new URL('./selection_labels.js',import.meta.url),'utf8');
assert.ok(published?.includes(helper)||process.env.SELECTION_LABELS_ISOLATED==='1','Generator must embed the exact label source');
const block=(a,b)=>{let i=source.indexOf(a),j=source.indexOf(b,i);assert.ok(i>=0&&j>i);return source.slice(i,j)};
const ui=block('function activeOutlineReference(','function extAxis(');
const tests=`
let ctx;let cadSetupCount=0;function setup(){cadSetupCount++}function msg(){}
{
const a=(x,y)=>[x,y],rect2=(x,y,w,h)=>[a(x,y),a(x+w,y),a(x+w,y+h),a(x,y+h)];
const geom=cadTagGeometry,viewport=[0,0,600,600];
let p=rect2(20,20,300,200),q=geom.place(p,[],[],[],viewport,90,31);
assert.deepEqual(q.center,[170,120]);assert.ok(geom.rectIn(q.rect,p));
// L-shaped slab centroid can lie in notch: tag must fit within actual polygon.
p=[[20,20],[300,20],[300,100],[100,100],[100,300],[20,300]];
q=geom.place(p,[],[],[],viewport,75,29);assert.ok(q&&geom.rectIn(q.rect,p));
// Central opening and member through default label station must be avoided.
p=rect2(10,10,400,300);const void1=rect2(130,100,160,105),member=rect2(40,20,40,280);
const occupied=[85,35,190,71];
q=geom.place(p,[void1],[member],[occupied],viewport,90,31);
assert.ok(q&&geom.rectIn(q.rect,p));assert.ok(!geom.rectHits(q.rect,void1)&&!geom.rectHits(q.rect,member));
assert.ok(q.rect[0]>occupied[2]||q.rect[2]<occupied[0]||q.rect[1]>occupied[3]||q.rect[3]<occupied[1]);
// Partially off-screen polygons keep the entire label in the viewport.
q=geom.place(rect2(-400,-100,700,500),[],[],[],viewport,95,31);
assert.ok(q&&q.rect[0]>=0&&q.rect[1]>=0);
assert.equal(geom.place(rect2(0,0,20,10),[],[],[],viewport,25,20),null);
assert.equal(geom.place(rect2(0,0,100,100),[rect2(1,1,98,98)],[],[],viewport,25,20),null);
// Same real active-floor shape and visibility helpers as the application.
M=validateProject({title:'Etiket sentetik',x:[0,400,800,1200],y:[0,300,600,900],floors:[
 {name:'Alt',h:300,ground:true,e:[
  {id:'r',name:'RT1',type:'Temel',kind:'radye',a:[0,0],nodes:[[0,0],[2,0],[2,2],[0,2]],w:1,h:1,thickness:60},
  {id:'d',name:'D1',type:'Döşeme',a:[0,0],b:[2,2],w:1,h:15,kot:0,openings:[{id:'h1',name:'B1',p:[[150,150],[250,150],[250,250],[150,250]]}]},
  {id:'c',name:'S1',type:'Kolon',a:[1,1],w:50,h:50,anchor:4,rot:0},
  {id:'k',name:'K1',type:'Kiriş',a:[0,0],b:[2,0],w:30,h:55,beamGrip:15}]},
 {name:'Üst',h:300,e:[{id:'other',name:'S2',type:'Kolon',a:[3,3],w:40,h:40,anchor:4,rot:0}]}
]});fi=0;scale=.5;ox=20;oy=20;W=650;H=540;view='form';
assert.equal(cadPickVisible(...xy([400,300]))?.id,'c');
assert.equal(cadPickVisible(...xy([550,450]))?.id,'d');
assert.equal(cadPickVisible(...xy([200,200]))?.id,'r'); // slab opening genuinely not slab
assert.equal(cadPickVisible(...xy([500,0]))?.id,'k');
assert.equal(cadPickVisible(...xy([1200,900])),null);
assert.equal(cadSelectVisible(...xy([550,450]))?.id,'d');assert.equal(selected,'d');
assert.equal(cadSelectVisible(...xy([1200,900])),null);assert.equal(selected,null);
cadSelectVisible(...xy([500,0]));view='plan';assert.equal(cadClearHiddenSelection(),true);assert.equal(selected,null);assert.equal(cadClearHiddenSelection(),false);view='form';
cadSelectVisible(...xy([400,300]));view='plan';assert.equal(cadClearHiddenSelection(),false);assert.equal(selected,'c');view='form';
view='plan';assert.equal(cadPickVisible(...xy([550,450]))?.id,'r');assert.equal(cadPickVisible(...xy([500,0]))?.id,'r');
view='form';
const slab=F().e.find(e=>e.id==='d'),radye=F().e.find(e=>e.id==='r');
assert.deepEqual(cadAreaTagText(slab),['D1','h=15 cm']);assert.deepEqual(cadAreaTagText(radye),['RT1','Radye · h=60 cm']);
// Record Canvas commands and ensure strong contrasting selection and both tags.
const commands=[];
ctx={
 font:'11px system-ui',fillStyle:'',strokeStyle:'',lineWidth:1,
 save(){commands.push(['save'])},restore(){commands.push(['restore'])},
 measureText(s){return {width:s.length*6}},
 beginPath(){commands.push(['begin'])},moveTo(...p){commands.push(['move',...p])},lineTo(...p){commands.push(['line',...p])},closePath(){commands.push(['close'])},
 setLineDash(p){commands.push(['dash',p])},stroke(){commands.push(['stroke',this.strokeStyle,this.lineWidth])},
 fillRect(...p){commands.push(['fillRect',...p])},strokeRect(...p){commands.push(['strokeRect',...p])},fillText(...p){commands.push(['text',...p])}
};
label=(s,p)=>ctx.fillText(s,...p);
ringPath=p=>{p.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath()};
const items=F().e.map(e=>({e,p:shape(e).map(xy),area:e.type==='Döşeme'||isRadye(e),holes:e.type==='Döşeme'?holes(e).map(h=>h.p.map(xy)):[],invalid:false}));
selected='d';cadDraw2DSelection(items[1]);cadDraw2DLabels(items);
assert.ok(commands.some(c=>c[0]==='stroke'&&c[1]==='#10222e'&&c[2]===6));
assert.ok(commands.some(c=>c[0]==='stroke'&&c[1]==='#75ffdb'&&c[2]===3));
for(let t of ['D1','h=15 cm','RT1','Radye · h=60 cm'])assert.ok(commands.some(c=>c[0]==='text'&&c[1]===t),t);
assert.equal(commands.filter(c=>c[0]==='save').length,commands.filter(c=>c[0]==='restore').length);
assert.equal(items[1].holes.length,1);
return {center:true,concave:true,voidAndMemberAvoidance:true,reservedLabel:true,viewport:true,smallEye:true,visiblePick:true,openingPick:true,activeFloor:true,radyeAndSlabTags:true,selectedContrast:true,emptyDeselection:true,hiddenSelectionReset:true,canvasRecording:true,realBrowser:false};
}
`;
const result=new Function('self','postMessage','assert',worker+'\n'+ui+'\n'+helper+'\n'+tests)({},()=>{},assert);
console.log(JSON.stringify(result));
