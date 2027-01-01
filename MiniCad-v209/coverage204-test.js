const assert=require('node:assert/strict'),src=require('fs').readFileSync('base68.js','utf8');
const run=require('vm').runInNewContext(src.slice(src.indexOf('function coverage204('))+';coverage204',{chain120:fs=>({parts:fs.map(f=>({f}))})});
const project={floors:[{name:'Z',e:[{type:'Kiriş',id:'X',name:'K1'}]}]},id='0:0:X';
const frames=[1,2].map(from=>({type:'Kiriş',element:id,from,to:from+1}));
const k={stations:[1,2,3,4].map(i=>({id:i,element:i===4?'C':id,dofs:[0,0,i]})),
 constraints:['finite-area-column-translation','documented-timoshenko-collocation','other'].map((kind,i)=>({kind,terms:[[4],[1,4],[3]][i].map(dof=>({dof,coef:1}))}))};
const b=['G','G+Q'].map(name=>({name,sources199:[{id:'C',parts:[{id,node:1}]}]}));
const test=()=>run(project,frames,k,b);
assert.deepEqual(Array.from(test(),r=>r.node),[1,3]);
assert.equal(test()[0].status,'Eşleşti');
assert.equal(test()[1].status,'Kapsam dışı');
b[1].sources199=[];
assert.equal(test()[0].status,'Eksik');
k.constraints.pop();
assert.equal(test()[1].status,'İncele');
frames.length=0;
assert.ok(test().every(r=>r.status==='Eksik'));
