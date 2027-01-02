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
for(const [code,name] of [['initial','Başlangıç değeri'],['manual','Elle girildi'],['draft','Taslaktan alındı'],[undefined,'Kaynak bilinmiyor']]){
 const text=report(rows,[7],-3,[{name:'Z'},{name:'Üst'}],['manual',code]);
 assert.ok(text.includes('Dışmerkezlik -3 cm · Elle girildi'));
 assert.ok(text.includes('Kat yükü 7 kN · '+name));
}
