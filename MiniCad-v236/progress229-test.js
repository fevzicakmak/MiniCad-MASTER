const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const solve=require('vm').runInNewContext(s.slice(s.indexOf('function envelope226('))+';solve226',{setTimeout});
(async()=>{
 const m={reaction:1};
 for(let fail=0;fail<4;fail++){
  const seen=[];
  const model={lateral220:(axis,offset,loads,sign)=>[{floor:1,ok:seen.length!==fail+1,forces:[0,1].map(i=>({reaction:i===axis?-sign:0})),moments:[m,m,m]}]};
  await assert.rejects(solve(model,0,[1],()=>true,d=>seen.push(d)),e=>e.failed229===fail&&e.message.startsWith(seen[fail]));
  assert.deepEqual(seen,['+X','−X','+Y','−Y'].slice(0,fail+1));
 }
})();
