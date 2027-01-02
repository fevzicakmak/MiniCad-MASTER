const assert=require('node:assert/strict'),src=require('fs').readFileSync('base68.js','utf8');
const {crossings209,reconcile209}=require('vm').runInNewContext(src.slice(src.indexOf('function crossings209('))+';({crossings209,reconcile209})');
const nodes=[0,1,2,2].map((element,i)=>({element,dofs:[0,0,i+1]}));
const types=[0,1,2].map(floor=>({floor,ids:floor===2?[2,3]:[floor]}));
// Give each shell station its own source.
nodes[3].element=3;
const k={stations:nodes.slice(0,3),shellNodes:nodes.slice(3),constraints:[
 ['continuity-column-column',[-1,1,0,0]],['shell',[-1,0,.4,.6]],['internal',[0,0,1,-1]],['column',[0,-1,1,0]]
].map(([kind,a])=>({kind,terms:a.map((coef,i)=>({coef,dof:i+1}))}))};
const crossings=crossings209(k,types,[80,20,999,10]);
const run=net=>reconcile209({floor:1,net,direct:75,tol:1e-6},{crossings});
assert.equal(run(100).groups.length,2);
const members=crossings.get(1).get('shell').elements;
assert.deepEqual(Array.from(members,m=>[m.id,m.floor,m.value]),[[0,0,-20],[2,2,8],[3,2,12]]);
const check=()=>reconcile209({floor:1,net:100,direct:80,tol:1e-6},{crossings});
assert.equal(check().memberError,0);
members[1].value+=2;
members[0].value-=2;
assert.equal(check().memberError,2);
assert.equal(check().ok,false);
members.push(members[1]);
assert.ok(check().error);
