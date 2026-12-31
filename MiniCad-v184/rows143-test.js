'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start = source.indexOf('function group141(');
assert.ok(start>=0);
const rows143 = vm.runInNewContext(source.slice(start)+'\nrows143');
const center = {x:2,y:-1};
function spring(dof,kind,x,y,area,a,b){
 const at = reactionKN=>({x,y,area,reactionKN,state:reactionKN?'COMPRESSION':'OPEN'});
 return {dof,kind,row:{dof,g:at(a),q:at(b)}};
}
const visible = [
 spring(8,'opened',5,1,0.5,12,0),
 spring(2,'closed',1,-4,1.25,0,7),
 spring(9,'compressed',4,-3,2,14,11),
 spring(3,'open',0,2,3,0,0)
];
// Hand-calculated signed changes about (2,-1), in m², kN and kN·m.
const expected = [[8,-0.5,-12,-24,36],[2,1.25,7,-21,7],[9,0,-3,6,6],[3,0,0,0,0]];
const read = input=>Array.from(rows143(input,center),({dof,area,force,mx,my})=>
 [dof,area,force,mx,my].map(n=>n===0?0:n));
assert.deepEqual(read(visible),expected);
visible.forEach((p,i)=>assert.deepEqual(read([p]),[expected[i]]));
assert.throws(()=>rows143([],center));
