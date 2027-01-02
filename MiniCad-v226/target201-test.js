const assert=require('node:assert/strict'),src=require('fs').readFileSync('base68.js','utf8');
const target=require('vm').runInNewContext(src.slice(src.indexOf('function target201('))+';target201');
const frames=['A','B','C'].map(element=>({frame:{element,type:element==='C'?'Kolon':'Kiriş',name:'X',from:1,to:2}}));
const row={beam:'B',id:'C',node:2,balance:{lower:1,upper:2}};
assert.equal(target(frames,row,'beam').entry,frames[1]);
for(const kind of ['beam','lower','upper'])assert.equal(target(frames,row,kind).pick,kind==='lower'?1:2);
assert.throws(()=>target([...frames,frames[1]],row,'beam'));
assert.throws(()=>target(frames,{...row,node:4},'beam'));
assert.throws(()=>target(frames,{...row,balance:{lower:1,upper:3}},'lower'));
