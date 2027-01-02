const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const center=require('vm').runInNewContext(s.slice(s.indexOf('function center222('))+';center222');
const group=[[0,0,3],[6,0,3],[0,3,3]].map(xyzM=>({xyzM}));
assert.deepEqual([...center(group,[.25,.25,.5],0,.5).point],[1.5,1.5,3]);
assert.throws(()=>center(group,[.25,.25,.5],0,0));
assert.throws(()=>center(group,[.25,.25,.25],0,0));
