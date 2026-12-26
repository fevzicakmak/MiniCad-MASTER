// Net beam sections at each elevation. Source nodes and analysis remain unchanged.
function physicalSolids(m,f,enabled=joinDrawingEnabled){
 const out=wallSolids(m,f,enabled);
 out.layers=new Map();
 if(!enabled)return out;
 const pc=window.polygonClipping,eps=1e-6;
 const beams=f.e.filter(e=>e.type==='Kiriş');
 if(!beams.length)return out;
 const prepared=wallSolids(m,f,true,true);
 const masks=[];
 for(const e of f.e){
  if(e.type==='Kolon')masks.push({poly:[rect(e,m)],top:f.h});
  if(e.type==='Perde')for(const poly of out.get(e)||[])masks.push({poly,top:wallHeight(e,f)});
 }
 out.fitted??=new Map();
 for(const {e,p,limit} of prepared){
  out.fitted.set(e,e);
  const warn=reason=>out.issues.push({target:f.e.indexOf(e),reason});
  try{
   let raw=[[p]];
   if(limit&&beamKind(e,m)!=='Konsol'){
    raw=pc.intersection(raw,[limit]);
    if(pc.difference([p],[limit]).length)warn('Kitle sınırında kırpıldı. Kirişin kalan genişliğini kontrol edin.');
   }
   const box=bounds2(p),bottom=f.h-e.h;
   const nearby=masks.filter(q=>q.top>bottom+eps&&boxIntersects(box,bounds2(q.poly[0])));
   const levels=[...new Set([bottom,f.h,...nearby.map(q=>q.top).filter(z=>z<f.h-eps)])].sort((a,b)=>a-b);
   const layers=[];
   for(let i=1;i<levels.length;i++){
    const low=levels[i-1],high=levels[i];
    const cuts=nearby.filter(q=>q.top>=high-eps).map(q=>q.poly);
    const pieces=raw.length&&cuts.length?pc.difference(raw,...cuts):raw;
    for(const piece of pieces){
     const ring=piece.map(joinClean);
     if(ring[0].length<3||Math.abs(signedArea(ring[0]))<eps)continue;
     layers.push({low,high,ring});
    }
   }
   const top=layers.filter(q=>q.high===f.h).map(q=>q.ring);
   out.layers.set(e,layers);out.set(e,top);
   if(!top.length)warn('Kiriş üst yüzünde net alan kalmadı. Uçları ve kitle sınırını kontrol edin.');
   if(top.length>1)warn('Kiriş birden çok parçaya ayrıldı. Mesnet sürekliliğini doğrulayın.');
   // Deeper beams take precedence. All beams share this floor's upper plane.
   for(const poly of raw)masks.push({poly,top:f.h});
  }catch(err){
   warn('Kiriş kesimi doğrulanamadı. '+err.message);out.set(e,[]);out.layers.set(e,[]);
  }
 }
 return out;
}
function physicalVolume(m,indices){
 const pc=window.polygonClipping,solids=[];
 let base=0;
 for(const [i,f] of m.floors.entries()){
  const z=base;base+=f.h;
  if(!indices.includes(i))continue;
  const net=physicalSolids(m,f,true);
  function add(low,high,ring){
   if(!(high>low)||!ring?.length||!polygonWorldValid(ring[0]))throw Error('Geçersiz beton konturu');
   solids.push({lo:z+low,hi:z+high,ring});
  }
  for(const e of f.e){
   switch(e.type){
    case 'Kiriş':{
     const slices=net.layers.get(e);
     if(!slices?.length)throw Error(e.name+' net kesiti boş');
     for(const q of slices)add(q.low,q.high,q.ring);
     break;
    }
    case 'Kolon':add(0,f.h,[rect(e,m)]);break;
    case 'Perde':
     if(!net.get(e)?.length)throw Error(e.name+' net kesiti boş');
     for(const r of net.get(e))add(0,wallHeight(e,f),r);break;
    case 'Temel':add(-e.thickness,0,[isRadye(e)?e.nodes.map(n=>pt(n,m)):rect(e,m)]);break;
    case 'Parapet':{const t=f.h+(e.kot??0);add(t,t+e.h,[supportFootprint(e,m)]);break}
    case 'Döşeme':{
     const t=f.h+(e.kot??0),g=slabClearGeometry(e,m,f);
     if(!g.ok)throw Error(e.name+' döşeme sınırı geçersiz');
     add(t-e.h,t,[g.p,...holes(e).map(h=>h.p)]);break;
    }
   }
  }
 }
 const levels=[...new Set(solids.flatMap(q=>[q.lo,q.hi]))].sort((a,b)=>a-b);
 let volume=0;
 for(let i=1;i<levels.length;i++){
  const low=levels[i-1],high=levels[i];
  const polys=solids.filter(q=>q.lo<=low&&q.hi>=high).map(q=>q.ring);
  if(!polys.length)continue;
  for(const [outer,...holes] of pc.union(...polys))
   volume+=(high-low)*(Math.abs(signedArea(outer))-holes.reduce((a,h)=>a+Math.abs(signedArea(h)),0));
 }
 return volume;
}
function beamQuantity(e){
 const net=physicalSolids(M,F(),true),layers=net.layers.get(e)||[];
 const volume=layers.reduce((v,{ring:[p,...holes],low,high})=>v+(high-low)*(Math.abs(signedArea(p))-holes.reduce((a,h)=>a+Math.abs(signedArea(h)),0)),0);
 const warnings=net.issues.filter(x=>F().e[x.target]===e).map(x=>x.reason);
 let total;
 try{total=(physicalVolume(M,[fi])/1e6).toFixed(3)+' m³'}catch(err){total='Doğrulanamadı. '+err.message}
 alert(e.name+' · '+beamKind(e)+'\n'+(layers.length?'Net kiriş hacmi '+(volume/1e6).toFixed(3)+' m³':'Hacim doğrulanamadı')+'\nAktif kat net beton hacmi '+total+'\nKolon, perde ve kiriş birleşimleri düşülür. Kat toplamında döşeme çakışmaları ayrıca bir kez sayılır.\n'+warnings.join('\n'));
}
