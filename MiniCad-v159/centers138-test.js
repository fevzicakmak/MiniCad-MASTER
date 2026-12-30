'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const src = require('node:fs').readFileSync(__dirname + '/base68.js','utf8');
const start = src.indexOf('function centers138(');
assert.ok(start >= 0);
const centers = vm.runInNewContext(src.slice(start) + '\ncenters138');
const project = ([x,y]) => [170 + 12*x, 120 - 12*y];
const a = {ok:true,force:120,x:-1.5,y:2.25};
const b = {ok:true,force:208,x:3,y:-2};
const read = (u,v) => Array.from(centers([u,v],project), p=>p && [p.px,p.py,p.load]);
assert.deepEqual(read(a,b),[[152,93,'G'],[206,144,'G+Q']]);
assert.deepEqual(read(a,{...a,force:201}),[[152,93,'G'],[152,93,'G+Q']]);
for (const patch of [{ok:false},{force:0},{x:NaN},{y:Infinity},{x:null}]) {
  assert.deepEqual(read({...a,...patch},b),[null,[206,144,'G+Q']]);
  assert.deepEqual(read(a,{...b,...patch}),[[152,93,'G'],null]);
}
assert.deepEqual(read({...a,force:0},{...b,ok:false}),[null,null]);
const shift=vm.runInNewContext(src.slice(start)+'\nshift138');
assert.match(shift([a,{...a,x:1.5,y:-1.75}]),/ΔX 3\.00000 · ΔY -4\.00000 · Uzaklık 5\.00000/);
assert.match(shift([a,a]),/Uzaklık 0\.00000/);
assert.match(shift([a,{...b,ok:false}]),/hesaplanamadı/);
