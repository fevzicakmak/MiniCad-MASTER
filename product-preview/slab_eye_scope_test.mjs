import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../v69j-vertical-review/index.html',import.meta.url),'utf8');
const source=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
const start=source.indexOf('const verticalWorkerSource69j='),end=source.indexOf('\n})();',start)+6;
const worker=new Function('document','Blob',source.slice(start,end)+';return verticalWorkerSource69j;')({currentScript:{textContent:source}},function(parts){return {code:parts.join('')}}).code;
const i=source.indexOf('function slabEyeInteriorMembers('),j=source.indexOf('\n',source.indexOf('function eyeAt(',i));
const ui=source.slice(i,j);
new Function('self','postMessage','assert',worker+'\n'+ui+`
 const k=(id,a,b,type='Kiriş')=>({id,name:id,type,a,b,w:30,h:60,beamGrip:15});
 const model={title:'Sentetik B2',x:[0,400,800,1200],y:[0,100,500,600],floors:[{name:'B2',h:300,ground:true,e:[]}]};
 const outer=[k('alt',[0,0],[3,0]),k('sag',[3,0],[3,3]),k('ust',[3,3],[0,3]),k('sol',[0,3],[0,0])];
 const full=[k('K1',[1,0],[1,3]),k('K2',[2,0],[2,3])];
 model.floors[0].e=[...outer,...full];M=validateProject(model);fi=0;tool='Seç';
 let eye=eyeAt([200,300]);assert.ok(eye);assert.equal(areaOf(eye.p),240000);
 assert.equal(slabEyeInteriorMembers(eye.p,M,F(),{h:15,kot:0}).length,0);
 const p=[[0,0],[1200,0],[1200,600],[0,600]];
 assert.equal(slabEyeInteriorMembers(p,M,F(),{h:15,kot:0}).length,2);
 F().e=[...outer,k('K1',[1,1],[1,2]),k('K2',[2,1],[2,2])];
 assert.equal(slabEyeInteriorMembers(p,M,F(),{h:15,kot:0}).length,2);
 eye=eyeAt([200,300]);assert.ok(!eye||areaOf(eye.p)<720000);if(eye)assert.equal(slabEyeInteriorMembers(eye.p,M,F(),{h:15,kot:0}).length,0);
 // The existing vertical members do not intersect a slab at a non-overlapping elevation.
 assert.equal(slabEyeInteriorMembers(p,M,F(),{h:15,kot:200}).length,0);
 console.log('Slab eyes: two complete/dangling internal barriers, no whole-span fallback, boundary and elevation distinction passed.');
`)({},()=>{},assert);
