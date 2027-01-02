const assert=require('node:assert/strict'),src=require('fs').readFileSync('base68.js','utf8');
const compare=require('vm').runInNewContext(src.slice(src.indexOf('function rank192('))+';change194');
const beam=(element,g,q,x=1)=>({element,title:'K1',floor:0,lines:[g,q].map((value,i)=>({
 cells:['My','min',i?'G+Q':'G',value,'kNm',i?x:1],
 peak:{key:'My',side:'min',name:i?'G+Q':'G',distance:i?x:1,value,f:{element}}
}))});
const run=(...rows)=>compare(rows,'My','min');
const a=beam(1,-9,-4),b=beam(2,-3,-8,2);
assert.match(run(a,b).text,/kiriş değişti.*#1.*#2/);
assert.match(run(b).text,/kesit değişti/);
assert.match(run(a).text,/kesit aynı/);
assert.match(run(a,beam(3,-9,-7)).text,/Eşit/);
assert.equal(run(a,{error:'eksik'}),null);
assert.throws(()=>run(beam(1,0,-2,NaN)));
assert.throws(()=>run(a,beam(3,-2,NaN)));
