/* MiniCad 2D birleşim çizgi temizliği.
 * Geometry-only visual derivation, not a change to the analytical model,
 * material quantity, member dimensions, joint rigidity or design approval.
 * All units are cm; tolerances are numerical, not code limits.
 */
const JOIN_EPS=1e-6,JOIN_AREA_EPS=1e-5;
let joinDrawingEnabled=true;
const joinDist=(a,b)=>Math.hypot(...sub2(a,b));
const joinPoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
const joinNear=(a,b)=>joinDist(a,b)<=JOIN_EPS;
function joinArea(p){
 if(p.length<3)return 0;
 let o=p[0];return p.reduce((v,a,i)=>v+segCross(sub2(a,o),sub2(p[(i+1)%p.length],o)),0)/2;
}
function joinClean(p){
 let q=[];for(let v of p)if(!q.length||!joinNear(q.at(-1),v))q.push(v);
 if(q.length>1&&joinNear(q[0],q.at(-1)))q.pop();
 let again=true;while(again&&q.length>3){again=false;for(let i=0;i<q.length;i++)if(onSeg2(q[i],q[(i+q.length-1)%q.length],q[(i+1)%q.length])){q.splice(i,1);again=true;break}}
 return q;
}
// Convex cutter intersection, only used to qualify positive-area overlaps.
function joinConvexIntersection(p,q){
 let out=p.slice();if(joinArea(q)<0)q=q.slice().reverse();
 for(let i=0;i<q.length&&out.length;i++){
  const a=q[i],b=q[(i+1)%q.length],v=sub2(b,a),l=Math.hypot(...v);if(l<=JOIN_EPS)return [];
  let src=out;out=[];
  const d=x=>segCross(v,sub2(x,a))/l;
  for(let j=0;j<src.length;j++){
   let x=src[j],y=src[(j+1)%src.length],s=d(x),t=d(y),u=s>=-JOIN_EPS,w=t>=-JOIN_EPS;
   if(u)out.push(x);
   if(u!==w&&Math.abs(s-t)>JOIN_EPS*1e-2)out.push(lerp2(x,y,Math.max(0,Math.min(1,s/(s-t)))));
  }
  out=joinClean(out);
 }
 return out;
}
// Independent convex-piece partition verifies the area removed by the
// boundary contour. It does not assign quantities to concrete elements.
function joinExpectedRemainder(p,cutters){
 let parts=[p];
 function half(poly,a,b,keepInside){
  const v=sub2(b,a),l=Math.hypot(...v),sign=keepInside?1:-1,out=[];
  if(l<=JOIN_EPS)return [];
  const d=x=>sign*segCross(v,sub2(x,a))/l;
  for(let i=0;i<poly.length;i++){
   let x=poly[i],y=poly[(i+1)%poly.length],s=d(x),t=d(y);
   if(s>=0)out.push(x);
   if((s>0&&t<0)||(s<0&&t>0))out.push(lerp2(x,y,s/(s-t)));
  }
  return joinClean(out);
 }
 for(let c of cutters){
  if(joinArea(c)<0)c=c.slice().reverse();
  let next=[];
  for(let part of parts){
   let left=part;
   for(let i=0;i<c.length&&left.length>=3;i++){
    let a=c[i],b=c[(i+1)%c.length],outside=half(left,a,b,false);
    if(outside.length>=3&&Math.abs(joinArea(outside))>JOIN_AREA_EPS)next.push(outside);
    left=half(left,a,b,true);
    if(next.length>128)return null;
   }
  }
  parts=next;
 }
 return parts.reduce((v,q)=>v+Math.abs(joinArea(q)),0);
}
// Boundary arrangement difference P minus the union of supports. A correct
// open-end contour may be concave. Multiple rings, holes, ambiguity, or an
// invalid/empty result are intentionally rejected rather than hidden.
function joinSubtractRing(p,cutters){
 if(!polygonWorldValid(p)||cutters.length>12||cutters.some(q=>!polygonWorldValid(q)))return null;
 const segs=[];
 for(let poly of [p,...cutters])for(let i=0;i<poly.length;i++)segs.push({a:poly[i],b:poly[(i+1)%poly.length],ts:[0,1]});
 const add=(s,t)=>{if(t>=-JOIN_EPS&&t<=1+JOIN_EPS)s.ts.push(Math.max(0,Math.min(1,t)))};
 for(let i=0;i<segs.length;i++)for(let j=i+1;j<segs.length;j++){
  let s=segs[i],r=segs[j],u=sub2(s.b,s.a),v=sub2(r.b,r.a),w=sub2(r.a,s.a),ul=Math.hypot(...u),vl=Math.hypot(...v),den=segCross(u,v);
  if(ul<=JOIN_EPS||vl<=JOIN_EPS)return null;
  if(Math.abs(den)>1e-10*ul*vl){
   let t=segCross(w,v)/den,k=segCross(w,u)/den;
   if(t>=-JOIN_EPS&&t<=1+JOIN_EPS&&k>=-JOIN_EPS&&k<=1+JOIN_EPS){add(s,t);add(r,k)}
  }else if(Math.abs(segCross(w,u))/ul<=JOIN_EPS){
   for(let x of [r.a,r.b])add(s,dot2(sub2(x,s.a),u)/dot2(u,u));
   for(let x of [s.a,s.b])add(r,dot2(sub2(x,r.a),v)/dot2(v,v));
  }
 }
 const verts=[],out=new Map(),incoming=new Map(),edges=new Map();
 function vertex(p){let id=verts.findIndex(q=>joinDist(p,q)<=JOIN_EPS*4);if(id>=0)return id;verts.push(p);return verts.length-1}
 const free=q=>inside(q,p)&&!cutters.some(c=>inside(q,c));
 for(let s of segs){
  let ts=s.ts.sort((a,b)=>a-b);
  for(let i=1;i<ts.length;i++){
   let a=lerp2(s.a,s.b,ts[i-1]),b=lerp2(s.a,s.b,ts[i]),u=sub2(b,a),l=Math.hypot(...u);
   if(l<=JOIN_EPS*4)continue;
   let c=lerp2(a,b,.5),eps=Math.min(.0001,l/100),n=[-u[1]/l*eps,u[0]/l*eps],left=free([c[0]+n[0],c[1]+n[1]]),right=free([c[0]-n[0],c[1]-n[1]]);
   if(left===right)continue;
   let x=vertex(left?a:b),y=vertex(left?b:a),k=x+':'+y;
   if(x===y||edges.has(k))continue;
   edges.set(k,[x,y]);
   let n1=out.get(x)||[];n1.push(y);out.set(x,n1);
   incoming.set(y,(incoming.get(y)||0)+1);
  }
 }
 if(edges.size<3||[...out].some(([k,v])=>v.length!==1||incoming.get(k)!==1)||!Array.from(incoming.keys()).every(k=>out.has(k)))return null;
 const start=edges.values().next().value[0],seen=new Set();let loop=[],u=start;
 while(!seen.has(u)){
  if(!out.has(u))return null;seen.add(u);loop.push(verts[u]);u=out.get(u)[0];
 }
 if(u!==start||seen.size!==edges.size)return null;
 loop=joinClean(loop);
 const a=joinArea(loop),before=Math.abs(joinArea(p));
 if(a<=JOIN_AREA_EPS||a>before+JOIN_AREA_EPS||!polygonWorldValid(loop)||loop.some(q=>!insideClosed(q,p)))return null;
 // The independent convex partition must reproduce the same free area.
 // Reject numerical or topological mismatches; never hide uncertain geometry.
 const expected=joinExpectedRemainder(p,cutters);
 if(expected===null||Math.abs(a-expected)>Math.max(1e-4,before*1e-9))return null;
 return loop;
}
function joinPointOnLine(p,r,strict=false){
 if(!r.b)return false;
 const u=sub2(r.b,r.a),l=Math.hypot(...u),v=sub2(p,r.a);if(l<=JOIN_EPS||Math.abs(segCross(u,v))/l>JOIN_EPS)return false;
 const d=dot2(v,u)/l;return strict?d>JOIN_EPS&&d<l-JOIN_EPS:d>=-JOIN_EPS&&d<=l+JOIN_EPS;
}
function joinRecord(e,m,f,i){
 if(!['Kolon','Kiriş','Perde'].includes(e.type))return null;
 const a=pt(e.a,m),b=e.type==='Kolon'?null:pt(e.b,m),p=e.type==='Kolon'?rect(e,m):supportFootprint(e,m),z=e.type==='Kolon'?[-f.h,0]:supportLevels(e,f);
 if(!joinPoint(a)||(b&&(!joinPoint(b)||joinNear(a,b)))||p.length!==4||!p.every(joinPoint)||!polygonWorldValid(p)||!z.every(Number.isFinite)||z[1]-z[0]<=JOIN_EPS)return null;
 return {e,i,a,b,p,z,bounds:bounds2(p),rank:e.type==='Kolon'?3:e.type==='Perde'?2:1,name:e.name||e.type};
}
function joinPair(a,b){
 if(Math.abs(a.z[1]-b.z[1])>JOIN_EPS)return {reason:'Üst kotlar farklı; izdüşüm çakışması elle incelenmeli.'};
 if(!a.b&&!b.b)return {reason:'Kolon-kolon çakışması; kesitler otomatik değiştirilmez.'};
 if(!a.b||!b.b){
  let support=a.b?b:a,target=a.b?a:b;
  if(![target.a,target.b].some(n=>joinNear(n,support.a)))return {reason:'Kolon ve hat elemanı ortak uç düğümüne bağlı değil.'};
  return {support,target};
 }
 const u=sub2(a.b,a.a),v=sub2(b.b,b.a),l=Math.hypot(...u),k=Math.hypot(...v);
 if(Math.abs(segCross(u,v))<=1e-10*l*k)return {reason:'Paralel veya üst üste eksenler; mükerrer/şaşırtılmış elemanı doğrulayın.'};
 const ae=[a.a,a.b].some(n=>joinPointOnLine(n,b)),be=[b.a,b.b].some(n=>joinPointOnLine(n,a));
 if(!ae&&!be)return {reason:'Ortak uç düğümü olmadan kesişen hatlar; otomatik birleşim uygulanmadı.'};
 if(a.rank!==b.rank){
  let support=a.rank>b.rank?a:b,target=support===a?b:a;
  if(!(target===a?ae:be))return {reason:'Farklı tipteki elemanların uç/mesnet yönü belirsiz.'};
  return {support,target};
 }
 // An uninterrupted reference line owns the junction in the drawing (T).
 if(ae!==be)return ae?{support:b,target:a}:{support:a,target:b};
 const at=[a.a,a.b].some(n=>joinPointOnLine(n,b,true)),bt=[b.a,b.b].some(n=>joinPointOnLine(n,a,true));
 if(at!==bt)return at?{support:b,target:a}:{support:a,target:b};
 // Equal-type common-end detail has no material assignment here. Width and
 // stable ID merely resolve which edge owns the overlapping ink.
 let order=(b.e.w-a.e.w)||String(a.e.id).localeCompare(String(b.e.id),'en');
 let support=order<=0?a:b,target=support===a?b:a;
 return {support,target};
}
function joinEndBound(target,support,overlap){
 const u=sub2(target.b,target.a),l=Math.hypot(...u);
 const ts=overlap.map(p=>dot2(sub2(p,target.a),u)/l);
 const at=Math.min(...ts)<=JOIN_EPS*4,bt=Math.max(...ts)>=l-JOIN_EPS*4;
 // A support must cut one end only. A through-intersection or entire span
 // disappearing is not inferred from the projected geometry.
 if(at===bt)return false;
 if(!support.b)return at?joinNear(target.a,support.a):joinNear(target.b,support.a);
 return at?joinPointOnLine(target.a,support):joinPointOnLine(target.b,support);
}
function joinDrawingFrame(m,f,enabled=joinDrawingEnabled){
 const corrected=new Map(),manual=[],changes=[];
 if(!enabled)return {corrected,manual,changes,enabled:false};
 const records=[],ids=new Map();
 for(let [i,e] of f.e.entries()){
  if(!['Kolon','Kiriş','Perde'].includes(e.type))continue;
  ids.set(e.id,(ids.get(e.id)||0)+1);
  try{let r=joinRecord(e,m,f,i);if(r)records.push(r);else manual.push({target:i,related:null,reason:'Birleşim için geçerli kesit izi/kot bulunamadı.'})}
  catch(_){manual.push({target:i,related:null,reason:'Birleşim için geometri okunamadı.'})}
 }
 const candidate=new Map(),blocked=new Set();
 const warn=(a,b,reason)=>{blocked.add(a);if(b)blocked.add(b);manual.push({target:a.i,related:b?.i??null,reason})};
 // Broad-phase sweep avoids checking pairs separated along X.
 records.sort((a,b)=>a.bounds[0]-b.bounds[0]||a.i-b.i);
 let checks=0;
 for(let i=0;i<records.length;i++)for(let j=i+1;j<records.length&&records[j].bounds[0]<records[i].bounds[2]-JOIN_EPS;j++){
  if(++checks>100000)return {corrected:new Map(),manual:[...manual,{target:null,related:null,reason:'Birleşim taraması kapsam sınırını aştı; ham çizim korunuyor.'}],changes:[],enabled:true};
  let a=records[i],b=records[j];
  if(!boxIntersects(a.bounds,b.bounds)||Math.min(a.z[1],b.z[1])-Math.max(a.z[0],b.z[0])<=JOIN_EPS)continue;
  let overlap=joinConvexIntersection(a.p,b.p);
  if(overlap.length<3||Math.abs(joinArea(overlap))<=JOIN_AREA_EPS)continue;
  if(!a.e.id||!b.e.id||ids.get(a.e.id)!==1||ids.get(b.e.id)!==1){warn(a,b,'Kimlik eksik veya tekrarlanıyor; çizgi birleşimi belirsiz.');continue}
  let choice=joinPair(a,b);
  if(choice.reason){warn(a,b,choice.reason);continue}
  const {support,target}=choice;
  if(!joinEndBound(target,support,overlap)||Math.abs(joinArea(overlap))>=Math.abs(joinArea(target.p))-JOIN_AREA_EPS){warn(a,b,'Kesişim yalnız bir uçta sınırlı değil; kesit çizimi korunuyor.');continue}
  let v=candidate.get(target)||[];v.push(support);candidate.set(target,v);
 }
 // No cyclic drawing ownership. Cycles would risk losing common projected
 // concrete area after raw support subtractors were reused by another edge.
 let visiting=new Set(),done=new Set(),cycle=new Set();
 function visit(r){
  if(visiting.has(r)){for(let v of visiting)cycle.add(v);return}
  if(done.has(r))return;visiting.add(r);for(let v of candidate.get(r)||[])visit(v);visiting.delete(r);done.add(r);
 }
 // The normal directed graph is shallow; avoid recursive risk on very large
 // connected floor groups and retain the raw drawing.
 if(candidate.size>400)return {corrected:new Map(),manual:[...manual,{target:null,related:null,reason:'Çok karmaşık birleşim grubu; ham çizim korunuyor.'}],changes:[],enabled:true};
 for(let r of candidate.keys())visit(r);
 for(let [r,supports] of candidate){
  if(cycle.has(r)){warn(r,null,'Döngüsel birleşim sahipliği; ham kesit çizimi korunuyor.');continue}
  // One ambiguous overlapping pair prevents visual repair of this member.
  if(blocked.has(r))continue;
  let poly=joinSubtractRing(r.p,supports.map(v=>v.p));
  if(!poly){warn(r,null,'Kırpılan çizgi kapalı tek kontur oluşturmadı; ham kesit korunuyor.');continue}
  const removed=Math.abs(joinArea(r.p))-Math.abs(joinArea(poly));
  if(removed<=JOIN_AREA_EPS)continue;
  corrected.set(r.e,poly);
  changes.push({target:r.i,supports:supports.map(v=>v.i),removedPlanAreaCm2:removed});
 }
 return {corrected,manual,changes,enabled:true};
}
function joinPlanShape(e,frame){return frame?.corrected.get(e)||shape(e)}
function joinReport(data,r,button){
 const ids=geoIdCounts(M);
 let count=0,manualCount=0;
 for(let floor of data.floorIndices){
  const f=M.floors[floor],p=joinDrawingFrame(M,f,true);count+=p.changes.length;manualCount+=p.manual.length;
  for(let item of p.manual){
   let e=f.e[item.target],other=f.e[item.related];
   data.issues.push({floor,sourceIndex:item.target,id:e?.id??null,name:e?.name??'',type:e?.type??'',code:'JOIN_GEOMETRY',text:item.reason+(other?' Karşı eleman: '+(other.name||other.type)+'.':''),kind:'manual',severity:'review',related:item.related,selectable:!!e&&!!e.id&&ids.get(e.id)===1});
  }
 }
 let row=make('div',undefined,r);row.className='reviewActions';
 let toggle=button(joinDrawingEnabled?'Birleşim çizgileri: otomatik · Hamı göster':'Birleşim çizgileri: ham · Temizle',()=>{joinDrawingEnabled=!joinDrawingEnabled;render();report()},row);
 toggle.id='joinDrawingToggle';toggle.setAttribute('aria-pressed',String(joinDrawingEnabled));
 let p=make('p',(joinDrawingEnabled?'Plan/Kalıp otomatik çizgi temizliği açık. ':'Ham kesit izleri gösteriliyor. ')+count+' eleman ucu çizimde temizlenebilir · '+manualCount+' birleşim elle inceleme. Yalnız 2B görünür kontur; aks, boyut, kot, 3B, analitik bağlantı ve beton metrajı değişmez. Yönetmelik/taşıyıcılık onayı değildir.',r);
 p.id='joinDrawingSummary';
}
