/* Pure cm boundary editing; no structural capacity or design verification. */
const miniCadBoundaryEdit=(()=>{
 const EPS=1e-6,AXIS_EPS=1e-7,PARALLEL=1e-8;
 const need=(ok,msg)=>{if(!ok)throw Error(msg)},copy=x=>JSON.parse(JSON.stringify(x));
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],norm=v=>Math.hypot(...v),near=(a,b)=>norm(sub(a,b))<=AXIS_EPS;
 const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],next=(i,p)=>(i+1)%p.length;
 const area=p=>p.reduce((s,a,i)=>s+cross(sub(a,p[0]),sub(p[next(i,p)],p[0])),0)/2;
 function axis(m,k,i){
  need(['x','y','o'].includes(k)&&Number.isInteger(i)&&i>=0,'Aks başvurusu geçersiz');
  if(k==='o'){const a=m.oblique?.[i];need(a&&[a.nx,a.ny,a.d].every(Number.isFinite)&&Math.abs(Math.hypot(a.nx,a.ny)-1)<EPS,'Eğik aks geçersiz');return [a.nx,a.ny,a.d]}
  const d=m[k]?.[i];need(Number.isFinite(d),'Aks bulunamadı');return k==='x'?[1,0,d]:[0,1,d];
 }
 function intersection(a,b){const d=a[0]*b[1]-a[1]*b[0];need(Math.abs(d)>PARALLEL,'Komşu kenarlar/akslar paralel');const p=[(a[2]*b[1]-a[1]*b[2])/d,(a[0]*b[2]-a[2]*b[0])/d];need(p.every(Number.isFinite),'Kesişim sonlu değil');return p}
 function point(m,n){
  need(Array.isArray(n),'Düğüm başvurusu geçersiz');if(n[0]==='ob'){need(n.length===5,'Eğik düğüm geçersiz');return intersection(axis(m,n[1],n[2]),axis(m,n[3],n[4]))}
  need(n.length===2,'Düğüm başvurusu geçersiz');return [axis(m,'x',n[0])[2],axis(m,'y',n[1])[2]];
 }
 function world(m,nodes){need(Array.isArray(nodes),'Sınır köşeleri gerekli');return nodes.map(n=>point(m,n))}
 function on(p,a,b){const u=sub(b,a),v=sub(p,a),l=norm(u);return l>EPS&&Math.abs(cross(u,v))<=EPS*l&&dot(u,v)>=-EPS*l&&dot(u,v)<=l*l+EPS*l}
 function side(p,a,b){const u=sub(b,a),d=cross(u,sub(p,a))/norm(u);return Math.abs(d)<=EPS?0:Math.sign(d)}
 function intersects(a,b,c,d){return on(a,c,d)||on(b,c,d)||on(c,a,b)||on(d,a,b)||side(c,a,b)*side(d,a,b)<0&&side(a,c,d)*side(b,c,d)<0}
 function polygon(p){
  need(Array.isArray(p)&&p.length>=3&&p.length<=600&&p.every(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite)),'3–600 sonlu sınır köşesi gerekli');
  const edges=p.map((a,i)=>sub(p[next(i,p)],a));need(edges.every(v=>norm(v)>EPS),'Sıfır uzunluklu sınır kenarı');
  need(edges.every((v,i)=>{const w=edges[next(i,edges)];return Math.abs(cross(v,w))/(norm(v)*norm(w))>PARALLEL||dot(v,w)>0}),'Komşu sınır kenarları ters yönde çakışıyor');
  for(let i=0;i<p.length;i++)for(let j=i+2;j<p.length;j++)if(!(i===0&&j===p.length-1))need(!intersects(p[i],p[next(i,p)],p[j],p[next(j,p)]),'Sınır kendisiyle kesişiyor');
  const a=area(p);need(Number.isFinite(a)&&Math.abs(a)>EPS,'Sınır alanı geçersiz');return Math.sign(a);
 }
 function offsetPolygon(p,offsets){
  const orientation=polygon(p);need(Array.isArray(offsets)&&offsets.length===p.length&&offsets.every(Number.isFinite),'Her kenar için sonlu cm ofseti gerekli');
  // Translate computation near the origin to reduce rounding error.
  const origin=p[0],v=p.map(a=>sub(a,origin)),lines=v.map((a,i)=>{const [dx,dy]=sub(v[next(i,v)],a),l=Math.hypot(dx,dy),n=[orientation*dy/l,-orientation*dx/l];return [...n,dot(n,a)+offsets[i]]});
  const q=lines.map((line,i)=>{
   const j=(i+lines.length-1)%lines.length,previous=lines[j];let a;
   if(Math.abs(cross(previous,line))<=PARALLEL){
    // Same-direction collinear adjacent edges can share an offset. Keep the intermediate corner on that shifted line.
    need(Math.abs(offsets[j]-offsets[i])<=AXIS_EPS,'Aynı doğrultudaki komşu kenarlar eşit ofset gerektirir');a=[v[i][0]+line[0]*offsets[i],v[i][1]+line[1]*offsets[i]];
   }else a=intersection(previous,line);
   return [a[0]+origin[0],a[1]+origin[1]];
  });
  need(polygon(q)===orientation,'Ofset sınır yönünü ters çevirdi');
  for(let i=0;i<p.length;i++){
   const old=sub(p[next(i,p)],p[i]),now=sub(q[next(i,q)],q[i]),l=norm(old),n=lines[i].slice(0,2);
   need(dot(old,now)/l>EPS,'Ofset kenarı daralttı/ters çevirdi');
   need(Math.abs(dot(n,sub(q[i],p[i]))-offsets[i])<=EPS&&Math.abs(dot(n,sub(q[next(i,q)],p[next(i,p)]))-offsets[i])<=EPS,'Ofset doğruluğu korunamadı');
  }
  return q;
 }
 function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];if(on(p,a,b))return true;if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;
 }return yes}
 // Split a segment at every polygon-boundary crossing, including collinear overlaps.
 function segmentInside(a,b,p){
  if(!inside(a,p)||!inside(b,p))return false;
  const u=sub(b,a),l2=dot(u,u),ts=[0,1];if(l2<=EPS*EPS)return true;
  for(let i=0;i<p.length;i++){
   const c=p[i],d=p[next(i,p)],v=sub(d,c),w=sub(c,a),den=cross(u,v);
   if(Math.abs(den)>PARALLEL*norm(u)*norm(v)){const t=cross(w,v)/den,s=cross(w,u)/den;if(t>0&&t<1&&s>=-PARALLEL&&s<=1+PARALLEL)ts.push(t)}
   else for(const x of [c,d])if(on(x,a,b))ts.push(Math.max(0,Math.min(1,dot(sub(x,a),u)/l2)));
  }
  ts.sort((a,b)=>a-b);return ts.every((t,i)=>!i||inside(lerp(a,b,(t+ts[i-1])/2),p));
 }
 const contains=(poly,shape)=>shape.every((a,i)=>segmentInside(a,shape[next(i,shape)],poly));
 const overlaps=(a,b)=>a.some(p=>inside(p,b))||b.some(p=>inside(p,a))||a.some((p,i)=>b.some((q,j)=>intersects(p,a[next(i,a)],q,b[next(j,b)])));
 function footprint(m,e){
  const p=point(m,e.a);need(Number.isFinite(e.w)&&e.w>0,'Taşıyıcı kesit genişliği geçersiz');
  if(e.type==='Kolon'){
   need(Number.isFinite(e.h)&&e.h>0,'Kolon boyutu geçersiz');const a=e.anchor??4,l=-(e.grabX??((a%3)*e.w/2)),t=-(e.grabY??(Math.floor(a/3)*e.h/2)),r=(e.rot||0)*Math.PI/180;
   const shape=[[l,t],[l+e.w,t],[l+e.w,t+e.h],[l,t+e.h]].map(([x,y])=>[p[0]+x*Math.cos(r)-y*Math.sin(r)+(e.previewX||0),p[1]+x*Math.sin(r)+y*Math.cos(r)+(e.previewY||0)]);polygon(shape);return shape;
  }
  const b=point(m,e.b),v=sub(b,p),l=norm(v);need(l>EPS,'Perde boyu geçersiz');const n=[-v[1]/l,v[0]/l],g=e.beamGrip??e.w/2;
  need(Number.isFinite(g)&&g>=0&&g<=e.w,'Perde kesit konumu geçersiz');const q=(a,d)=>[a[0]+n[0]*d,a[1]+n[1]*d];return [q(p,-g),q(b,-g),q(b,e.w-g),q(p,e.w-g)];
 }
 function checkSupports(m,f,oldQ,newQ){
  // An enlargement covering all old ground cannot remove prior support area.
  if(contains(newQ,oldQ))return;
  for(const e of f.e)if(['Kolon','Perde'].includes(e.type)){
   const shape=footprint(m,e);if(overlaps(shape,oldQ))need(contains(newQ,shape),'Radye daraltması taşıyıcı izini dışarıda bırakıyor: '+(e.name||e.id));
  }
 }
 const radye=e=>e?.type==='Temel'&&e.kind==='radye';
 function sameCycle(old,other){
  if(old.length!==other.length)return null;const n=old.length;
  for(let start=0;start<n;start++)if(near(old[start],other[0]))for(const d of [1,-1]){const map=other.map((_,i)=>(start+d*i+n)%n);if(map.every((j,i)=>near(old[j],other[i])))return map}return null;
 }
 function apply(m,opts){
  const {kind,floorIndex,raftId,offsets,linkIdenticalRafts=false}=opts||{};
  need(m&&['x','y'].every(k=>Array.isArray(m[k])&&m[k].length>=2&&m[k].length<=50&&m[k].every((v,i)=>Number.isFinite(v)&&(!i||v>m[k][i-1])))&&Array.isArray(m.floors)&&m.floors.every(f=>Array.isArray(f.e)),'Proje aksları/katları geçersiz');
  need(['outline','raft'].includes(kind)&&Number.isInteger(floorIndex)&&m.floors[floorIndex]&&typeof linkIdenticalRafts==='boolean','Sınır türü veya kat seçimi geçersiz');
  const floor=m.floors[floorIndex],targets=floor.e.filter(e=>radye(e)&&e.id===raftId);
  if(kind==='raft')need(targets.length===1,'Tek bir radye seçin');
  const nodes=kind==='outline'?m.outline:targets[0].nodes,oldPoints=world(m,nodes),requested=offsetPolygon(oldPoints,offsets),candidate=copy(m),updatedRafts=[],updatedSlabRefs=[],addedAxes=[],affected=new Set([floorIndex]);
  // Collect needed coordinate axes before any remapping. An unchanged old corner retains its original node.
  const changed=requested.map((q,i)=>!near(q,oldPoints[i])),axisMap={},coordinates={};
  for(const [j,k] of ['x','y'].entries()){
   const all=m[k].slice(),inserted=[];
   for(let i=0;i<requested.length;i++)if(changed[i]){const v=requested[i][j];if(!all.some(x=>Math.abs(x-v)<=AXIS_EPS)){all.push(v);inserted.push(v)}}
   need(all.length<=50,'Aks sınırı (50) aşılıyor: '+k);all.sort((a,b)=>a-b);candidate[k]=all;axisMap[k]=m[k].map(x=>all.indexOf(x));coordinates[k]=requested.map(p=>all.findIndex(x=>Math.abs(x-p[j])<=AXIS_EPS));
   for(const value of inserted)addedAxes.push({k,i:all.indexOf(value),value});
  }
  const index=(k,i)=>{axis(m,k,i);return k==='o'?i:axisMap[k][i]};
  const remap=n=>n[0]==='ob'?['ob',n[1],index(n[1],n[2]),n[3],index(n[3],n[4])]:[index('x',n[0]),index('y',n[1])];
  function key(k,i){return k+':'+i}
  const allKeys=[...m.x.map((_,i)=>key('x',i)),...m.y.map((_,i)=>key('y',i)),...(m.oblique||[]).map((_,i)=>key('o',i))];
  function mapKeys(keys){need(Array.isArray(keys),'Kat aks listesi geçersiz');return [...new Set(keys.map(s=>{need(typeof s==='string'&&/^[xyo]:\d+$/.test(s),'Kat aks başvurusu geçersiz');const [k,i]=s.split(':');return key(k,index(k,+i))}))]}
  const oldBase=m.baseAxisKeys??allKeys;candidate.baseAxisKeys=mapKeys(oldBase);
  if(candidate.outline)candidate.outline=candidate.outline.map(remap);
  candidate.floors.forEach((f,i)=>{f.axisKeys=mapKeys(m.floors[i].axisKeys??oldBase);for(const e of f.e){
   if(Array.isArray(e.a))e.a=remap(e.a);if(Array.isArray(e.b))e.b=remap(e.b);if(Array.isArray(e.nodes))e.nodes=e.nodes.map(remap);
   for(const r of e.boundary||[]){if(r.kind==='axis')r.i=index(r.k,r.i);if(Array.isArray(r.a))r.a=remap(r.a);if(Array.isArray(r.b))r.b=remap(r.b)}
  }});
  const newNodes=requested.map((_,i)=>changed[i]?[coordinates.x[i],coordinates.y[i]]:remap(nodes[i])),newPoints=world(candidate,newNodes);
  polygon(newPoints);need(newPoints.every((q,i)=>near(q,requested[i])),'Yeni sınır düğümleri hassasiyeti korunamadı');
  const include=(i,n)=>{const keys=n[0]==='ob'?[key(n[1],n[2]),key(n[3],n[4])]:[key('x',n[0]),key('y',n[1])],list=candidate.floors[i].axisKeys;for(const k of keys)if(!list.includes(k))list.push(k)};
  const replaceRaft=(i,j,map)=>{
   const e=m.floors[i].e[j],r=candidate.floors[i].e[j],before=world(m,e.nodes),after=map.map(k=>newPoints[k]);
   checkSupports(m,m.floors[i],before,after);r.nodes=map.map(k=>copy(newNodes[k]));r.a=copy(r.nodes[0]);affected.add(i);updatedRafts.push({floorIndex:i,raftId:e.id});
  };
  if(kind==='raft')replaceRaft(floorIndex,floor.e.indexOf(targets[0]),nodes.map((_,i)=>i));
  else{
   candidate.outline=copy(newNodes);
   m.floors.forEach((f,i)=>f.e.forEach((e,j)=>{
    if(linkIdenticalRafts&&radye(e)){const p=world(m,e.nodes),map=sameCycle(oldPoints,p);if(map)replaceRaft(i,j,map)}
    (e.boundary||[]).forEach((r,k)=>{if(r.kind!=='outline')return;
     const [a,b]=world(m,[r.a,r.b]),matches=[];
     for(let t=0;t<oldPoints.length;t++){const u=next(t,oldPoints);if(near(a,oldPoints[t])&&near(b,oldPoints[u]))matches.push([t,u]);if(near(b,oldPoints[t])&&near(a,oldPoints[u]))matches.push([u,t])}
     need(matches.length===1,'Kitleye bağlı döşeme kenarı eşleştirilemedi: '+(e.name||e.id));
     const rr=candidate.floors[i].e[j].boundary[k];rr.a=copy(newNodes[matches[0][0]]);rr.b=copy(newNodes[matches[0][1]]);affected.add(i);updatedSlabRefs.push({floorIndex:i,slabId:e.id,refIndex:k});
    });
   }));
  }
  // Only explicitly affected floors receive new keys; other floor memberships
  // and existing element coordinates are retained.
  for(const i of affected)for(const n of newNodes)include(i,n);
  return {model:candidate,oldPoints,newPoints,updatedRafts,updatedSlabRefs,addedAxes};
 }
 return {world,offsetPolygon,apply};
})();
