const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const envelope=require('vm').runInNewContext(s.slice(s.indexOf('function envelope226('))+';envelope226');
const cases=new Map(['+X','−X','+Y','−Y'].map((d,i)=>{
 const m={reaction:[-7,7,3,2][i]};
 return [d,[{floor:1,ok:true,forces:[m,{reaction:[0,0,-7,7][i]}],moments:[m,m,m]}]];
}));
const report=require('vm').runInNewContext(s.slice(s.indexOf('function report227('))+';report227');
const rows=envelope(cases,1), run=()=>report(rows,[7],-3,[{name:'Z'},{name:'Üst'}]);
assert.throws(run);
rows[0].origin=[2,3,0];
for(const part of ['Üst → Z','-3 cm','XYZ (2, 3, 0) m','Kritik +X (-7 kN) / −X (7 kN)','+Y (3 kN·m) / −Y (2 kN·m)'])assert.ok(run().includes(part));
assert.ok(run().includes('−Y · Yük -7 kN · VY +7 kN · Fark 0 kN'));
rows[0].components[1].values[3].value=7.01;
assert.throws(run,/Taban kesme dengesi/);
