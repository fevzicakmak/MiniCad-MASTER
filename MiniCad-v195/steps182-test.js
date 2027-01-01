const assert=require('node:assert/strict'),vm=require('vm'),src=require('fs').readFileSync('base68.js','utf8');
const rows=['G','G+Q'].map(name=>({name,ok:true,moments:{ok:true},raft174:{moments:{ok:true}},levels178:{rows:[1]}}));
let reports=0;
const run=vm.runInNewContext(src.slice(src.indexOf('const steps182='),src.indexOf('function show181('))+';static181',{
 spans189:()=>[],modal84:()=>1,gravity118:()=>({frames:[]}),foundation133:()=>({contacts:()=>[],totals:()=>[],balances:()=>rows}),
 summary172:()=>({ok:true}),soilReport133:()=>++reports});
const test=()=>run({},()=>true);
rows[1].ok=false;
assert.throws(test,e=>e.completed182.length===3&&e.message.includes('G+Q'));
rows[1].ok=true;
rows[0].levels178.rows=[];
assert.throws(test,e=>e.completed182.length===4);
assert.equal(reports,0);
rows[0].levels178.rows=[1];
assert.equal(test().completed.length,6);
