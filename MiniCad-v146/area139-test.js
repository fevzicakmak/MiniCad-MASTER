'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(__dirname + '/base68.js','utf8');
const start = source.indexOf('function area139(');
assert.ok(start >= 0, 'area139 eksik');
const centroid = vm.runInNewContext(source.slice(start) + '\narea139');

function check(ring, area, x, y) {
 for (const [dx,dy] of [[0,0],[-12.75,37.125],[10000,-20000]]) {
  const points = ring.map(([a,b])=>[a+dx,b+dy]);
  for (const polygon of [points, [...points].reverse()]) {
   const got = centroid(polygon);
   for (const [key,expected] of Object.entries({area,x:x+dx,y:y+dy})) {
    assert.ok(Math.abs(got[key]-expected)<=1e-9, key+' '+got[key]+' ≠ '+expected);
   }
  }
 }
}
check([[0,0],[8,0],[8,3],[0,3]],24,4,1.5);
// The L consists of a 6×2 base and a 1×3 upper leg.
check([[0,0],[6,0],[6,2],[1,2],[1,5],[0,5]],15,(12*3+3*.5)/15,(12*1+3*3.5)/15);
for(const bad of [[],[[0,0],[1,1]],[[0,0],[1,1],[2,2]],[[1,1],[1,1],[1,1]]]) {
 assert.throws(()=>centroid(bad));
}
const eccentric=vm.runInNewContext(source.slice(start)+'\necc139');
const raft={element:'R',ring:[[0,0],[800,0],[800,300],[0,300]]};
const t={ok:true,area:24,x:1,y:5.5,force:100};
const calc=(patch={},f=raft)=>eccentric([f],[{element:'R'}],{...t,...patch});
const r=calc();
assert.deepEqual([r.ex,r.ey,r.e],[-3,4,5]);
for(const patch of [{ok:false},{area:20},{force:0}])assert.equal(calc(patch).e,undefined);
assert.equal(calc({}, {...raft,holes:[[]]}).e,undefined);
