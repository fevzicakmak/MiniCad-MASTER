const assert=require('node:assert/strict'),src=require('fs').readFileSync('base68.js','utf8');
const {forces207,pair207}=require('vm').runInNewContext(src.slice(src.indexOf('function forces207('))+';({forces207,pair207})');
const k={stations:[1,2].map(d=>({dofs:[0,0,d]})),constraints:[
 {kind:'continuity-column-column',terms:[{dof:1,coef:-1},{dof:2,coef:1}]},
 {kind:'other',terms:[{dof:1,coef:.5}]}]};
const run=(x,y)=>pair207(forces207(k,[x,y],[-40,-6]),1,2);
assert.equal(run(37,-40).u.direct,40);
assert.ok(run(37,-40).ok);
assert.equal(run(38,-41).ok,false);
assert.ok(run(NaN,-40).error);
assert.ok(pair207(null,1,2).error);
k.constraints[0].terms[1].coef=-1;
assert.equal(run(37,40).ok,false);
