'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const split=vm.runInNewContext(source.slice(source.indexOf('function split168('))+';split168');
const a={id:1,live:{point:0,line:0,surface:0},point:1,line:-8,surface:0,self:-25*0.3*0.6*4,extra:-2*4+1};
const check=rows=>split([{members:[{id:1,q:0,g:-25}]}],rows);
assert.equal(check([a])[0].members[0].extra,-7);
for(const rows of [[],[a,a],[{...a,self:NaN}],[{...a,extra:-6}],[a,{...a,id:2}]])assert.throws(()=>check(rows));
