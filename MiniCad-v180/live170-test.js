'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const live=vm.runInNewContext(source.slice(source.indexOf('function live170('))+';live170');
const a={point:4,line:-7*3,surface:-2*5};
assert.equal(live(a,-27).line,-21);
for(const bad of [null,{}, {...a,point:NaN},{...a,line:Infinity},{...a,surface:-9}])assert.throws(()=>live(bad,-27));
assert.throws(()=>live(a,-26));
