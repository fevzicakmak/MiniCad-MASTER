'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start = source.indexOf('function group141(');
assert.ok(start>=0,'group141 missing');
const group = vm.runInNewContext(source.slice(start)+'\ngroup141');
const center = {x:2,y:-1};
function row(dof,x,y,area,from,to){
  const part = reactionKN=>({x,y,area,reactionKN,state:reactionKN?'COMPRESSION':'OPEN'});
  return {dof,g:part(from),q:part(to)};
}
const rows = [
  row(3,5,1,2,10,0), row(9,0,3,3,0,4),
  row(15,4,2,5,3,8), row(21,1,-3,1,7,4),
  row(27,0,0,4,0,0)
];
for(const input of [rows,[...rows].reverse()]){
  const result = group(input,center);
  const tuple = ({count,force,mx,my,area})=>[count,force,mx,my,area].map(v=>v===0?0:v);
  assert.deepEqual(tuple(result.opened),[1,-10,-20,30,-2]);
  assert.deepEqual(tuple(result.closed),[1,4,16,8,3]);
  assert.deepEqual(tuple(result.compressed),[2,2,21,-13,0]);
  assert.deepEqual(tuple(result.open),[1,0,0,0,0]);
}
assert.throws(()=>group([...rows,{...rows[0]}],center));
for(const coord of ['x','y']){
  const changed = {...rows[0],q:{...rows[0].q,[coord]:99}};
  assert.throws(()=>group([changed,...rows.slice(1)],center));
}
