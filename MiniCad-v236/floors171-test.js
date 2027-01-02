'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const calc=vm.runInNewContext(source.slice(source.indexOf('function floors171('))+';floors171');
const m={id:1,self:-20,point:3,line:-4,surface:-2,live:{point:-1,line:2,surface:-6}};
const g={name:'G',rows:[{floor:0,value:-23}],types:[{floor:0,members:[m]}]};
const q={name:'G+Q',rows:[{floor:0,q:-5,value:-28}]};
assert.equal(JSON.stringify(calc([g,q])[0].parts),'[[-20,0],[3,-1],[-4,2],[-2,-6],[-23,-5]]');
for(const k of ['value','q','floor']){
 q.rows[0][k]++;assert.throws(()=>calc([g,q]));q.rows[0][k]--;
}
g.types.push(g.types[0]);assert.throws(()=>calc([g,q]));
