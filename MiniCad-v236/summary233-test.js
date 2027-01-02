const assert=require('node:assert/strict'),s=require('fs').readFileSync('base68.js','utf8');
const summary=require('vm').runInNewContext(s.slice(s.indexOf('function inputs228('))+';summary233');
const read=a=>summary(a,-2.5,['Z','Üst','Çatı'].map(name=>({name})),['draft','initial','manual']);
assert.equal(read([.1,.2]).total,'Yön başına toplam yatay yük 0.3 kN');
assert.equal(read([0,2]).rows[0],'Üst → Z · Kat yükü 0 kN · Başlangıç değeri');
for(const a of [[1e308,1e308],[0,0],[1,-2],[NaN,1],[1]])assert.throws(()=>read(a));
