const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const check=require('vm').runInNewContext(s.slice(s.indexOf('function inputs228('))+';shear236');
for(const d of ['+X','−X','+Y','−Y']){
 const expected=d[0]==='+'?-8:8;
 for(const delta of [0,5e-7,-5e-7]){
  const row=check([3,0,5],d,expected+delta);
  assert.equal(row.applied,-expected);
  assert.ok(Math.abs(row.residual-delta)<1e-14);
 }
 for(const r of [NaN,Infinity,-expected,expected+1.1e-6,expected-1.1e-6])assert.throws(()=>check([3,5],d,r));
}
