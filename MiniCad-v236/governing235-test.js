const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const limits=require('vm').runInNewContext(s.slice(s.indexOf('function unit220('))+';limits234');
const owners=new Map(),nodes=[];
for(const [floor,ys] of [[1,[0,0,6]],[2,[0,6,6]]]){
 ys.forEach((y,j)=>{
  const element=nodes.length;
  owners.set(element,{floor,type:'Kolon'});
  nodes.push({element,xyzM:[j*5,y,3*floor]});
 });
}
const read=loads=>limits(nodes,owners,loads,0,[{},{name:'A'},{name:'B'}]).slice(-2).join('\n');
assert.equal(read([2,1]),'Alt sınır -200 cm · A (X yükü)\nÜst sınır 200 cm · B (X yükü)');
assert.equal(read([0,1]),'Alt sınır -400 cm · B (X yükü)\nÜst sınır 200 cm · B (X yükü)');
nodes.forEach(n=>n.xyzM[0]=n.xyzM[1]);
assert.equal(read([2,1]),'Alt sınır -200 cm · A (X yükü), A (Y yükü)\nÜst sınır 200 cm · B (X yükü), B (Y yükü)');
