'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=src.indexOf('function values146(');
assert.ok(start>=0);
const recovery62mKeys=['N','Vy','Vz','T','My','Mz'];
const labels=vm.runInNewContext(src.slice(start)+'\nvalues146',{recovery62mKeys});
const values=Array.from({length:12},(_,i)=>{
 const g=i<6?i+1:4-i,q=2*g+0.125;
 return {g,q,delta:q-g};
});
for(const [j,name] of recovery62mKeys.entries()){
 const unit=j<3?'kN':'kN·m';
 for(const key of ['g','q','delta']){
  const expected=['A','B'].map((end,i)=>end+' · '+name+' '+values[j+6*i][key].toFixed(4)+' '+unit);
  assert.deepEqual(Array.from(labels(values,j,key)),expected);
  for(const index of [j,j+6]){
   const invalid=values.map(v=>({...v}));
   invalid[index][key]=NaN;
   assert.throws(()=>labels(invalid,j,key));
   delete invalid[index][key];
   assert.throws(()=>labels(invalid,j,key));
  }
 }
}
for(const j of [-1,6,1.5])assert.throws(()=>labels(values,j,'g'));
assert.throws(()=>labels(values,0,'other'));
assert.throws(()=>labels(values.slice(0,11),5,'q'));
