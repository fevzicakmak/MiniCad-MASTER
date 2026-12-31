'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=src.indexOf('function row153(');
assert.ok(start>=0,'row153 missing');
const row153=vm.runInNewContext(src.slice(start)+'\nrow153');
const p={key:'My',side:'min',name:'G',unit:'kN·m',value:-1.234567,distance:2.123456,x:1.123456,f:{id:2},xyz:[1,2,3]};
const row=['My','Min','G','-1.2346','kN·m','2.1235','2','1.1235'];
const result=row153(p,row);
for(const key of Object.keys(p))assert.deepEqual(result[key],p[key]);
assert.equal(result.label,'My -1.2346 kN·m');
const wrong=['Mz','Maks','G+Q','1.2346','kN','2.1236','3','1.1234'];
wrong.forEach((v,i)=>{
 const changed=row.slice();
 changed[i]=v;
 assert.throws(()=>row153(p,changed),'column '+i);
});
for(const xyz of [undefined,[1,2],[1,NaN,3]])assert.throws(()=>row153({...p,xyz},row));
