// Derived wall solids in cm. Keep editable reference nodes and widths intact.
function wallSolids(m,f,enabled=joinDrawingEnabled){
 const out=new Map(),issues=[];
 out.issues=issues;out.joints=[];
 if(!enabled)return out;
 const pc=window.polygonClipping,eps=1e-6;
 const walls=f.e.filter(e=>e.type==='Perde');
 if(!walls.length)return out;
 const rafts=f.e.filter(isRadye),nodes=m.outline?.length?m.outline:rafts.length===1?rafts[0].nodes:null;
 const limit=nodes?.map(n=>pt(n,m));
 const columns=f.e.filter(e=>e.type==='Kolon').map(e=>rect(e,m));
 const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
 const distance=(a,b)=>Math.hypot(...sub2(a,b));
 function meet(p,u,q,v){
  const det=cross(u,v);if(Math.abs(det)<1e-9)return null;
  const t=cross(sub2(q,p),v)/det;
  return [p[0]+t*u[0],p[1]+t*u[1]];
 }
 function fitted(e){
  if(!limit)return e;
  const a=pt(e.a,m),b=pt(e.b,m),line=sub2(b,a),len=distance(a,b);
  for(let i=0;i<limit.length;i++){
   const r=limit[i],s=limit[(i+1)%limit.length],edge=sub2(s,r);
   if(!len||Math.abs(cross(line,edge))>eps*len||Math.abs(cross(line,sub2(r,a)))>eps*len)continue;
   const at=p=>((p[0]-a[0])*line[0]+(p[1]-a[1])*line[1])/len;
   if(Math.min(len,Math.max(at(r),at(s)))-Math.max(0,Math.min(at(r),at(s)))<eps)continue;
   return {...e,beamGrip:(at(s)-at(r))*signedArea(limit)>0?0:e.w};
  }
  return e;
 }
 out.fitted=new Map(walls.map(e=>[e,fitted(e)]));
 const parts=walls.map(e=>({e,p:supportFootprint(out.fitted.get(e),m),h:wallHeight(e,f)}));
 const ends=[];
 for(const part of parts){
  const {e,p}=part;
  for(const reverse of [false,true]){
   const a=pt(reverse?e.b:e.a,m),b=pt(reverse?e.a:e.b,m),length=distance(a,b);
   ends.push({part,a,u:sub2(b,a).map(x=>x/length),length,side:reverse?[2,1]:[0,3]});
  }
 }
 // Mitre two free ends by intersecting the corresponding physical edges.
 for(const end of ends){
  const {part,a,u,side}=end;
  const contacts=columns.filter(p=>hitDistance(a,p)<eps);
  if(contacts.length){
   // A wall ends at a straight cap. Never add a triangular wall extension.
   for(const poly of contacts){
    const cap=side.map(k=>part.p[k]);
    const col=f.e.filter(e=>e.type==='Kolon')[columns.indexOf(poly)];
    if(!poly.some(q=>distance(q,a)<eps)||!cap.some(q=>distance(q,a)<eps))continue;
    const along=q=>(q[0]-a[0])*u[0]+(q[1]-a[1])*u[1];
    if(poly.some(q=>along(q)>eps)||cap.every(q=>hitDistance(q,poly)<eps))continue;
    out.joints.push({col,wall:part.e,cap,poly,limit,grip:out.fitted.get(part.e).beamGrip});
    issues.push({target:f.e.indexOf(part.e),related:f.e.indexOf(col),reason:'Perde ucu kolonla tam temas etmiyor. Çokgen kesiti inceleyin.'});
   }
   continue;
  }
  const neighbors=ends.filter(t=>t.part!==part&&distance(t.a,a)<eps);
  if(neighbors.length!==1)continue;
  const other=neighbors[0];
  if(other.done||Math.abs(cross(u,other.u))<1e-6||Math.abs(part.h-other.part.h)>eps)continue;
  const opposite=other.side.slice().reverse();
  const tips=side.map((k,j)=>meet(part.p[k],u,other.part.p[opposite[j]],other.u));
  const max=Math.min(3*Math.max(part.e.w,other.part.e.w),end.length*.8,other.length*.8);
  if(tips.some(q=>!q||distance(q,a)>max))continue;
  const left=part.p.slice(),right=other.part.p.slice();
  side.forEach((k,j)=>{left[k]=right[opposite[j]]=tips[j]});
  if([left,right].every(p=>polygonWorldValid(p)&&signedArea(p)>eps)){
   part.p=left;other.part.p=right;end.done=true;
  }
 }
 const occupied=[];
 for(const {e,p} of parts.sort((a,b)=>b.h-a.h)){
  const box=bounds2(p),touch=q=>boxIntersects(box,bounds2(q));
  try{
   let result=[[p]];
   if(limit)result=pc.intersection(result,[limit]);
   const masks=columns.filter(touch).map(q=>[q]).concat(occupied.filter(q=>touch(q[0])));
   if(result.length&&masks.length)result=pc.difference(result,...masks);
   const rings=result.map(poly=>poly.map(r=>joinClean(r))).filter(q=>q[0].length>=3&&Math.abs(signedArea(q[0]))>eps);
   if(!rings.length)throw Error('Kitle veya taşıyıcı kesimi sonrasında perde alanı kalmadı.');
   if(rings.length>1)issues.push({target:f.e.indexOf(e),reason:'Perde birden çok parçaya ayrıldı. Analitik sürekliliği kontrol edin.'});
   out.set(e,rings);occupied.push(...rings);
  }catch(err){issues.push({target:f.e.indexOf(e),reason:err.message});out.set(e,[])}
 }
 return out;
}
function wallHit(rings,point){
 return rings.some(([outer,...holes])=>inside(point,outer)&&!holes.some(h=>inside(point,h)));
}
function paintWall(e,shown,rings,items){
 const active=e.id===selected;
 if(!rings.length){
  const raw=beam(shown).map(xy);
  raw.forEach((q,i)=>line(q,raw[(i+1)%4],'#ff9069',2,[5,4]));
  label(e.name+' · Kesimi kontrol edin',raw[0],'#ff9069');return;
 }
 for(const [i,r] of rings.entries()){
  const [p,...holes]=r.map(ring=>ring.map(xy));
  ctx.save();ctx.beginPath();
  for(const ring of [p,...holes]){
   ring.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
  }
  ctx.fillStyle='#607f94';ctx.fill('evenodd');ctx.strokeStyle=active?'#5fffd5':'#91b3c5';ctx.lineWidth=active?2:1;ctx.stroke();
  ctx.clip('evenodd');
  if(tool==='Perde'||active)drawBeamGrid(shown);
  ctx.restore();
  const item={e,p,holes,area:false};
  if(!i){const b=bounds2(p);item.text=e.name+' · H='+wallHeight(e,F())+' cm';item.label=[(b[0]+b[2])/2,b[1]-6]}
  items.push(item);
 }
}
// Shared boundary length in the derived plan, not a load transfer check.
function wallColumnContact(pieces,column){
 let length=0;
 for(const ring of pieces.flat())for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],d=sub2(b,a),l=Math.hypot(...d);
  if(l<1e-6)continue;
  const project=q=>((q[0]-a[0])*d[0]+(q[1]-a[1])*d[1])/l;
  for(let j=0;j<column.length;j++){
   const r=column[j],s=column[(j+1)%column.length];
   if([r,s].some(q=>Math.abs(segCross(d,sub2(q,a)))>1e-6*l))continue;
   const x=project(r),y=project(s);
   length+=Math.max(0,Math.min(l,Math.max(x,y))-Math.max(0,Math.min(x,y)));
  }
 }
 return length;
}

function columnJointPlan(m,f,j){
 const {col,wall,cap,poly,limit,grip}=j,pc=polygonClipping;
 const points=poly.concat(cap).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 function half(list){
  const h=[];
  for(const p of list){
   while(h.length>1&&segCross(sub2(h.at(-1),h.at(-2)),sub2(p,h.at(-1)))<=1e-7)h.pop();
   h.push(p);
  }
  return h.slice(0,-1);
 }
 const hull=half(points).concat(half(points.slice().reverse()));
 const added=pc.difference([hull],[poly]);
 const area=parts=>parts.reduce((s,r)=>s+Math.abs(signedArea(r[0])),0);
 if(!polygonWorldValid(hull)||!added.length)throw Error('Kesit oluşturulamadı.');
 if(limit&&area(pc.difference(added,[limit]))>1e-5)throw Error('Ek kesit kitle dışına taşıyor.');
 const net=wallSolids(m,f,true);
 for(const q of f.e){
  if(q===col||q===wall)continue;
  const mask=q.type==='Kolon'?[[rect(q,m)]]:net.get(q);
  if(mask?.length&&area(pc.intersection(added,mask))>1e-5)throw Error('Yeni kesit '+q.name+' ile çakışıyor.');
 }
 const a=pt(col.a,m),angle=(col.rot||0)*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
 const coords=hull.map(p=>{const [x,y]=sub2(p,a);return [x*c+y*s,y*c-x*s]});
 const [x,y,X,Y]=bounds2(coords),w=X-x,h=Y-y;
 const delta={w,h,grabX:-x,grabY:-y,cutProfile:coords.map(([u,v])=>[(u-x)/w,(v-y)/h])};
 const model=clone(m),floor=model.floors[m.floors.indexOf(f)];
 const next=floor.e[f.e.indexOf(col)],target=floor.e[f.e.indexOf(wall)];
 Object.assign(next,delta);target.beamGrip=grip;
 validateProject(model);
 const profile=rect(next,model),pieces=wallSolids(model,floor,true).get(target);
 if(!pieces?.length||Math.abs(wallColumnContact(pieces,profile)-wall.w)>1e-5||
    area(pc.intersection([profile],[supportFootprint(target,model)]))>1e-5)
  throw Error('Tam genişlikte temas doğrulanamadı. Birleşimi elle düzenleyin.');
 return {model,hull,oldArea:Math.abs(signedArea(poly)),newArea:Math.abs(signedArea(hull))};
}
function jointWarning(net){
 let button=$('jointWarning');
 if(!button){
  button=make('button','',document.body);button.id='jointWarning';
  button.style.cssText='position:fixed;z-index:5;background:#ffda91;color:#30210d;border:1px solid #ab7625;padding:6px 10px;font-size:13px;border-radius:8px;min-height:34px';
 }
 const j=net?.joints?.find(q=>q.col.id===selected||q.wall.id===selected)||net?.joints?.[0];
 button.hidden=!j;if(!j)return;
 const box=cv.getBoundingClientRect();
 button.style.left=box.left+8+'px';button.style.top=box.top+8+'px';
 button.textContent='⚠ '+j.col.name+' / '+j.wall.name+' · Çokgen kesiti incele';
 button.onclick=()=>openJointReview(j);
}
function openJointReview(j){
 const key=JSON.stringify(M),index=fi;
 const {col,wall,poly}=j;
 mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;managerMode='axisTrim';
 const root=make('section',undefined,mgr);root.style.cssText='display:grid;gap:10px;padding:10px';
 make('h2',col.name+' / '+wall.name+' · Kolon kesiti',root);
 make('p','Perde ucu kolonla yalnızca bir noktada temas ediyor. '+col.name+' çokgen kolona dönüştürülecek. Ortak kenar '+wall.w+' cm olacak.',root);
 try{
  const plan=columnJointPlan(M,F(),j);
  const canvas=make('canvas',undefined,root);canvas.width=560;canvas.height=290;canvas.style.cssText='width:100%;background:#10202c';
  const ctx=canvas.getContext('2d'),[x,y,X,Y]=bounds2(plan.hull),k=Math.min(510/(X-x),240/(Y-y));
  function draw(points,fill,stroke){
   ctx.beginPath();points.forEach(([u,v],i)=>ctx[i?'lineTo':'moveTo'](280+(u-(x+X)/2)*k,145+(v-(y+Y)/2)*k));
   ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=4;ctx.stroke();
  }
  draw(plan.hull,'#44ce99','#44ce99');draw(poly,'#658196','#bad9ed');draw(j.cap,'transparent','#ffca65');
  make('p','Mavi mevcut kolon, yeşil eklenecek alan, sarı perde yüzü. Kesit alanı '+plan.oldArea.toFixed(1)+' → '+plan.newArea.toFixed(1)+' cm².',root);
  make('p','Yalnız aktif kat değişir. Kolonun katlar arası sürekliliğini ve donatısını kontrol edin. Çokgen kesit için statik analiz kilitlidir.',root);
  const status=make('p','',root);
  make('button','Çokgen kolona dönüştür',root).onclick=()=>{
   if(fi!==index||JSON.stringify(M)!==key){status.textContent='Model değişti. Önizlemeyi yeniden açın.';return}
   if(!change(()=>{M=plan.model})){status.textContent=$('status').textContent;return}
   mgr.hidden=true;selected=col.id;tool='Kolon';setup();render();msg(col.name+' çokgen kolon oldu. Ortak kenar '+wall.w+' cm. Statik analiz kilitli.');
  };
 }catch(err){make('p',err.message,root)}
 make('button','Vazgeç',root).onclick=()=>mgr.hidden=true;
}
