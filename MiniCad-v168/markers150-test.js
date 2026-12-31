'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('node:fs').readFileSync(__dirname+'/base68.js','utf8');
const start=src.indexOf('function layout146(');
assert(start>=0 && src.indexOf('function draw150(')>start);
const W=390,H=320,labels=[];
const noop=()=>{};
const ctx=new Proxy({
 measureText:text=>({width:text.length*7}),
 fillText:(text,x,y)=>labels.push({text,x,y,half:text.length*3.5+8})
},{get:(o,k)=>k in o?o[k]:noop});
const draw=vm.runInNewContext(src.slice(start)+'\ndraw150',{ctx,xy:p=>p,W,H,line:noop});
for(const [a,b] of [
 [[1,2,0],[1,2,0]],
 [[.05,.1,0],[3.8,3,0]],
 [[2,1.5,0],[2.01,1.5,0]]
]){
 labels.length=0;
 const peaks=[{xyz:a,label:'G · My 12.3456 kN·m'},{xyz:b,label:'G+Q · My 23.4567 kN·m'}];
 draw(peaks);
 assert.deepEqual(labels.map(t=>t.text).sort(),peaks.map(p=>p.label).sort());
 for(const {x,y,half} of labels){
  assert(x-half>=0&&x+half<=W&&y>=12&&y+12<=H,'Label clipped');
 }
 const [p,q]=labels;
 assert(Math.abs(p.y-q.y)>=24||Math.abs(p.x-q.x)>=p.half+q.half,'Overlapping peak labels');
}
