'use strict';
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=source.indexOf('function components148(');
assert.ok(start>=0,'components148 missing');
const components=require('node:vm').runInNewContext(source.slice(start)+'\ncomponents148',{
 metrics80:['N','Vy','Vz','T','My','Mz']
});
// Local x parallel to global Y, local y parallel to global -X.
const sample={xyz:[2,1,0],values:[1,2,-3,-4,5,6.12346],global:[-2,1,-3,-5,-4,6.12346]};
assert.deepEqual(Array.from(components(sample)),[
 'N | 1.0000 | Fx | -2.0000 | kN',
 'Vy | 2.0000 | Fy | 1.0000 | kN',
 'Vz | -3.0000 | Fz | -3.0000 | kN',
 'T | -4.0000 | Mx | -5.0000 | kN·m',
 'My | 5.0000 | My | -4.0000 | kN·m',
 'Mz | 6.1235 | Mz | 6.1235 | kN·m'
]);
for(const field of ['xyz','values','global']){
 const a=sample[field];
 for(const bad of [undefined,a.slice(1),[...a.slice(1),NaN],[Infinity,...a.slice(1)]]){
  assert.throws(()=>components({...sample,[field]:bad}));
 }
}
