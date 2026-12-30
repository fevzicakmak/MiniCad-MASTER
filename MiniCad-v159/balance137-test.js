'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(__dirname+'/base68.js','utf8');
const start = source.indexOf('function pressure135(');
assert.ok(start >= 0);
const balance = vm.runInNewContext(source.slice(start)+'\nbalance137');
function spring(dof,area,x,y,reactionKN){
 return {dof,area,x,y,reactionKN,pressureKPa:reactionKN/area,state:reactionKN?'COMPRESSION':'OPEN'};
}
const a=spring(3,2,-3,4,10), b=spring(6,1,5,-4,30), c=spring(9,5,100,50,0);
const forces={load:-45,springs:40,constraints:5};
for(const contacts of [[a,b,c],[c,b,a],[a,b]]){
 const r=balance(contacts,forces);
 // The open patch counts only toward gross area. Moments are 120 and -80 kN m.
 assert.deepEqual([r.area,r.active,r.force,r.x,r.y,r.residual,r.ok],
                  [contacts.length===3?8:3,3,40,3,-2,0,true]);
}
const z=balance([c],{load:0,springs:0,constraints:0});
assert.deepEqual([z.area,z.active,z.force,z.x,z.y],[5,0,0,null,null]);
assert.equal(balance([a,b],{...forces,load:-55}).ok,false);
// Solver totals balance, but do not agree with the sum of actual springs.
assert.equal(balance([a,b],{...forces,load:-46,springs:41}).ok,false);
for(const invalid of [[],[a,a],[{...a,area:0}],[{...a,x:NaN}],[{...a,pressureKPa:1}]]){
 assert.throws(()=>balance(invalid,forces));
}
assert.throws(()=>balance([a,b],{...forces,constraints:Infinity}));
