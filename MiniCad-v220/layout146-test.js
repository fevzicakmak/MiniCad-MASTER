const assert=require('node:assert/strict'),src=require('fs').readFileSync(__dirname+'/base68.js','utf8');
const layout=require('vm').runInNewContext(src.slice(src.indexOf('function layout146('))+';layout146');
for(const w of [280,390,768])for(const p of [[[5,3],[5,3]],[[w-1,299],[w-1,299]],[[130,140],[140,150]],[[70,80],[200,112]]]){
 const [a,b]=layout(p,[170,215],w,300,0);
 assert(a&&b);
 for(const v of [a,b])assert(v.x-v.half>=0&&v.x+v.half<=w&&v.y>=14&&v.y<=286);
 assert(Math.abs(a.y-b.y)>=27||Math.abs(a.x-b.x)>a.half+b.half);
 assert.equal(layout(p,[150,150],w,300,2)[0].i,1);
}
assert.equal(layout([[-5,50],[400,20]],[100,100],390,400,0).length,0);
