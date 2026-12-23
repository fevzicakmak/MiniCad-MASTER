// MiniCad — transactional beam-chain geometry planner (cm, reference planes).
// This is a drawing planner, not an engineering connection/capacity approval.
const miniCadBeamChain=(()=>{
 const EPS=1e-6,PARALLEL=1e-10,copy=x=>JSON.parse(JSON.stringify(x));
 const need=(v,m)=>{if(!v)throw Error(m)},sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0],norm=a=>Math.hypot(...a),finitePoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite),near=(a,b)=>norm(sub(a,b))<=EPS;
 const key=(k,i)=>k+':'+i;
 function axis(m,k,i){
  need(Number.isInteger(i)&&i>=0&&(k==='x'||k==='y'||k==='o'),'Geçersiz aks başvurusu.');
  const a=k==='o'?m.oblique?.[i]:m[k]?.[i],r=k==='x'?[1,0,a]:k==='y'?[0,1,a]:[a?.nx,a?.ny,a?.d];
  need(r.every(Number.isFinite),'Geçersiz aks koordinatı.');return r;
 }
 function intersection(a,b){
  let d=cross(a,b);need(Math.abs(d)>PARALLEL,'Paralel aksların kesişimi yok.');
  let p=[(a[2]*b[1]-b[2]*a[1])/d,(a[0]*b[2]-b[0]*a[2])/d];need(finitePoint(p),'Aks kesişimi geçersiz.');return p;
 }
 function point(m,n){
  need(Array.isArray(n),'Düğüm eksik.');
  if(n[0]==='ob'){need(n.length===5,'Eğik düğüm geçersiz.');return intersection(axis(m,n[1],n[2]),axis(m,n[3],n[4]))}
  need(n.length===2,'Düğüm geçersiz.');return [axis(m,'x',n[0])[2],axis(m,'y',n[1])[2]];
 }
 const nodeKeys=n=>n[0]==='ob'?[key(n[1],n[2]),key(n[3],n[4])]:[key('x',n[0]),key('y',n[1])];
 const allAxes=m=>['x','y','o'].flatMap(k=>(k==='o'?m.oblique||[]:m[k]).map((_,i)=>({k,i,line:axis(m,k,i)})));
 const references=e=>[e.a,e.b,...(e.nodes||[]),...(e.boundary||[]).flatMap(r=>[r.a,r.b])].filter(Array.isArray);
 function columnFootprint(m,e){
  let p=point(m,e.a),w=e.w,h=e.h,a=e.anchor??4,gx=e.grabX??(a%3*w/2),gy=e.grabY??(Math.floor(a/3)*h/2),r=(e.rot||0)*Math.PI/180;
  need([w,h,gx,gy,r].every(Number.isFinite)&&w>0&&h>0,'Kolon kesiti geçersiz.');
  need(!(e.previewX||e.previewY),'Geçici kolon taşıması tamamlanmalı.');
  return [[-gx,-gy],[w-gx,-gy],[w-gx,h-gy],[-gx,h-gy]].map(([x,y])=>[p[0]+x*Math.cos(r)-y*Math.sin(r),p[1]+x*Math.sin(r)+y*Math.cos(r)]);
 }
 // Positive-length interval of finite line in a CCW rectangular footprint.
 function columnInterval(a,u,length,poly){
  let lo=0,hi=length;
  for(let i=0;i<poly.length;i++){
   let p=poly[i],edge=sub(poly[(i+1)%poly.length],p),den=cross(edge,u)/norm(edge),offset=cross(edge,sub(a,p))/norm(edge);
   if(Math.abs(den)<=PARALLEL){if(offset< -EPS)return null;continue}
   let t=-offset/den;if(den>0)lo=Math.max(lo,t);else hi=Math.min(hi,t);
  }
  return hi-lo>EPS?[lo,hi]:null;
 }
 function plan(m,opts){
  const {floorIndex,start,end,dimensions,beamKind='auto',beamGrip,idFactory}=opts||{};
  need(m&&['x','y'].every(k=>Array.isArray(m[k])&&m[k].length>=2&&m[k].length<=50&&m[k].every((v,i)=>Number.isFinite(v)&&(!i||v>m[k][i-1])))&&Array.isArray(m.floors)&&m.floors.every(f=>Array.isArray(f.e)),'Proje aksları veya katları geçersiz.');
  need(Number.isInteger(floorIndex)&&m.floors[floorIndex]&&finitePoint(start)&&finitePoint(end),'Kat ve iki geçerli uç seçin.');
  const f=m.floors[floorIndex],d=dimensions||{};
  need(Number.isFinite(f.h)&&f.h>0&&[d.w,d.h,d.grid].every(Number.isFinite)&&d.w>0&&d.h>0&&d.grid>=.5&&d.grid<=100&&Number.isFinite(beamGrip)&&beamGrip>=0&&beamGrip<=d.w&&['auto','Normal','Konsol'].includes(beamKind)&&typeof idFactory==='function','Geçerli kiriş kesitini ve gridini girin.');
  const length=norm(sub(end,start));need(length>EPS,'Farklı ikinci uç seçin.');const u=sub(end,start).map(v=>v/length),at=t=>[start[0]+u[0]*t,start[1]+u[1]*t];
  const stations=[0,length],covered=[],columns=[],junctions=[];
  const clamp=t=>Math.max(0,Math.min(length,t));
  const add=t=>{if(t>=-EPS&&t<=length+EPS)stations.push(clamp(t))};
  for(const e of f.e){
   if(e.type==='Kolon'){
    const poly=columnFootprint(m,e),interval=columnInterval(start,u,length,poly);if(!interval)continue;
    columns.push({interval,name:e.name||e.id});
    // The endpoint is already the support station if the chosen line ends inside its footprint.
    if(interval[0]<=EPS||interval[1]>=length-EPS)continue;
    const p=point(m,e.a),v=sub(p,start),t=dot(v,u);
    const station=Math.abs(cross(u,v))<=EPS&&t>=interval[0]-EPS&&t<=interval[1]+EPS?t:(interval[0]+interval[1])/2;
    add(station);junctions.push({station,name:e.name||e.id,kind:'column'});
   }else if(e.type==='Kiriş'||e.type==='Perde'){
    if(e.type==='Perde'){
     const h=e.wallHeight??f.h;need(Number.isFinite(h)&&h>0,'Perde yüksekliği geçersiz.');
     if(h-f.h<=-d.h+EPS)continue; // no vertical overlap
    }
    const a=point(m,e.a),b=point(m,e.b),v=sub(b,a),l=norm(v);need(l>EPS,'Tekil/boş taşıyıcı çizgisi.');
    const q=sub(a,start),vUnit=v.map(z=>z/l),den=cross(u,vUnit);
    if(Math.abs(den)>PARALLEL){
     const t=cross(q,vUnit)/den,s=cross(q,u)/den;
     if(t>=-EPS&&t<=length+EPS&&s>=-EPS&&s<=l+EPS){add(t);junctions.push({station:clamp(t),name:e.name||e.id,kind:e.type})}
    }else if(Math.abs(cross(u,q))<=EPS&&Math.abs(cross(u,sub(b,start)))<=EPS){
     const ts=[dot(q,u),dot(sub(b,start),u)].sort((x,y)=>x-y),lo=Math.max(0,ts[0]),hi=Math.min(length,ts[1]);
     if(hi-lo>EPS){
      need(e.type==='Kiriş','Aynı doğrultu mevcut perde ile üst üste geliyor: '+(e.name||e.id));
      covered.push([lo,hi]);add(lo);add(hi);
     }else if(hi>=lo-EPS)add(lo);
    }
   }
  }
  for(let i=0;i<columns.length;i++)for(let j=i+1;j<columns.length;j++){
   let a=columns[i],b=columns[j];need(Math.min(a.interval[1],b.interval[1])-Math.max(a.interval[0],b.interval[0])<=EPS,'Çakışan kolon izleri, önce geometriyi düzeltin: '+a.name+' / '+b.name);
  }
  // A beam crossing within a column's footprint and the same beam's column station
  // may be represented by different axes. Do not create a microscopic extra member;
  // leave ambiguous different station geometry for explicit engineer review.
  for(const c of columns){
   const within=junctions.filter(j=>j.station>c.interval[0]+EPS&&j.station<c.interval[1]-EPS);
   if(within.some(j=>Math.abs(j.station-within[0].station)>EPS))throw Error('Kolon içindeki farklı birleşim istasyonları önce netleştirilmeli: '+c.name);
  }
  stations.sort((a,b)=>a-b);const ordered=[];
  for(const t of stations)if(!ordered.length||t-ordered.at(-1)>EPS)ordered.push(t);
  ordered[0]=0;ordered[ordered.length-1]=length;
  // No cuts at bare grid intersections; covered existing spans remain untouched.
  const spans=[];
  for(let i=1;i<ordered.length;i++){
   let lo=ordered[i-1],hi=ordered[i],mid=(lo+hi)/2;
   if(hi-lo>EPS&&!covered.some(r=>mid>r[0]-EPS&&mid<r[1]+EPS))spans.push([lo,hi]);
  }
  need(spans.length,'Seçilen hat zaten mevcut kirişlerle kaplı.');
  const candidate=copy(m),required=[...new Set(spans.flat())],oldAxes=allAxes(m),allKeys=oldAxes.map(a=>key(a.k,a.i)),baseKeys=m.baseAxisKeys??allKeys,localKeys=new Set([...(f.axisKeys??baseKeys),...f.e.flatMap(e=>references(e).flatMap(nodeKeys)),...f.e.flatMap(e=>(e.boundary||[]).filter(r=>r.kind==='axis').map(r=>key(r.k,r.i)))]);
  // Prefer existing local axis pairs; generate exact coordinate axes only for
  // junctions that cannot be represented already. Never round to a nearby grid.
  const existingNodes=new Map(),inserted={x:[],y:[]};
  for(const t of required){
   const p=at(t),matches=oldAxes.filter(a=>localKeys.has(key(a.k,a.i))&&Math.abs(dot(a.line,p)-a.line[2])<=EPS);
   let n=null;
   for(let i=0;!n&&i<matches.length;i++)for(let j=i+1;!n&&j<matches.length;j++){
    let a=matches[i],b=matches[j];if(Math.abs(cross(a.line,b.line))<=PARALLEL)continue;
    if(near(intersection(a.line,b.line),p))n=a.k==='x'&&b.k==='y'?[a.i,b.i]:['ob',a.k,a.i,b.k,b.i];
   }
   if(n){existingNodes.set(t,n);continue}
   for(const [i,k] of ['x','y'].entries())if(![...m[k],...inserted[k]].some(v=>Math.abs(v-p[i])<=EPS/4))inserted[k].push(p[i]);
  }
  const mapAxis={};
  for(const k of ['x','y']){
   candidate[k]=[...m[k],...inserted[k]].sort((a,b)=>a-b);need(candidate[k].length<=50,'Aks sınırı (50) aşılıyor: '+k);
   mapAxis[k]=m[k].map(v=>candidate[k].indexOf(v));
  }
  function idx(k,i){axis(m,k,i);return k==='o'?i:mapAxis[k][i]}
  const remap=n=>n[0]==='ob'?['ob',n[1],idx(n[1],n[2]),n[3],idx(n[3],n[4])]:[idx('x',n[0]),idx('y',n[1])];
  function mapKeys(keys){
   need(Array.isArray(keys),'Kat aks üyeliği geçersiz.');
   return [...new Set(keys.map(s=>{need(typeof s==='string'&&/^[xyo]:\d+$/.test(s),'Aks üyeliği geçersiz.');let [k,i]=s.split(':');return key(k,idx(k,+i))}))];
  }
  candidate.baseAxisKeys=mapKeys(baseKeys);
  if(Array.isArray(candidate.outline))candidate.outline=candidate.outline.map(remap);
  candidate.floors.forEach((floor,i)=>{
   floor.axisKeys=mapKeys(m.floors[i].axisKeys??baseKeys);
   for(const e of floor.e){
    if(Array.isArray(e.a))e.a=remap(e.a);if(Array.isArray(e.b))e.b=remap(e.b);if(Array.isArray(e.nodes))e.nodes=e.nodes.map(remap);
    for(const r of e.boundary||[]){if(r.kind==='axis')r.i=idx(r.k,r.i);if(Array.isArray(r.a))r.a=remap(r.a);if(Array.isArray(r.b))r.b=remap(r.b)}
   }
  });
  // Verify all old world coordinates, including slab/outline boundary references.
  const stable=(before,after)=>need(before.length===after.length&&before.every((n,i)=>near(point(m,n),point(candidate,after[i]))),'Mevcut eleman düğümleri değişti; işlem iptal.');
  stable(m.outline||[],candidate.outline||[]);
  m.floors.forEach((floor,i)=>floor.e.forEach((e,j)=>stable(references(e),references(candidate.floors[i].e[j]))));
  const target=candidate.floors[floorIndex],nodes=new Map();
  for(const t of required){
   const p=at(t),n=existingNodes.has(t)?remap(existingNodes.get(t)):['x','y'].map((k,i)=>candidate[k].findIndex(v=>Math.abs(v-p[i])<=EPS/4));
   need(near(point(candidate,n),p),'Yeni birleşim konumu korunamadı.');
   nodes.set(t,n);
   for(const k of nodeKeys(n))if(!target.axisKeys.includes(k))target.axisKeys.push(k);
  }
  const ids=new Set(candidate.floors.flatMap(x=>x.e.map(e=>e.id))),names=new Set(target.e.map(e=>e.name)),created=[];
  for(const [lo,hi] of spans){
   const id=idFactory();need(typeof id==='string'&&id&&!ids.has(id),'Yeni kiriş kimliği çakıştı; işlem iptal.');ids.add(id);
   let i=1;while(names.has('K'+i))i++;const name='K'+i;names.add(name);
   const e={id,type:'Kiriş',name,a:copy(nodes.get(lo)),b:copy(nodes.get(hi)),w:d.w,h:d.h,grid:d.grid,thickness:d.thickness??50,anchor:d.anchor??4,rot:d.rot??0,beamGrip};
   if(beamKind!=='auto')e.beamKind=beamKind;
   target.e.push(e);created.push(id);
  }
  return {model:candidate,created,spans:spans.map(pair=>pair.map(at)),addedAxes:inserted,skippedExisting:covered.length};
 }
 return {plan,point,columnFootprint};
})();
