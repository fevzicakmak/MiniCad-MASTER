const assert=require('node:assert/strict'),src=require('fs').readFileSync('base68.js','utf8');
const rank=require('vm').runInNewContext(src.slice(src.indexOf('function rank192('))+';rank192');
const beams=[-8,3,-8,2].map((v,id)=>({id,lines:['min','max'].map(side=>({peak:{side,key:'My',name:'G',value:v}}))}));
beams.push({error:'eksik'});
assert.deepEqual(Array.from(rank(beams,'My','min','G'),r=>r.beam.id),[0,2,3,1]);
assert.deepEqual(Array.from(rank(beams,'My','max','G'),r=>r.beam.id),[1,3,0,2]);
assert.throws(()=>rank(beams,'My','max','G+Q'));
assert.throws(()=>rank(beams,'My','max','Δ'));
