'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start = source.indexOf('function filter142(');
assert.ok(start >= 0, 'filter142 missing');
const filter = vm.runInNewContext(source.slice(start)+'\nfilter142');
const points = Object.freeze(['open','closed','compressed','opened','closed','open']
  .map((kind,i)=>Object.freeze({kind,dof:7+3*i})));
const expected = {
  all:[7,10,13,16,19,22], changed:[10,16,19], opened:[16],
  closed:[10,19], compressed:[13], open:[7,22]
};
for(const [key,ids] of Object.entries(expected)){
  const result=filter(points,key);
  assert.deepEqual(Array.from(result,p=>p.dof),ids,key);
  assert.deepEqual(Array.from(filter([],key)),[],key);
}
assert.deepEqual(Array.from(filter([points[0],points[2]],'changed')),[]);
assert.throws(()=>filter(points,'invalid'));
