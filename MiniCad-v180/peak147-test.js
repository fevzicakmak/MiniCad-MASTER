'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=src.indexOf('function peak147(');
assert.ok(start>=0);
const metrics80=['N','Vy','Vz','T','My','Mz'];
const keys=['My','Mz','Vy','Vz'];
const parts=[0,1].map(i=>{
 const f={lengthM:i?4:3,id:i+1};
 const min={x:0.25,values:i?[0,-4,-8,0,-24,-9]:[0,-12,-7,0,-10,-17]};
 const max={x:1.75,values:i?[0,9,6,0,8,11]:[0,4,10,0,16,3]};
 return {f,offset:i?3:0,critical:Object.fromEntries(keys.map(k=>[k,{min,max}]))};
});
const chain={parts,joints:[{}],length:7};
function section119(f,x){
 const row=Object.values(parts[f.id-1].critical.My).find(s=>s.x===x);
 return {xyz:[x,1,0],values:row.values};
}
const peak=vm.runInNewContext(src.slice(start)+'\npeak147',{metrics80,section119,joint120:(c,i)=>({ok:!c.joints[i].failed})});
for(const [key,lo,hi] of [['My',-24,16],['Mz',-17,11],['Vy',-12,9],['Vz',-8,10]]){
 for(const [side,value,x] of [['min',lo,0.25],['max',hi,1.75]]){
  const p=peak(chain,key,side);
  const i=[-24,11,9,-8].includes(value)?1:0;
  assert.equal(p.f,parts[i].f);
  assert.equal(p.x,x);
  assert.equal(p.distance,(i?3:0)+x);
  assert.equal(p.value,value);
  assert.deepEqual(Array.from(p.xyz),[x,1,0]);
 }
}
assert.throws(()=>peak(chain,'N','max'));
assert.throws(()=>peak(chain,'My','abs'));
assert.throws(()=>peak({...chain,joints:[{failed:true}]},'My','max'));
parts[1].critical.My.min.x=4.01;
assert.throws(()=>peak(chain,'My','min'));
