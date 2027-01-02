const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const read=require('vm').runInNewContext(s.slice(s.indexOf('function inputs228('))+';inputs228');
for(const a of [[[],0,0],[[1],0,2],[[0],0,1],[[1,-1],0,2],[[NaN],0,1],[[1],Infinity,1]])assert.throws(()=>read(...a));
assert.equal(read([0,2],-4,2).cm,-4);
