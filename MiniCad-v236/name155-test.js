'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=src.indexOf('function name155(');
assert(start>=0,'name155 missing');
const name155=vm.runInNewContext(src.slice(start)+'\nname155');
const p={f:{name:'K1',id:'F2',label:'Kat 1'},key:'My',name:'G+Q',side:'max',distance:2.3456};
const base=name155(p);
assert.equal(base,'MiniCad-Kat_1-K1-F2-My-max-G+Q-2.3456m.txt');
for(const change of [{key:'Vz'},{name:'G'},{side:'min'},{distance:0},{f:{...p.f,id:'F3'}}]){
 assert.notEqual(name155({...p,...change}),base);
}
const safe=name155({...p,f:{label:'Kat/1:2',name:'K\\1?*',id:'F<2>|"'}});
assert.doesNotMatch(safe,/[\\/:?*<>|"\x00-\x1f]/);
assert.match(safe,/^MiniCad-.*\.txt$/);
for(const invalid of [{distance:NaN},{distance:Infinity},{distance:-1},{side:'sum'},{name:'Q'},{name:''}]){
 assert.throws(()=>name155({...p,...invalid}));
}
