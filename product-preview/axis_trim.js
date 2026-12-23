/* Axis trim: pure deterministic geometry proposal, not design or capacity verification.
   Coordinates in cm. Only cuts representable exactly in the saved element schema. */
const miniCadAxisTrim=(()=>{
 const EPS=1e-6,PARALLEL=1e-8,clone=x=>JSON.parse(JSON.stringify(x));
 const need=(v,m)=>{if(!v)throw Error(m)};
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],norm=v=>Math.hypot(...v),near=(a,b)=>norm(sub(a,b))<=EPS;
 const key=(k,i)=>k+':'+i;
 const refs=e=>[e.a,e.b,...(e.nodes||[]),...(e.boundary||[]).flatMap(r=>[r.a,r.b])].filter(Array.isArray);
 const poly=(m,e,f)=>isRadye(e)?e.nodes.map(n=>pt(n,m)):e.type==='Döşeme'?slabReferencePolygon(e,m,f):e.b?supportFootprint(e,m):rect(e,m);
 const supports=e=>!!e&&['Kolon','Kiriş','Perde','Temel'].includes(e.type);
 const clean=p=>p.filter((q,i)=>!i||!near(q,p[i-1])).filter((q,i,a)=>i!==a.length-1||!near(q,a[0]));
 function clip(p,n,d,sign){
  let q=[];
  for(let i=0;i<p.length;i++){
   let a=p[i],b=p[(i+1)%p.length],u=sign*(dot(n,a)-d),v=sign*(dot(n,b)-d),aIn=u>=-EPS,bIn=v>=-EPS;
   if(aIn)q.push(a.slice());
   if(aIn!==bIn){let t=u/(u-v);if(t>=0&&t<=1)q.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
  }
  return clean(q);
 }
 function convex(p){
  let sg=0;for(let i=0;i<p.length;i++){let a=sub(p[(i+1)%p.length],p[i]),b=sub(p[(i+2)%p.length],p[(i+1)%p.length]),c=cross(a,b);if(Math.abs(c)<=EPS*norm(a)*norm(b))continue;if(sg&&sg!==Math.sign(c))return false;sg=Math.sign(c)}return !!sg
 }
 function samePolygon(a,b){return a.length===b.length&&a.every(q=>b.some(p=>near(p,q)))&&b.every(q=>a.some(p=>near(p,q)))}
 function zRange(m,e,i){
  let g=Math.max(0,m.floors.findIndex(f=>f.ground===true)),z=Number(m.datum)||0;
  for(let j=g;j<i;j++)z+=m.floors[j].h;for(let j=i;j<g;j++)z-=m.floors[j].h;
  const f=m.floors[i],t=z+f.h;
  if(e.type==='Temel')return [z-e.thickness,z];
  if(e.type==='Kolon')return [z,t];
  if(e.type==='Perde')return [z,z+wallHeight(e,f)];
  if(e.type==='Parapet')return [t+(e.kot??0),t+(e.kot??0)+e.h];
  let top=t+(e.type==='Döşeme'?e.kot??0:0);return [top-e.h,top]
 }
 function checkDependencies(m,fi,e,oldPoly,nextPoly,removed,n,d,keep){
  const z=zRange(m,e,fi);need(z.every(Number.isFinite),'Eleman kotu geçersiz.');
  const strict=clip(oldPoly,n,d-keep*EPS*8,-keep);
  for(let j=0;j<m.floors.length;j++)for(const q of m.floors[j].e){
   if(q===e)continue;
   const title=m.floors[j].name+' / '+(q.name||q.id);
   if((q.boundary||[]).some(r=>r.kind==='beam'&&(r.id===e.id||(j===fi&&e.b&&r.a&&r.b&&((near(pt(r.a,m),pt(e.a,m))&&near(pt(r.b,m),pt(e.b,m)))||(near(pt(r.a,m),pt(e.b,m))&&near(pt(r.b,m),pt(e.a,m))))))))
    throw Error('Döşeme sınırı bu elemana bağlı: '+title+'. Önce sınırı düzenleyin.');
   const qz=zRange(m,q,j);need(qz.every(Number.isFinite),'Bağlı eleman kotu okunamadı: '+title);
   if(z[1]<qz[0]-EPS||qz[1]<z[0]-EPS)continue;
   const other=poly(m,q,m.floors[j]);need(polygonWorldValid(other),'Bağlı geometri okunamadı: '+title);
   // Trimming an upper/vertical element can retain its lower supporting footing:
   // its new footprint must remain completely supported and no support is edited.
   if(['Kolon','Perde'].includes(e.type)&&q.type==='Temel'&&Math.abs(z[0]-qz[1])<=EPS&&convex(other)&&nextPoly.every(p=>insideClosed(p,other)))continue;
   // Contacts at the exact cut boundary are retained. Contacts within the
   // removed side are not inferred/reconnected; connected elements are never moved.
   if(strict.length>=3&&touchPolygons(strict,other))throw Error('Kesilecek bölüm bağlı elemanı etkiliyor: '+title+'. Bağlantıyı elle çözün.');
   // Guard against numerical or tangent-only loss near the cutting plane.
   if(touchPolygons(oldPoly,other)&&!touchPolygons(nextPoly,other))throw Error('Geometrik temas kayboluyor: '+title+'. Bağlantıyı elle çözün.');
  }
 }
 // Existing grid indices and references in every floor are remapped together.
 // Only the active floor gains the exact supplemental axis, when necessary.
 function encode(m,fi,ax,points){
  const candidate=clone(m),all=axes(m),local=floorAxisKeys(m,m.floors[fi]),base=m.baseAxisKeys??all.map(a=>key(a.k,a.i)),inserted={x:[],y:[]},chosen=[];
  for(const p of points){
   need(Math.abs(dot([ax.nx,ax.ny],p)-ax.d)<=EPS,'Kesişim seçilen aks üzerinde değil.');
   const available=all.filter(a=>!(a.k===ax.k&&a.i===ax.i)&&Math.abs(a.nx*ax.ny-a.ny*ax.nx)>PARALLEL&&Math.abs(a.nx*p[0]+a.ny*p[1]-a.d)<=EPS/4)
    .sort((a,b)=>Number(local.has(key(b.k,b.i)))-Number(local.has(key(a.k,a.i))));
   if(available.length){chosen.push({kind:'axis',a:available[0]});continue}
   const k=Math.abs(ax.ny)>PARALLEL?'x':'y',v=p[k==='x'?0:1];
   if(![...m[k],...inserted[k]].some(x=>Math.abs(x-v)<=EPS/4))inserted[k].push(v);
   chosen.push({kind:'coord',k,v});
  }
  const maps={};for(const k of ['x','y']){candidate[k]=[...m[k],...inserted[k]].sort((a,b)=>a-b);need(candidate[k].length<=50,'Aks sınırı (50) aşılıyor: '+k);maps[k]=m[k].map(v=>candidate[k].indexOf(v))}
  const ix=(k,i)=>k==='o'?i:maps[k][i];
  const remap=n=>n[0]==='ob'?['ob',n[1],ix(n[1],n[2]),n[3],ix(n[3],n[4])]:[ix('x',n[0]),ix('y',n[1])];
  function keys(a){return [...new Set(a.map(v=>{let [k,i]=v.split(':');return key(k,ix(k,+i))}))]}
  candidate.baseAxisKeys=keys(base);
  if(candidate.outline)candidate.outline=candidate.outline.map(remap);
  candidate.floors.forEach((f,j)=>{f.axisKeys=keys(m.floors[j].axisKeys??base);for(let e of f.e){
   if(Array.isArray(e.a))e.a=remap(e.a);if(Array.isArray(e.b))e.b=remap(e.b);if(Array.isArray(e.nodes))e.nodes=e.nodes.map(remap);
   for(let r of e.boundary||[]){if(r.kind==='axis')r.i=ix(r.k,r.i);if(Array.isArray(r.a))r.a=remap(r.a);if(Array.isArray(r.b))r.b=remap(r.b)}
  }});
  const verify=(a,b)=>need(a.length===b.length&&a.every((n,i)=>near(pt(n,m),pt(b[i],candidate))),'Mevcut aks başvurusu değişti.');
  verify(m.outline||[],candidate.outline||[]);
  m.floors.forEach((f,j)=>f.e.forEach((e,i)=>verify(refs(e),refs(candidate.floors[j].e[i]))));
  const fixAx={k:ax.k,i:ix(ax.k,ax.i)},target=candidate.floors[fi];
  const nodes=chosen.map((q,j)=>{
   const a=fixAx,b=q.kind==='axis'?{k:q.a.k,i:ix(q.a.k,q.a.i)}:{k:q.k,i:candidate[q.k].findIndex(v=>Math.abs(v-q.v)<=EPS/4)};
   const n=a.k==='x'&&b.k==='y'?[a.i,b.i]:a.k==='y'&&b.k==='x'?[b.i,a.i]:['ob',a.k,a.i,b.k,b.i];
   need(near(pt(n,candidate),points[j]),'Kesim düğümü hassasiyeti korunamadı.');
   for(let v of [a,b])if(!target.axisKeys.includes(key(v.k,v.i)))target.axisKeys.push(key(v.k,v.i));return n
  });
  return {candidate,nodes,remap,inserted,axis:fixAx};
 }
 function plan(m,{floorIndex,elementId,axis,keep}={}){
  need(Number.isInteger(floorIndex)&&m.floors[floorIndex]&&[1,-1].includes(keep),'Aktif kat ve korunacak taraf gerekli.');
  let f=m.floors[floorIndex],found=f.e.filter(q=>q.id===elementId);need(found.length===1&&m.floors.flatMap(g=>g.e).filter(q=>q.id===elementId).length===1&&supports(found[0]),'Tekil kimlikli kolon, kiriş, perde veya temel seçin.');
  const e=found[0],ax=axisRef(axis?.k,axis?.i,m);
  need(ax&&floorAxisKeys(m,f).has(key(ax.k,ax.i)),'Yalnız aktif kattaki aks seçilebilir.');
  need(!(e.previewX||e.previewY),'Geçici taşıma tamamlandıktan sonra düzenleyin.');
  const n=[ax.nx,ax.ny],d=ax.d;need([n[0],n[1],d].every(Number.isFinite)&&Math.abs(norm(n)-1)<EPS,'Aks geometrisi geçersiz.');
  const oldPoly=poly(m,e,f);need(polygonWorldValid(oldPoly)&&convex(oldPoly),'Yalnız tek parça dışbükey kesit/sınır bu araçla kesilebilir.');
  const dist=oldPoly.map(q=>dot(n,q)-d);need(Math.min(...dist)<-EPS&&Math.max(...dist)>EPS,'Seçilen aks elemanın içinden geçmiyor; uzatma yapılmaz.');
  let nextPoly=clip(oldPoly,n,d,keep),removed=clip(oldPoly,n,d,-keep),delta={},wanted=[],newEndpoint=null,newRadye=null,mode;
  need(polygonWorldValid(nextPoly)&&polygonWorldValid(removed),'Kesim geçersiz veya sıfır alan bırakıyor.');
  if(isRadye(e)){
   need(convex(oldPoly),'İçbükey radye için Radye temeli düzenle aracını kullanın.');
   if(m.outline?.length&&samePolygon(oldPoly,m.outline.map(q=>pt(q,m))))throw Error('Radye mevcut kitle sınırı ile aynı. Kitle/radye bağını açıkça yönetmek için Kitleyi düzenle veya Radye temeli düzenle aracını kullanın.');
   mode='raft';
   // Retain original vertices; encode only actual new intersections.
   newRadye=nextPoly.map(p=>{let i=oldPoly.findIndex(q=>near(q,p));if(i>=0)return {old:e.nodes[i]};wanted.push(p);return {new:wanted.length-1}});
  }else if(e.b){
   const a=pt(e.a,m),b=pt(e.b,m),v=sub(b,a),l=norm(v);need(l>EPS,'Eleman boyu geçersiz.');
   const u=v.map(q=>q/l),perp=[-u[1],u[0]],along=dot(n,u),normal=dot(n,perp);
   if(Math.abs(Math.abs(along)-1)<=PARALLEL){
    need(Math.abs(normal)<=PARALLEL,'Eğik kesit ucu bu modelde temsil edilemiyor.');
    const t=(d-dot(n,a))/along;need(t>EPS&&t<l-EPS,'Kesim uçların arasında olmalı.');
    const p=[a[0]+u[0]*t,a[1]+u[1]*t];wanted=[p];newEndpoint=keep*along>0?'a':'b';mode='length';
   }else if(Math.abs(Math.abs(normal)-1)<=PARALLEL&&Math.abs(along)<=PARALLEL){
    const grip=e.beamGrip??e.w/2,lo=-grip,hi=e.w-grip,cut=(d-dot(n,a))/normal;
    let low=lo,high=hi;if(keep*normal>0)low=cut;else high=cut;
    need(low<=EPS&&high>=-EPS,'Kiriş/perde referans hattı kesit dışında kalamaz.');
    delta={w:high-low,beamGrip:Math.max(0,Math.min(high-low,-low))};mode='width';
   }else throw Error('Bu açıdaki kesim yamuk uç/kenar gerektiriyor; mevcut dikdörtgen kesitte güvenle temsil edilemez.');
  }else{
   const a=pt(e.a,m),r=(e.rot||0)*Math.PI/180,u=[Math.cos(r),Math.sin(r)],v=[-u[1],u[0]],nu=dot(n,u),nv=dot(n,v),anchor=e.anchor??4,gx=e.grabX??(anchor%3*e.w/2),gy=e.grabY??(Math.floor(anchor/3)*e.h/2);
   need([gx,gy,e.w,e.h].every(Number.isFinite),'Kesit ölçüleri geçersiz.');
   let lo=[-gx,-gy],hi=[e.w-gx,e.h-gy],i=Math.abs(nu)>=Math.abs(nv)?0:1,component=i===0?nu:nv,orthogonal=i===0?nv:nu;
   need(Math.abs(Math.abs(component)-1)<=PARALLEL&&Math.abs(orthogonal)<=PARALLEL,'Aks dikdörtgen kesit kenarına paralel olmalı.');
   let cut=(d-dot(n,a))/component;if(keep*component>0)lo[i]=cut;else hi[i]=cut;
   need(lo.every(x=>x<=EPS)&&hi.every(x=>x>=-EPS),'Mevcut referans düğümü kesit dışında kalamaz; önce düğümü düzenleyin.');
   delta={w:hi[0]-lo[0],h:hi[1]-lo[1],grabX:Math.max(0,Math.min(hi[0]-lo[0],-lo[0])),grabY:Math.max(0,Math.min(hi[1]-lo[1],-lo[1]))};mode='section';
  }
  checkDependencies(m,floorIndex,e,oldPoly,nextPoly,removed,n,d,keep);
  const out=encode(m,floorIndex,ax,wanted),target=out.candidate.floors[floorIndex].e[f.e.indexOf(e)];
  Object.assign(target,delta);
  if(newEndpoint)target[newEndpoint]=clone(out.nodes[0]);
  if(newRadye){target.nodes=newRadye.map(q=>q.old?out.remap(q.old):clone(out.nodes[q.new]));target.a=clone(target.nodes[0]);}
  const actual=poly(out.candidate,target,out.candidate.floors[floorIndex]);
  need(polygonWorldValid(actual)&&samePolygon(nextPoly,actual),'Kesimin yeni gerçek izi seçilen aksla eşleşmedi; işlem iptal.');
  return {model:out.candidate,elementId,floorIndex,oldPoly,nextPoly:actual,removed,axis:ax,keep,mode,addedAxes:out.inserted,
   before:{w:e.w,h:e.h,length:e.b?norm(sub(pt(e.b,m),pt(e.a,m))):null,area:areaOf(oldPoly)},
   after:{w:target.w,h:target.h,length:target.b?norm(sub(pt(target.b,out.candidate),pt(target.a,out.candidate))):null,area:areaOf(actual)}};
 }
 return {plan,supports};
})();
