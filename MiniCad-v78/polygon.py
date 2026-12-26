edit("return [[l,t],[l+w,t],[l+w,t+d],[l,t+d]].map","return (e.cutProfile?e.cutProfile.map(([x,y])=>[l+x*w,t+y*d]):[[l,t],[l+w,t],[l+w,t+d],[l,t+d]]).map")
edit("const shape=[[l,t],[l+e.w", "const shape=e.cutProfile?rect(e,m):[[l,t],[l+e.w")
edit("function columnFootprint(m,e){","function columnFootprint(m,e){if(e.cutProfile)return rect(e,m);")
edit("let p=rect(e)[0],r=", "let p=rect({...e,cutProfile:null})[0],r=")
edit("base=rect(o)[0]", "base=rect({...o,cutProfile:null})[0]")
edit("function drawColumnGrid(e){", """function drawColumnGrid(e){
 if(!e.cutProfile)return columnGridLines(e);
 ctx.save();ctx.beginPath();
 rect(e).map(xy).forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));
 ctx.closePath();ctx.clip();columnGridLines(e);ctx.restore();
}
function columnGridLines(e){""")
edit("need(Math.abs(Math.abs(component)-1)<=PARALLEL", """if(e.type==='Kolon'&&(e.cutProfile||Math.abs(orthogonal)>PARALLEL)){
    let origin=a;
    if(keep*(dot(n,a)-d)<-EPS){
     const edge=nextPoly.filter(q=>Math.abs(dot(n,q)-d)<=EPS);
     need(edge.length>=2,'Kesim kenarı bulunamadı.');
     origin=edge[0].map((x,j)=>(x+edge.at(-1)[j])/2);
     wanted=[origin];newEndpoint='a';
    }
    const local=nextPoly.map(q=>[dot(sub(q,origin),u),dot(sub(q,origin),v)]);
    const bounds=[0,1].map(j=>local.map(q=>q[j]));
    const [x,y]=bounds.map(b=>Math.min(...b));
    const w=Math.max(...bounds[0])-x,h=Math.max(...bounds[1])-y;
    need(w>EPS&&h>EPS,'Kesit çok küçük.');
    delta={w,h,grabX:Math.max(0,-x),grabY:Math.max(0,-y),
     cutProfile:local.map(([px,py])=>[(px-x)/w,(py-y)/h])};
    mode='polygon';
   }else{
   need(Math.abs(Math.abs(component)-1)<=PARALLEL""")
edit("mode='section';","mode='section';}")
edit("stat.textContent=(result.mode==='length'?", """stat.textContent=result.mode==='polygon'?
   'Çokgen kolon · '+a.area.toFixed(2)+' cm² kalacak. Yalnız çizim için. Statik analiz desteklenmiyor.':
   (result.mode==='length'?""")
edit("function validateProject(m,skipOpeningGeometry=false){","""function validateProject(m,skipOpeningGeometry=false){
 for(const f of m.floors)for(const e of f.e)if(e.cutProfile){
  if(e.type!=='Kolon'||!Array.isArray(e.cutProfile)||!e.cutProfile.every(q=>Array.isArray(q)&&q.length===2&&q.every(x=>Number.isFinite(x)&&x>=0&&x<=1))||!polygonWorldValid(rect(e,m)))throw Error('Geçersiz çokgen kolon.');
 }
""")
edit("function openAxisTrim(elementId,pickedAxis){","""document.addEventListener('click',ev=>{
 if(ev.target.closest('#amOpen,#engOpen,#controlOpen')&&M.floors.some(f=>f.e.some(e=>e.cutProfile))){
  ev.stopImmediatePropagation();alert('Çokgen kolonlar yalnız çizim için destekleniyor. Dikdörtgen kesit hesabı kullanılamaz.');
 }
},true);
function openAxisTrim(elementId,pickedAxis){""")
