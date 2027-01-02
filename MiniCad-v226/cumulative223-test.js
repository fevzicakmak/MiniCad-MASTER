const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const run=require('vm').runInNewContext(s.slice(s.indexOf('function cumulative223('))+';cumulative223');
const loads=[{floor:1,sum:2,point:[1,5]},{floor:2,sum:1,point:[4,2]}];
const r=run(loads,1,0,[2,4]);
assert.equal(r.expectedShear,-3);
assert.equal(r.expected,0);
assert.equal(r.arms[0].torsion,-2);
assert.equal(run(loads,2,1,[3,4]).expected,-1);
assert.throws(()=>run(loads.reverse(),1,0,[0,0]));
