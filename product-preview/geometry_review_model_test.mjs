/* Synthetic model acceptance: real worker geometry + isolated review logic. */
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('../v69j-vertical-review/index.html'),source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const body=`
const testBeam=(id,name,a,b)=>({id,name,type:'Kiriş',a,b,w:30,h:60,beamGrip:15});
const testColumn=(id,name,a)=>({id,name,type:'Kolon',a,w:40,h:40,anchor:4,rot:0});
const makeModel=()=>validateProject({title:'Sentetik geometri',x:[0,300,600,900,1000,1020],y:[0,200,400,600],floors:[
 {name:'Alt',h:300,ground:true,e:[
   testColumn('c1','S1',[0,0]),testColumn('c2','S1',[3,0]),testColumn('c3','S2',[3,2]),testColumn('c4','S3',[0,0]),
   testBeam('b1','K1',[1,0],[1,2]),testBeam('b2','K2',[2,0],[2,2]),
   testBeam('b3','K3',[0,0],[3,0]),testBeam('b4','K4',[0,2],[3,2]),
   testBeam('b5','K5',[4,3],[5,3]),testBeam('b7','K7',[0,1],[1,1]),
   {id:'d1',name:'D1',type:'Döşeme',a:[0,0],b:[3,2],w:1,h:15,kot:0},
   {id:'d2',name:'D2',type:'Döşeme',a:[0,0],b:[3,2],w:1,h:15,kot:80}
 ]},
 {name:'Üst',h:300,e:[testColumn('c5','S1',[1,1]),testColumn('c6','  ',[2,1]),testBeam('b6','K1',[1,1],[2,1])]}
]});
M=makeModel();fi=0;
const original=JSON.stringify(M),analytical=amBuild();
const lower=geometryReviewScan(M,{active:0,scope:'active',minLength:30},analytical);
assert.equal(JSON.stringify(M),original,'scan must not mutate');
assert.ok(lower.issues.every(q=>q.floor===0||q.floor===null),'active scope');
assert.equal(lower.count,12);
assert.deepEqual(lower.labels.entries.map(({id,to})=>[id,to]),[['c2','S4']]);
assert.ok(lower.issues.some(q=>q.code==='DUPLICATE_GEOMETRY'&&q.id==='c4'));
assert.ok(lower.issues.some(q=>q.code==='VERTICAL_OVERLAP'),'real analytical overlap');
assert.ok(lower.issues.some(q=>q.code==='BEAM_ENDS_OPEN'&&q.id==='b5'),'real dangling beam');
assert.ok(lower.issues.some(q=>q.code==='MIN_LENGTH'&&q.id==='b5'));
const slabIssue=lower.issues.find(q=>q.code==='SLAB_BARRIER'&&q.id==='d1');
assert.ok(slabIssue);assert.deepEqual(slabIssue.related,[4,5],'both internal axes reported');
assert.ok(!lower.issues.some(q=>q.code==='SLAB_BARRIER'&&q.id==='d2'),'no barrier at disconnected elevation');
assert.ok(lower.issues.some(q=>q.code==='SLAB_GEOMETRY'&&q.id==='d1'));
assert.ok(lower.issues.some(q=>q.code==='SLAB_PARTIAL_SUPPORT'&&q.id==='d1'&&q.related.includes(9)&&q.severity==='review'));
assert.ok(!lower.issues.some(q=>q.code==='SLAB_PARTIAL_SUPPORT'&&q.id==='d2'));
const partialOnly=makeModel();partialOnly.floors[0].e=partialOnly.floors[0].e.filter(e=>!['b1','b2'].includes(e.id));
M=partialOnly;const partialScan=geometryReviewScan(M,{scope:'active'},amBuild());
assert.equal(slabClearGeometry(M.floors[0].e.find(e=>e.id==='d1'),M,M.floors[0]).ok,true);
assert.ok(partialScan.issues.some(q=>q.code==='SLAB_PARTIAL_SUPPORT'&&q.id==='d1'&&q.severity==='review'),'partial support surfaced even with connected net region');
M=JSON.parse(original);
const all=geometryReviewScan(M,{active:0,scope:'all'},analytical);
assert.equal(all.count,15);
assert.deepEqual(all.labels.entries.map(({id,to})=>[id,to]),[['c2','S4'],['c6','S2']]);
assert.equal(all.issues.filter(q=>q.code==='MIN_LENGTH').length,0,'threshold is opt-in');
assert.equal(geometryReviewScan(M,{scope:'all'},null).complete,false);
assert.equal(geometryReviewScan(M,{scope:'all'}, {...analytical,status:'INCOMPLETE'}).complete,false);
const expected=JSON.parse(original);expected.floors[0].e[1].name='S4';
assert.ok(geometryApplyLabelPlan(M,lower.labels));
assert.deepEqual(M,expected,'only name changed; geometry, IDs, references and upper floor identical');
assert.equal(geometryApplyLabelPlan(M,lower.labels),false,'stale repair plan cannot apply');
const tampered=geometryLabelPlan(M,[0,1]);tampered.entries[0].to='S99';
assert.equal(geometryApplyLabelPlan(M,tampered),false,'tampered plan cannot apply');
M=JSON.parse(original);
const malformed=JSON.parse(original);malformed.floors[0].e[0].id='c2';
const ambiguous=geometryReviewScan(malformed,{scope:'active'},analytical);
assert.ok(ambiguous.issues.some(x=>x.code==='DUPLICATE_ID'&&!x.selectable));
assert.equal(ambiguous.labels.entries.length,0,'duplicate-ID repair forbidden');
const p=[[0,0],[900,0],[900,400],[0,400]];
assert.ok(geoSegmentTraversesPolygon([300,-100],[300,500],p));
assert.ok(geoSegmentTraversesPolygon([0,200],[900,200],p));
assert.ok(!geoSegmentTraversesPolygon([0,0],[900,0],p),'boundary not a crossing');
assert.ok(!geoSegmentTraversesPolygon([300,0],[300,200],p),'interior tip not a full chord');
assert.equal(geoSegmentInteriorKind([300,0],[300,200],p),'partial');
assert.ok(!geoSegmentTraversesPolygon([0,0],[-10,-10],p),'grazing not crossing');
const concave=[[0,0],[900,0],[900,400],[500,400],[500,200],[0,200]];
assert.ok(geoSegmentTraversesPolygon([700,-100],[700,500],concave));
return {scope:[lower.count,all.count],labels:all.labels.entries.map(x=>x.to),manualIssueCount:all.issues.filter(x=>x.kind==='manual').length,slabBarriers:slabIssue.related.length,staleRejected:true,tamperedRejected:true,geometryUnchanged:true,ambiguousIdsManual:true,analyticOverlap:true,dangling:true,noCrossLevelBarrier:true,partialSupportReview:true};
`;
const out=new Function('self','postMessage','assert',worker+'\n'+read('geometry_review.js')+'\n'+body)({},()=>{},assert);
console.log(JSON.stringify(out));
