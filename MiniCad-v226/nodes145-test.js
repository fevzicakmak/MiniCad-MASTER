'use strict';
const assert=require('node:assert/strict');
const src=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=src.indexOf('function nodes145(');
assert.ok(start>=0);
const project=require('node:vm').runInNewContext(src.slice(start)+'\nnodes145');
const stations=[
 {id:13,xyzM:[4.5,3,3]},
 {id:11,xyzM:[-1.5,-1,3]},
 {id:12,xyzM:[1.5,1,3]},
 {id:14,xyzM:[1.5,1,0]}
];
const frame=(from,to)=>({from,to,...Object.fromEntries([from,to].map((id,i)=>[i?'end80':'start80',stations.find(n=>n.id===id).xyzM.slice()]))});
const check=(f,expected)=>assert.deepEqual(JSON.parse(JSON.stringify(project(f,stations))),expected);
check(frame(11,12),[[-150,-100],[150,100]]);
check(frame(12,13),[[150,100],[450,300]]);
check(frame(13,12),[[450,300],[150,100]]);
check(frame(14,12),[[150,100],[150,100]]);
const f=frame(11,12);
assert.throws(()=>project(frame(11,11),stations));
assert.throws(()=>project(f,stations.concat(stations[2])));
assert.throws(()=>project(f,stations.filter(n=>n.id!==12)));
assert.throws(()=>project({...f,end80:[1.5,1,0]},stations));
assert.throws(()=>project({...f,start80:[-1.25,-1,3]},stations));
for(const x of [NaN,Infinity,-Infinity]){
 const xyzM=[x,1,3];
 assert.throws(()=>project({...f,end80:xyzM},stations.map(n=>n.id===12?{id:12,xyzM}:n)));
}
