const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const unit=require('vm').runInNewContext(s.slice(s.indexOf('function unit220('))+';unit220');
const owners=new Map([0,1,1,2].map((floor,id)=>[id,{floor,type:'Kolon'}]));
const nodes=[0,1,1,2,3].map((element,i)=>({element,xyzM:[0,0,i],dofs:[2*i+1,2*i+2]}));
const run=values=>unit(nodes,owners,10,1,0,values);
assert.deepEqual([...run([3,7]).F],[0,0,0,0,0,1.5,0,1.5,0,7]);
assert.equal(run([0,3]).centers[0].sum,0);
for(const bad of [[0,0],[-1,3],[1],[1,NaN],[1,,],null])assert.throws(()=>run(bad));
