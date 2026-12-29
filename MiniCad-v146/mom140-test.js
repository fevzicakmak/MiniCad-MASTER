'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const src = fs.readFileSync(__dirname + '/base68.js', 'utf8');
const start = src.indexOf('function mom140(');
assert.ok(start >= 0, 'mom140 eksik');
const moment = vm.runInNewContext(src.slice(start) + '\nmom140');

// Reactions 10 and 30 kN at offsets (4,-2) and (0,2) m give
// Mx = -20 + 60 and My = -40 + 0 kN·m. Reflect both axes as well.
for (const s of [1,-1]) {
 for (const [x,y] of [[0,0],[801.25,-409.5]]) {
  const t = {ok:true,center:{x,y},ex:s,ey:s,force:40};
  const a = {x:x+4*s,y:y-2*s,reactionKN:10};
  const b = {x,y:y+2*s,reactionKN:30};
  const r = moment(t,[a,b]);
  assert.deepEqual([r.mx,r.my,r.sumX,r.sumY,r.ok],[40*s,-40*s,40*s,-40*s,true]);
  assert.equal(moment({...t,ex:2*s},[a,b]).ok,false);
  assert.equal(moment({...t,ey:0},[a,b]).ok,false);
  assert.equal(moment({...t,force:39},[a,b]).ok,false);
  assert.throws(()=>moment(t,[a,{...b,reactionKN:NaN}]));
  assert.throws(()=>moment(t,[{...a,x:Infinity},b]));
  assert.throws(()=>moment({...t,ex:NaN},[a,b]));
 }
}
