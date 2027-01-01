const assert=require('node:assert/strict');
eval(require('fs').readFileSync('base68.js','utf8').split('\nfunction momentText127(').map((v,i)=>i?'function momentText127('+v:'').join('')+`
const plan={beams:[{name:'K1'},{name:'K2'}]};
const axis={rows:[{element:'B',value:-3.25},{element:'A',value:2.75}]};
assert.deepEqual(tags127(plan,axis,['A','B']).map(t=>t.text),['K1 +2.7500 kN·m','K2 -3.2500 kN·m']);
assert.equal(momentText127(-1e-11),'0');
assert.equal(momentText127(1e-6),'1.00e-6');
assert.throws(()=>momentText127(NaN));
assert.throws(()=>tags127(plan,axis,['X','B']));
`);
