const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const weights=require('vm').runInNewContext(s.slice(s.indexOf('function weights221('))+';weights221');
const nodes=[0,1,5,5].map(y=>({xyzM:[2,y,3]}));
for(const e of [-2.75,-.3,0,.25,2.25]){
 const w=weights(nodes,0,e);
 assert.ok(w.every(v=>v>=0)&&Math.abs(w.reduce((s,x)=>s+x,0)-1)<1e-12);
 assert.ok(Math.abs(w.reduce((s,x,i)=>s+x*nodes[i].xyzM[1],0)-2.75-e)<1e-12);
 assert.equal(w[2],w[3]);
}
for(const e of [NaN,2.26,-3])assert.throws(()=>weights(nodes,0,e));
assert.throws(()=>weights(nodes,1,.1));
