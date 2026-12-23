/* Click-handler acceptance with a minimal deterministic DOM harness.
   Not a real browser/rendering test; geometry is the actual worker implementation.
 */
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const fixtures=`
{
class FakeNode {
 constructor(tag,text=''){this.tag=tag;this.label=text;this.children=[];this.style={};this.dataset={};this.hidden=false}
 set textContent(s){this.label=s;this.children=[]}
 get textContent(){return this.label+this.children.map(x=>x.textContent).join(' ')}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=[...nodes]}
 insertBefore(node,before){this.children=this.children.filter(x=>x!==node);this.children.splice(this.children.indexOf(before),0,node)}
 click(){assert.ok(!this.disabled);this.onclick?.()}
}
const panel=new FakeNode('div'),undoNode=new FakeNode('button');
let history=[],activeId='fixture',lastMessage='',focused=null,logs=[],renderCount=0;
const $=id=>id==='report'?panel:id==='undo'?undoNode:null;
const window={Kutuk:{record:(code,value)=>logs.push([code,value]),error:()=>{}}};
function make(tag,text,parent){let n=new FakeNode(tag,text??'');parent?.append(n);return n}
function msg(t){lastMessage=t}
function render(){renderCount++}
function setup(){}
function store(){report()}
function amJump(item){focused={id:item.id,view:'form'};fi=item.floor;panel.hidden=true}
function focus3D(item){focused={id:item.id,view:'3d'};panel.hidden=true}
undoNode.onclick=()=>{M=history.pop();report()};
const nodes=(p=panel)=>[p,...p.children.flatMap(c=>nodes(c))];
const get=id=>nodes().find(x=>x.id===id);
const button=(label,p=panel)=>nodes(p).find(x=>x.tag==='button'&&x.label===label);
const card=code=>nodes().find(x=>x.dataset.geometryIssue===code);
const column=(id,name,a)=>({id,name,type:'Kolon',a,w:40,h:40,anchor:4,rot:0});
const member=(id,name,a,b)=>({id,name,type:'Kiriş',a,b,w:30,h:60,beamGrip:15});
M=validateProject({title:'Geo synthetic',x:[0,300,600,900],y:[0,200,400],floors:[
 {name:'Alt',h:300,ground:true,e:[column('c1','S1',[0,0]),column('c2','S1',[3,0]),member('b1','K1',[1,0],[1,2]),member('b2','K2',[2,0],[2,2]),{id:'d1',name:'D1',type:'Döşeme',a:[0,0],b:[3,2],w:1,h:15,kot:0}]},
 {name:'Üst',h:300,e:[column('c3','',[1,1])]}
]});fi=0;
const original=JSON.stringify(M);
`;
const assertions=`
report();
assert.match(get('geoReviewSummary').textContent,/2 kat · 6 eleman/);
assert.match(card('SLAB_BARRIER').textContent,/K1, K2/);
assert.equal(nodes().filter(x=>x.dataset.geometryKind==='auto').length,2);
get('geoReviewScope').value='active';get('geoReviewScope').onchange();
assert.match(get('geoReviewSummary').textContent,/1 kat · 5 eleman/);
assert.equal(nodes().filter(x=>x.dataset.geometryKind==='auto').length,1);
get('geoReviewFilter').value='auto';get('geoReviewFilter').onchange();
assert.equal(nodes().filter(x=>x.dataset.geometryKind==='manual').length,0);
button('Planda göster',card('DUPLICATE_LABEL')).click();assert.deepEqual(focused,{id:'c2',view:'form'});
report();get('geoReviewFilter').value='all';get('geoReviewFilter').onchange();
button('Ad düzeltmesini önizle (1)').click();assert.equal(get('geoRepairPreview').hidden,false);
assert.match(get('geoRepairPreview').textContent,/S1 → S2/);
assert.equal(JSON.stringify(M),original);
M.floors[0].e[1].name='S9';get('geoRepairApply').click();assert.match(lastMessage,/değişti/);assert.equal(history.length,0);
M.floors[0].e[1].name='S1';button('Yeniden kontrol').click();button('Ad düzeltmesini önizle (1)').click();get('geoRepairApply').click();
assert.equal(history.length,1);const expected=JSON.parse(original);expected.floors[0].e[1].name='S2';assert.deepEqual(M,expected);
assert.ok(card('SLAB_BARRIER'));assert.equal(renderCount,1);
button('Son işlemi geri al').click();assert.equal(JSON.stringify(M),original);assert.equal(history.length,0);
button('3B göster',card('SLAB_BARRIER')).click();assert.deepEqual(focused,{id:'d1',view:'3d'});
assert.equal(logs.filter(([code])=>code==='geometri_ad_duzeltmesi').length,1);
return {scopeUi:true,manualFilter:true,previewData:true,staleRejected:true,oneHistoryStep:true,undoExact:true,focusDispatch:true,syntheticDom:true,realBrowser:false};
}
`;
const result=new Function('self','postMessage','assert',worker+'\n'+fixtures+'\n'+read('geometry_review.js')+'\n'+assertions)({},()=>{},assert);
console.log(JSON.stringify(result));
