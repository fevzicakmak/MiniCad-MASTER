const assert=require('node:assert/strict'),src=require('fs').readFileSync('minicad/index.html','utf8');
const improve=require('vm').runInNewContext(src.slice(src.indexOf('function meshImprove('),src.indexOf('function meshInterfaceAudit('))+';meshImprove',{
 MESH_EPS:1e-6,sub2:(a,b)=>a.map((v,i)=>v-b[i]),segCross:(a,b)=>a[0]*b[1]-a[1]*b[0]
});
for(const s of [10,100,1000]){
 const run=(d,protect=false)=>improve([[0,0],[s,0],[s,s+d],[0,s]],[[0,1,2],[0,2,3]],()=>protect);
 assert.equal(run(1e-6).flips,0);
 const q=run(s/2);
 assert.equal(q.flips,1);
 assert.ok(q.minAngle>q.before);
 assert.equal(run(s/2,true).flips,0);
}
