'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(__dirname + '/base68.js', 'utf8');
const start = source.indexOf('function contact133(');
assert.ok(start >= 0, 'contact133 missing');
const compare = vm.runInNewContext(source.slice(start) + '\ncontact133');

function spring(dof, downM, k = 2000) {
  return Object.freeze({dof, downM, k, state:downM > 0 ? 'COMPRESSION' : 'OPEN',
    reactionKN: k * Math.max(0, downM)});
}
const g = [spring(3,.003), spring(9,-.002), spring(15,.002,3000), spring(21,0)];
const gq = [spring(21,-.003), spring(15,.005,3000), spring(3,0), spring(9,.004)];
const rows = compare(g,gq);
const result = Array.from(rows, r=>[r.dof,r.change,r.deltaKN]).sort((a,b)=>a[0]-b[0]);
assert.deepEqual(result, [[3,'opened',-6],[9,'closed',8],[15,'same',9],[21,'same',0]]);
for (const invalid of [
  gq.slice(1),
  [gq[1],...gq.slice(1)],
  [spring(33,0),...gq.slice(1)],
  [spring(21,-.003,2500),...gq.slice(1)],
  [{...gq[0],reactionKN:1},...gq.slice(1)],
  [gq[0],{...gq[1],reactionKN:18},...gq.slice(2)],
  [{...gq[0],state:'COMPRESSION'},...gq.slice(1)],
  [{...gq[0],downM:NaN},...gq.slice(1)]
]) {
  assert.throws(()=>compare(g,invalid));
  assert.throws(()=>compare(invalid,g));
}
