'use strict';
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=source.indexOf('function ends144(');
assert.ok(start>=0);
const ends=require('node:vm').runInNewContext(source.slice(start)+'\nends144');
const g={id:'f1',type:'Kiriş',label:'Zemin',name:'K1',start80:[1,2,3],end80:[4,6,3],
 axes:[[.6,.8,0],[-.8,.6,0],[0,0,1]],localEndForces:[1,-2,3,-4,5,-6,-7,8,-9,10,-11,12]};
const q=structuredClone(g);
q.localEndForces=[-2,4,1,8,-1,3,4,-2,5,-6,1,-2];
const rows=ends(g,q);
assert.equal(rows.length,12);
const gs=[-1,2,-3,4,-5,6,-7,8,-9,10,-11,12];
const qs=[2,-4,-1,-8,1,-3,4,-2,5,-6,1,-2];
const ds=[3,-6,2,-12,6,-9,11,-10,14,-16,12,-14];
for(let i=0;i<12;i++){
 assert.equal(rows[i].g,gs[i]);
 assert.equal(rows[i].q,qs[i]);
 assert.equal(rows[i].delta,ds[i]);
}
for(const mutate of [
 f=>f.id='f2',f=>f.start80[1]++,f=>f.end80[2]++,
 f=>f.axes=[[.6,.8,0],[.8,-.6,0],[0,0,-1]],
 f=>f.localEndForces[7]=NaN,f=>f.localEndForces.pop()
]){
 const b=structuredClone(q);
 mutate(b);
 assert.throws(()=>ends(g,b));
 assert.throws(()=>ends(b,g));
}
