const assert=require('node:assert/strict'),src=require('fs').readFileSync('base68.js','utf8');
const run=require('vm').runInNewContext(src.slice(src.indexOf('function column198('))+';column198');
const k={stations:[{id:1,element:'C',dofs:[1,2,3]}],constraints:['finite-area-column-translation','documented-timoshenko-collocation','other'].map((kind,i)=>({kind,terms:[{dof:3,coef:i===1?-1/12:1}]}))};
const r={frames:[{type:'Kolon',element:'C',from:1,axes:[[0,0,1]],localEndForces:[40]}],reaction197:[0,0,41]};
const [x]=run(k,r,[42,24,1]);
assert.equal(x.offset,-2);assert.equal(x.delta,1);assert.equal(x.other,1);
assert.throws(()=>run(k,r,[41,24,1]));
assert.equal(run(k,{...r,frames:[]},[]).length,0);
