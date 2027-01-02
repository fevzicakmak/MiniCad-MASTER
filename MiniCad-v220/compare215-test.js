const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const compare=require('vm').runInNewContext(s.slice(s.indexOf('function compare215('))+';compare215');
const rows=(values,demand=20)=>[{name:'G',floor:1,ok:true,demand,boundary:{ok:true,groups:[{kind:'link',elements:values.map(([id,value])=>({floor:1,id,value}))}]}}];
const a=rows([[1,10],[2,10]]);
assert.equal(compare(a,rows([[2,13],[1,7]]))[0].delta,-3);
for(const b of [[],rows([[1,10],[1,10]]),rows([[1,10],[3,10]]),rows([[1,11],[2,10]],21)])assert.throws(()=>compare(a,b));
