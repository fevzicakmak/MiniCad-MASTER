'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(__dirname + '/base68.js','utf8');
const start = source.indexOf('function delta132(');
assert.ok(start >= 0);
const delta = vm.runInNewContext(source.slice(start) + '\ndelta132');
const g = Object.freeze({element:'L1-K2', axis:'My', direct:8, added:-3, value:5});
const q = Object.freeze({...g, direct:-7, added:2, value:-5});
const values = ({direct,added,value}) => [direct,added,value];
assert.deepEqual(values(delta(g,q)),[-15,5,-10]);
assert.deepEqual(values(delta(q,g)),[15,-5,10]);
assert.deepEqual(values(delta(g,g)),[0,0,0]);
for (const patch of [{element:'L2-K2'}, {axis:'Mz'}, {value:42},
                     {direct:NaN}, {added:Infinity}, {value:-Infinity}]) {
  assert.throws(()=>delta(g,{...q,...patch}));
  assert.throws(()=>delta({...g,...patch},q));
}
