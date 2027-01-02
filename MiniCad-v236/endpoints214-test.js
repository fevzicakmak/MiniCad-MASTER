const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const cap=require('vm').runInNewContext(s.slice(s.indexOf('function cap214('))+';cap214');
const elements=['Perde','Kolon','Kolon'].map((type,key)=>({key,type,floor:1,z:[300,600]}));
const contacts=[1,2].map(b=>({kind:'vertical-overlap',a:0,b}));
const shellNodes=[0,1,2].map(i=>({element:0,xyzM:[i,i,6],dofs:[0,0,i+1]}));
const stations=[0,2].map((i,j)=>({element:j+1,xyzM:[i,i,6],dofs:[0,0,j+4]}));
const run=()=>cap({stations,shellNodes},{elements,contacts});
assert.equal(run().length,2);
stations[1].xyzM[2]-=.01;
assert.throws(run);
stations[1].xyzM=[1,1,6];
assert.throws(run);
stations[1].xyzM=[2,2,6];
elements[1].floor=0;
assert.throws(run);
// Two axial columns and two half-wall strips. Independent EA/L sharing vs
// constrained minimum energy, with the actual cap214 equation coefficients.
elements[1].floor=1;
const ties=run();
for(const E of [20e6,30e6]){
 const kc=30e6*.4*.4/3,kw=E*.25*2/3;
 for(const [i,t] of ties.entries()){
  const [wall,col]=t.terms;
  assert.equal(wall.dof,1+2*i);
  assert.equal(col.dof,4+i);
  const P=13.69;
  const lambda=(col.coef*P/kc)/(wall.coef**2/kw+col.coef**2/kc);
  const Rw=-wall.coef*lambda,Rc=P-col.coef*lambda;
  assert.ok(Math.abs(Rw-P*kw/(kw+kc))<1e-10);
  assert.ok(Math.abs(Rc+Rw-P)<1e-10);
 }
}
