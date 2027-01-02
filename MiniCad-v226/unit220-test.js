const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const unit=require('vm').runInNewContext(s.slice(s.indexOf('function unit220('))+';unit220');
const owners=new Map([0,1,1,2].map((floor,id)=>[id,{floor,type:'Kolon'}]));
const nodes=[0,1,1,2,3].map((element,i)=>({element,xyzM:[0,0,i],dofs:[2*i+1,2*i+2]}));
assert.deepEqual([...unit(nodes,owners,10,1).F],[0,0,0,0,0,.5,0,.5,0,1]);
assert.throws(()=>unit(nodes.slice(0,-1),owners,10,0));
assert.throws(()=>unit(nodes,owners,10,2));
