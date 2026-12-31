'use strict';
const assert=require('node:assert/strict');
const source=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=source.indexOf('function same151(');
assert.ok(start>=0);
const same=require('node:vm').runInNewContext(source.slice(start)+'\nsame151');
const g={name:'G',key:'My',side:'min',distance:2,x:2,f:{id:1,element:'e'}};
const q={...g,name:'G+Q',f:{...g.f}};
assert.equal(same([g,q]),true);
assert.equal(same([g,{...q,distance:2.3,x:2.3}]),false);
assert.equal(same([g,{...q,x:0,f:{...q.f,id:2}}]),false);
assert.equal(same([g,{...q,f:{...q.f,id:2}}]),false);
assert.equal(same([g,{...q,x:1.7}]),false);
assert.equal(same([g,{...q,distance:3}]),false);
assert.throws(()=>same([q,g]));
for(const change of [{key:'Mz'},{side:'max'},{f:{...q.f,element:'other'}},{name:'G'},{distance:NaN},{distance:Infinity}]){
 assert.throws(()=>same([g,{...q,...change}]));
}
