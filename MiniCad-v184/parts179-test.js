const assert=require('node:assert/strict'),src=require('fs').readFileSync('base68.js','utf8');
const run=require('vm').runInNewContext(src.slice(src.indexOf('function mass177('))+';mass177');
// Two 3 m columns of 2 t each, end lumping. Raft 4 t and decks 6, 3 t.
const nodes=[[0,0,-1,4],[0,0,-1,1],[0,0,2,1],[0,0,2,1],[0,0,5,1],[4,2,2,6],[-4,4,5,3],[1,1,3.5,0]];
const m=nodes.flatMap(([,,,w])=>[w,w,w,0,0,0]);
const stations=nodes.map((p,i)=>({element:i,xyzM:p.slice(0,3),dofs:Array.from({length:6},(_,j)=>6*i+j+1)}));
const model={mesh89:{b61:{loads:{massDiagonalT:m,totalMassT:17,liveMassFactor:.3}}},d:{fullMassDiagonal:m.slice()},system90:{stations:stations.slice(0,5),shellNodes:stations.slice(5)}};
const types=[{floor:-1,ids:[0]},{floor:0,ids:[1,2,5]},{floor:1,ids:[3,4,6,7]}];
const {data,sum}=run(model,types,true);
assert.equal(sum,17);
assert.deepEqual(Array.from(data,r=>[r.z,r.t,r.x,r.y]),[[-1,5,0,0],[2,8,3,1.5],[3.5,0,undefined,undefined],[5,4,-3,3]]);
assert.ok(data[2].reason);
assert.deepEqual(Array.from(data[1].parts,p=>[p.id,p.t,p.percent]),[[5,6,75],[2,1,12.5],[3,1,12.5]]);
assert.equal(data[2].parts[0].percent,null);
stations[3].element=2;
assert.equal(run(model,types,true).data[1].parts[1].t,2);
const parts=require('vm').runInNewContext(src.slice(src.indexOf('function parts179('))+';parts179');
assert.throws(()=>parts(new Map([[2,3]]),4));
