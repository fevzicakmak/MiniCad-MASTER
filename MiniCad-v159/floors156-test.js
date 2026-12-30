'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=src.indexOf('function floors156(');
assert.ok(start>=0,'floors156 missing');
const floors=vm.runInNewContext(src.slice(start)+'\nfloors156');
const beam=(key,floor,name='K1')=>({key,floor,name,type:'Kiriş'});
const frame=(element,id)=>({element,id,name:'K1',type:'Kiriş'});
const elements=[beam('upper',2),{key:'column',type:'Kolon',name:'S1',floor:1},beam('lower',0),beam('missing',0,'K2')];
const frames=[frame('lower',3),frame('upper',2),{element:'column',id:4,type:'Kolon',name:'S1'},frame('lower',1)];
for(const list of [frames,[...frames].reverse()]){
 const result=floors(elements,list);
 assert.deepEqual(Array.from(result,r=>r.floor),[0,2]);
 const [lower,upper]=result;
 assert.equal(lower.beams.length,2);
 assert.equal(upper.beams.length,1);
 for(const [group,key,name,ids] of [[upper,'upper','K1',[2]],[lower,'lower','K1',[1,3]],[lower,'missing','K2',[]]]){
  const b=group.beams.find(r=>r.element===key);
  assert.ok(b,key);
  assert.equal(b.name,name);
  assert.deepEqual(Array.from(b.parts,f=>f.id).sort(),ids);
  assert.ok(b.parts.every(f=>f.element===key));
 }
}
assert.throws(()=>floors(elements,[...frames,frame('unknown',5)]));
assert.throws(()=>floors(elements,[...frames,frame('upper',3)]));
assert.throws(()=>floors(elements,[...frames,{...frames[0]}]));
