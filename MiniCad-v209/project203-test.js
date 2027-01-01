const assert=require('node:assert/strict'),src=require('fs').readFileSync('base68.js','utf8');
const run=require('vm').runInNewContext(src.slice(src.indexOf('function project203('))+';project203');
const e=[{type:'Kolon',id:'a'},{type:'Kiriş',id:'b',h:60}];
const m={datum:25,floors:[{h:300,e},{ground:true,h:320,e},{h:280,e}]};
function test(i,z,id='b'){
 const part={id:i+':1:'+id,geometry:{z}};
 run(m,[{id:i+':0:a',parts:[part]}]);
 return part.project;
}
assert.ok(test(0,[-2.75,-.05,.25]).ok);
assert.ok(test(2,[3.45,5.95,6.25]).ok);
assert.equal(test(2,[3.46,5.96,6.26]).ok,false);
assert.equal(test(1,[.25,3.15,3.45],'wrong').ok,undefined);
