'use strict';
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=src.indexOf('function delta149(');
assert.ok(start>=0);
const delta=require('node:vm').runInNewContext(src.slice(start)+'\ndelta149');
const g={xyz:[1,2,-3],values:[1,-2,3,-4,0,6],global:[2,1,3,0,-4,6]};
const q={xyz:[1,2,-3],values:[-2,3,4,-4,9,0],global:[-3,-2,4,-9,-4,0]};
const result=delta(g,q);
assert.equal(result.realDesignAllowed,false);
for(const [key,expected] of [['values',[-3,5,1,0,9,-6]],['global',[-5,-3,1,-9,0,-6]]]){
 assert.equal(result[key].length,6);
 result[key].forEach((v,i)=>assert.deepEqual([v.g,v.q,v.delta],[g[key][i],q[key][i],expected[i]]));
}
for(const key of ['xyz','values','global']){
 for(const bad of [undefined,g[key].slice(1),[NaN,...g[key].slice(1)]]){
  assert.throws(()=>delta({...g,[key]:bad},q));
  assert.throws(()=>delta(g,{...q,[key]:bad}));
 }
}
assert.throws(()=>delta(g,{...q,xyz:[1,2,-2]}));
