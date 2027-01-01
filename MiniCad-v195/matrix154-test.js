'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=source.indexOf('function matrix154(');
assert.ok(start>=0);
const metrics80=['N','Vy','Vz','T','My','Mz'];
const matrix=vm.runInNewContext(source.slice(start)+'\nmatrix154',{metrics80});
const rows=sign=>Array.from({length:6},(_,i)=>{
 const g=sign*(i+1),q=sign*(3-2*i);
 return {g,q,delta:q-g};
});
const pair={values:rows(1),global:rows(-1)};
for(const global of [false,true]){
 const names=global?['Fx','Fy','Fz','Mx','My','Mz']:metrics80;
 const sign=global?-1:1;
 const actual=matrix(pair,global);
 assert.equal(actual.length,6);
 for(let i=0;i<6;i++){
  const nums=[i+1,3-2*i,2-3*i].map(v=>(v*sign).toFixed(4));
  assert.deepEqual(Array.from(actual[i]),[names[i],...nums,i<3?'kN':'kN·m']);
 }
 const field=global?'global':'values';
 for(const key of ['g','q','delta']){
  const bad=structuredClone(pair);
  bad[field][3][key]=NaN;
  assert.throws(()=>matrix(bad,global));
 }
 const bad=structuredClone(pair);
 bad[field][2].delta+=1;
 assert.throws(()=>matrix(bad,global));
 assert.throws(()=>matrix({...pair,[field]:pair[field].slice(1)},global));
 assert.throws(()=>matrix({...pair,[field]:undefined},global));
}
