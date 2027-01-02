const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const envelope=require('vm').runInNewContext(s.slice(s.indexOf('function envelope226('))+';envelope226');
const cases=new Map(['+X','−X','+Y','−Y'].map((d,i)=>{
 const m={reaction:[-7,7,3,2][i]};
 return [d,[{floor:1,ok:true,forces:[m,m],moments:[m,m,m]}]];
}));
const r=envelope(cases,1)[0].components[4];
assert.equal(r.min.value,-7);
assert.equal(r.max.value,7);
assert.deepEqual(Array.from(r.critical,x=>x.direction),['+X','−X']);
const row=cases.get('+X')[0];
for(const change of [{floor:2},{ok:false},{forces:[{reaction:NaN},{}]}]){
 cases.set('+X',[{...row,...change}]);assert.throws(()=>envelope(cases,1));
}
cases.delete('+X');assert.throws(()=>envelope(cases,1));
