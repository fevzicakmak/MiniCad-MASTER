'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(__dirname + '/base68.js', 'utf8');
const start = source.indexOf('function map134(');
assert.ok(start >= 0, 'map134 missing');
const project = vm.runInNewContext(source.slice(start) + '\nmap134');
const row = (dof, x, y, state='COMPRESSION', change='same') => ({dof, g:{x,y,state}, change});
function check(rows) {
 const points = project(rows);
 assert.equal(points.length, rows.length);
 const byId = new Map(points.map(p=>[p.dof,p]));
 for(const {dof} of rows){
  const {x,y} = byId.get(dof);
  assert.ok(Number.isFinite(x) && x>=0 && x<=360);
  assert.ok(Number.isFinite(y) && y>=0 && y<=260);
 }
 return rows.map(r=>byId.get(r.dof));
}
for (const [dx,dy] of [[1,10],[12,2],[3,3]]) {
 const [a,b,c,d] = check([
  row(3,-2,-1),row(6,-2+dx,-1,'COMPRESSION','opened'),
  row(9,-2,-1+dy,'OPEN','closed'),row(12,-2+dx,-1+dy,'OPEN')
 ]);
 assert.deepEqual([a,b,c,d].map(p=>p.kind),['compressed','opened','closed','open']);
 assert.ok(b.x>a.x && c.y<a.y);
 assert.equal(a.x,c.x);
 assert.equal(a.y,b.y);
 assert.equal(d.x,b.x);
 assert.equal(d.y,c.y);
 assert.ok(Math.abs((b.x-a.x)/dx-(a.y-c.y)/dy)<1e-9);
}
check([row(3,42,-17)]);
for(const v of [NaN,Infinity,-Infinity]) {
 assert.throws(()=>project([row(3,v,0)]));
 assert.throws(()=>project([row(3,0,v)]));
}
