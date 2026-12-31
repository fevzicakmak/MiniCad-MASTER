'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const calc=vm.runInNewContext(source.slice(source.indexOf('function moments173('))+';moments173');
const node={element:1,xyzM:[2,3,4],dofs:[1,2,3,4,5,6]};
const model={system90:{stations:[node],shellNodes:[]},mesh89:{b61:{loads:{loadVectors:{G:[1,2,-5,4,5,6],Q:[0,0,-2,0,0,1]}}}}};
function test(name,v){
 const a=[v,v.map(x=>-x),[0,0,0]].map(moment=>({moment}));
 const run=()=>calc(model,[{floor:0,ids:[1]}],name,a);
 assert.ok(run().ok);
 a[2].moment[2]=1;assert.ok(!run().ok);
}
test('G',[-19,19,7]);test('G+Q',[-25,23,8]);
node.dofs[5]=1;assert.throws(()=>test('G',[-19,19,7]));
