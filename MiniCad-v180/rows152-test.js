'use strict';
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=src.indexOf('function same151(');
assert(start>=0&&src.indexOf('function rows152(')>start);
const rows=require('node:vm').runInNewContext(src.slice(start)+'\nrows152');
const beam={element:'e'};
function peaks({f,key,side}){
 return ['G','G+Q'].map((name,i)=>({
  f:{element:f.element,id:i+1},key,side,name,distance:1+3*i,x:1,
  value:side==='min'?-3-i:2+i,unit:key.startsWith('M')?'kN·m':'kN'
 }));
}
const actual=Array.from(rows(beam,peaks));
assert.equal(actual.length,16);
let n=0;
for(const key of ['My','Mz','Vy','Vz'])for(const side of ['min','max']){
 for(const p of peaks({f:beam,key,side})){
  const row=actual[n++];
  for(const k of ['key','side','name','value','unit','distance','x'])assert.equal(row[k],p[k]);
  assert.equal(row.f.id,p.f.id);
 }
}
for(const mutate of [
 pair=>pair.pop(),
 pair=>pair.forEach(p=>p.key='Vy'),
 pair=>pair[0].value=NaN,
 pair=>pair[1].value=-10,
 pair=>pair.reverse(),
 pair=>pair.forEach(p=>p.f.element='other')
]){
 assert.throws(()=>rows(beam,arg=>{
  const pair=peaks(arg);
  if(arg.key==='Mz'&&arg.side==='max')mutate(pair);
  return pair;
 }));
}
