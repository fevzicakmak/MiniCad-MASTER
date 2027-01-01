const assert=require('node:assert/strict'),src=require('fs').readFileSync('base68.js','utf8');
const {peak187,selection188}=require('vm').runInNewContext(src.slice(src.indexOf('function peak187('))+';({peak187,selection188})');
for(const end of [0,1])for(const key of ['g','q'])for(let j=0;j<6;j++){
 const values=Array.from({length:12},()=>({g:0,q:0}));
 values[6*end+j][key]=-9;
 const p=peak187([{values}],j);
 assert.deepEqual({...selection188(p,j)},{pick:end+1,component:j+1,load:key==='g'?'G':'G+Q'});
 values[6*end+(j+1)%6][key]=2;
 assert.throws(()=>selection188(p,j));
}
