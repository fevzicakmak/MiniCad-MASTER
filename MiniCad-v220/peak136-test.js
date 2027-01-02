'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start = source.indexOf('function pressure135(');
assert.ok(start >= 0);
const peak = vm.runInNewContext(source.slice(start)+'\npeak136');
function spring(p,area) {
 return {area, reactionKN:p*area, pressureKPa:p, state:p>0?'COMPRESSION':'OPEN'};
}
function row(dof,g,q,area=1) {
 return {dof,g:spring(g,area),q:spring(q,area)};
}
function check(rows,key,maximum,expected) {
 const result = peak(rows,key);
 assert.equal(result.max, maximum);
 assert.deepEqual(Array.from(result.ids), expected);
}
// 99.999999 and 100 round alike at display precision but differ beyond tolerance.
const rows = [row(21,100,10,.25),row(3,100,20),row(15,99.99999995,30),row(6,99.999999,30,2)];
check(rows,'g',100,[3,15,21]);
check(rows,'q',30,[6,15]);
check(rows.slice().reverse(),'g',100,[3,15,21]);
check([row(6,0,0),row(3,0,0)],'g',0,[]);
check([row(3,1e-11,0),row(6,0,0)],'g',1e-11,[3]);
assert.throws(()=>peak(rows,'other'));
assert.throws(()=>peak([row(3,NaN,0)],'g'));
assert.throws(()=>peak([row(6,0,10,0)],'q'));
