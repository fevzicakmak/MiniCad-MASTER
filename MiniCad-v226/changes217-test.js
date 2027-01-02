const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const changes=require('vm').runInNewContext(s.slice(s.indexOf('function changes217('))+';changes217');
const rows=(d,v)=>['G+Q','1.4G+1.6Q'].map(name=>({name,floor:1,demand:d,ok:true,boundary:{ok:true,groups:[{kind:'z',elements:v.map((value,id)=>({id,floor:1,value}))}]}}));
const a=rows(10,[5,5]),b=rows(12,[8,4]);
b[0].boundary.groups[0].elements.reverse();
assert.equal(changes(a,b,1)[0].parts[1].change,-1);
for(const bad of [a,[],b.concat(b),rows(12,[8,5]),rows(12,[12])])assert.throws(()=>changes(a,bad,1));
