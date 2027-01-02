const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const solve=require('vm').runInNewContext(s.slice(s.indexOf('function envelope226('))+';solve226',{setTimeout:fn=>fn()});
(async()=>{
 const m={reaction:1};
 for(let stop=0;stop<4;stop++){
  let calls=0;
  const model={lateral220:(axis,offset,loads,sign)=>{calls++;return [{floor:1,ok:true,forces:[0,1].map(i=>({reaction:i===axis?-sign:0})),moments:[m,m,m]}]}};
  const control={};
  await assert.rejects(solve(model,0,[1],()=>true,(_,i)=>control.stopped=i===stop+1,control),e=>e.stopped230===stop&&e.failed229===undefined);
  assert.equal(calls,stop);
  assert.equal((await solve(model,0,[1],()=>true,()=>{},{})).length,1);
  assert.equal(calls,stop+4);
 }
})();
