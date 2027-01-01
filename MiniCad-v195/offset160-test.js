'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const offset=vm.runInNewContext(source.slice(source.indexOf('function offset160('))+';offset160');
for(const [x,y,w,h,a,b] of [[150,100,390,220,0,0],[410,280,390,220,-36,-108],[-3,-5,300,60,19,35],[0,0,20,40,10,20]]){
 const delta=offset(x,y,w,h);
 assert.deepEqual([...delta],[a,b]);
 assert.deepEqual([...offset(x+a,y+b,w,h)],[0,0]);
}
