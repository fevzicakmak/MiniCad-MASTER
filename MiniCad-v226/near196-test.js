const assert=require('node:assert/strict'),src=require('fs').readFileSync('base68.js','utf8');
const compare=require('vm').runInNewContext(src.slice(src.indexOf('function rank192('))+';change194');
const beam=(element,g,q,x=1)=>({element,title:'K1',floor:0,lines:[g,q].map((value,i)=>({
 cells:['My','min',i?'G+Q':'G',value,'kNm',i?x:1],
 peak:{key:'My',side:'min',name:i?'G+Q':'G',distance:i?x:1,value,f:{element}}
}))});
const run=(...rows)=>compare(rows,'My','min');
const [g,q]=run(beam(1,-9,0),beam(2,-9,5e-13),beam(3,-9+5e-12,2e-12),beam(4,-9+1e-11,0)).pair;
assert.deepEqual(Array.from(g.near,r=>r.beam.element),[3]);
assert.deepEqual(Array.from(q.near,r=>r.beam.element),[2]);
assert.equal(g.peers.length,1);
assert.equal(q.peers.length,1);
assert.equal(g.beam.element,1);
const report=run(beam(1,-7,1),beam(2,-7+1e-13,2)).text;
assert.match(report,/≈ G K1 \(#2\).*Δ=.*kNm/);
assert.ok(!report.includes('kiriş değişti'));
