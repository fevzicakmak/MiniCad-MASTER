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
assert.equal(run(100).unverified,5);
assert.ok(run(100).ok);
assert.equal(run(101).delta,1);
assert.equal(run(101).ok,false);
assert.equal(reconcile209({floor:2,net:30,direct:0,tol:1e-6},{crossings}).sum,30);
assert.throws(()=>crossings209(k,types,[]));
k.constraints[1].terms[0].coef=-.9;
const broken=crossings209(k,types,[80,20,999,10]);
const audit=reconcile209({floor:1,net:100,direct:80,tol:1e-6},{crossings:broken});
assert.equal(audit.delta,0);
assert.equal(audit.imbalance,2);
assert.equal(audit.ok,false);
