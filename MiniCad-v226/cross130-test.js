'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(__dirname + '/base68.js','utf8');
const start = source.indexOf('function cross130(');
assert.ok(start >= 0);
const cross = vm.runInNewContext(source.slice(start) + '\ncross130');
const parts = [
  {arm:[2,-3,4], action:[-5,6,7,0,0,0]},
  {arm:[-1,2,0.5], action:[4,3,-2,0,0,0]}
];
// Hand-calculated products in kN·m, including opposite moment signs.
for (const [axis,total,expected] of [
  ['Mx', -50.5, [[-21,24,-45],[-4,1.5,-5.5]]],
  ['My', -34, [[-20,14,-34],[2,2,0]]],
  ['Mz', -14, [[12,15,-3],[-3,8,-11]]]
]) {
  const rows = cross(axis,parts,total);
  assert.equal(rows.length,2);
  rows.forEach(({first,second,value},i) => assert.deepEqual([first,second,value],expected[i]));
  assert.throws(()=>cross(axis,parts,total+1));
}
assert.equal(cross('Mz',[{arm:[1,0,0],action:[0,3,0,0,0,0]}],3)[0].value,3);
