const assert=require('node:assert/strict'),src=require('fs').readFileSync('base68.js','utf8');
const check=require('vm').runInNewContext(src.slice(src.indexOf('function position190('))+';position190');
const p={x:2.5,distance:6.5,xyz:[2.5,4,3],f:{lengthM:5,start80:[1,2,3],end80:[4,6,3]}};
assert.equal(check(p,4),p.xyz);
assert.throws(()=>check(p,0));
assert.throws(()=>check({...p,xyz:[2.5,4,3.1]},4));
assert.throws(()=>check({...p,x:6,distance:10},4));
