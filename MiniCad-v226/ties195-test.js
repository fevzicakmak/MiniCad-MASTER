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
const c=beam(3,-9,-8),d=beam(4,-9,-7),near=beam(5,-8.99999999999,-7);
const {pair:[g,gq]}=run(a,b,c,d,near);
assert.deepEqual(Array.from(g.peers,r=>r.beam.element),[3,4]);
assert.deepEqual(Array.from(gq.peers,r=>r.beam.element),[3]);
c.lines[0].peak.f.element=4;
assert.throws(()=>run(a,c));
const floors=require('vm').runInNewContext(src.slice(src.indexOf('function rank192('))+';floors192');
const spans=[1,2,3].map(id=>{
 const b=beam(id,0,0);
 b.lines=[];
 for(const key of ['My','Mz','Vy','Vz'])for(const side of ['min','max'])for(const row of beam(id,2,id).lines){
  Object.assign(row.peak,{key,side});
  row.cells[0]=key;row.cells[1]=side;
  b.lines.push(row);
 }
 return b;
});
const report=floors(spans,[{type:'Kiriş',floor:0,ids:[1,2,3]}],[{name:'Z'}]);
const rows=report.split('\n').filter(s=>s.includes(' | '));
assert.equal(rows.length,32);
for(const id of [1,2,3])assert.ok(rows.includes('1 · Z | '+id+' | My | max | G | 2 | kNm | 1'));
assert.match(report,/My max · Eşit.*#1.*#2.*#3/);
