function createWallChain(a,b,d){
 try{
  const result=miniCadBeamChain.plan(M,{wall:true,floorIndex:fi,start:pt(a),end:pt(b),dimensions:d,beamGrip:d.w/2,idFactory:()=>Math.random().toString(36).slice(2)});
  const parts=result.model.floors[fi].e.slice(-result.created.length);
  const low=parts.filter(p=>p.wallHeight<d.wallHeight);
  if(!change(()=>{M=result.model}))return;
  pending=null;selected=parts[0].id;setup();
  msg(parts.length+' perde parçası oluşturuldu. '+(low.length?low.map(p=>p.name+' H='+p.wallHeight+' cm').join(', ')+' · Kiriş altına kesildi. ':'')+'Mesnet ve yük aktarımını doğrulayın.');
 }catch(err){msg(err.message)}
}

// Measure contact along the physical wall centreline, in centimetres.
function wallBearing(m,i,w){
 if(!i)return '';
 const f=m.floors[i-1],eps=1e-6,poly=supportFootprint(w,m);
 if(!poly.length)return 'Geçersiz perde boyu';
 const mid=(a,b)=>a.map((x,k)=>(x+b[k])/2),a=mid(poly[0],poly[3]),b=mid(poly[1],poly[2]);
 const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=b.map((x,k)=>(x-a[k])/L);
 const intervals=[],cols=[],beams=[];
 for(const e of f.e){
  if(!['Kolon','Kiriş','Perde'].includes(e.type))continue;
  if(e.type==='Perde'&&Math.abs(wallHeight(e,f)-f.h)>eps)continue;
  const p=e.b?supportFootprint(e,m):rect(e,m);
  if(!p.length)continue;
  let lo=0,hi=L;
  for(let j=0;j<p.length;j++){
   const r=p[j],s=p[(j+1)%p.length],dx=s[0]-r[0],dy=s[1]-r[1];
   const v=dx*(a[1]-r[1])-dy*(a[0]-r[0]),slope=dx*u[1]-dy*u[0];
   if(Math.abs(slope)<1e-9){if(v<=eps){hi=-1;break}}
   else if(slope>0)lo=Math.max(lo,-v/slope);
   else hi=Math.min(hi,-v/slope);
  }
  if(hi-lo<=eps)continue;
  if(e.type==='Perde')intervals.push([lo,hi]);
  else if(e.type==='Kolon')cols.push([lo,hi]);
  else if(Math.abs((p[1][0]-p[0][0])*u[1]-(p[1][1]-p[0][1])*u[0])<eps)beams.push([lo,hi]);
 }
 const gaps=[];let end=0;
 for(const [l,h] of intervals.sort((x,y)=>x[0]-y[0])){
  if(l>end+eps)gaps.push([end,l]);end=Math.max(end,h);
 }
 if(end<L-eps)gaps.push([end,L]);
 if(!gaps.length)return '';
 const touches=list=>list.some(([l,h])=>gaps.some(([x,y])=>Math.min(h,y)-Math.max(l,x)>eps));
 if(touches(cols))return 'TBDY 3.6.2.4(c) · Üst perde altta kolonlara oturtulamaz.';
 if(touches(beams))return 'TBDY 3.6.2.4(d) · Aynı düzlemde kiriş açıklığına oturma riski. İki uçtan mesnet yeterli değil.';
 return 'Alt katta kesintisiz perde desteği doğrulanamadı. Alt katı ve temel bağlantısını inceleyin.';
}
function checkWallChanges(before,model){
 for(let i=1;i<model.floors.length;i++){
  const f=model.floors[i];
  for(const w of f.e.filter(q=>q.type==='Perde')){
   const issue=wallBearing(model,i,w);
   if(!issue)continue;
   const old=before.floors[i]?.e.find(q=>q.id===w.id);
   if(old&&wallBearing(before,i,old)===issue&&JSON.stringify(supportFootprint(old,before))===JSON.stringify(supportFootprint(w,model))&&JSON.stringify(before.floors[i-1])===JSON.stringify(model.floors[i-1]))continue;
   throw Error(f.name+' / '+w.name+' · '+issue);
  }
 }
}

function pickDrawingAxis(done){
 mgr.hidden=true;clearGesture();pointers.clear();
 const start=fi,model=M,prev=view;
 msg('Aks çizgisine kesişimden uzakta dokunun. İptal için boş alana dokunun.');
 function intercept(ev){
  document.removeEventListener('pointerdown',intercept,true);
  if(ev.target!==cv||fi!==start||M!==model||prev!==view)return;
  ev.stopImmediatePropagation();ev.preventDefault();
  const [x,y]=holeWorld(eventPoint(ev));
  const hits=floorAxes(M,F()).map(ax=>({ax,d:scale*Math.abs(ax.nx*x+ax.ny*y-ax.d)})).sort((a,b)=>a.d-b.d);
  if(!hits.length||hits[0].d>18)return msg('Aks seçimi iptal edildi.');
  if(hits.length>1&&hits[1].d-hits[0].d<2)return pickDrawingAxis(done);
  done(hits[0].ax);
 }
 document.addEventListener('pointerdown',intercept,true);
}

function alignedModel(id,ax,angle){
 const e=F().e.find(q=>q.id===id);
 if(!e||!Number.isFinite(angle)||isRadye(e))throw Error('Elemanı ve açıyı kontrol edin.');
 const a=pt(e.a),p=a.slice();
 if(ax){
  const t=ax.d-ax.nx*a[0]-ax.ny*a[1];
  p[0]+=ax.nx*t;p[1]+=ax.ny*t;
 }
 const points=[p],r=angle*Math.PI/180;
 if(e.b){
  const b=pt(e.b),l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  points.push([p[0]+l*Math.cos(r),p[1]+l*Math.sin(r)]);
 }
 const onAxis=ax&&points.every(([x,y])=>Math.abs(ax.nx*x+ax.ny*y-ax.d)<1e-7);
 const out=onAxis?miniCadAxisTrim.encode(M,fi,ax,points):miniCadBeamChain.encodePoints(M,fi,points.map((_,i)=>i),i=>points[i]);
 const {candidate}=out,target=candidate.floors[fi],nodes=onAxis?new Map(out.nodes.entries()):out.nodes;
 const q=target.e.find(item=>item.id===id);
 q.a=nodes.get(0);
 if(e.b)q.b=nodes.get(1);else q.rot=angle;
 if(target.e.some(other=>other!==q&&other.type===q.type&&same(q.a,other.a)&&(!q.b||same(q.b,other.b))))throw Error('Bu konumda aynı eleman var.');
 return candidate;
}
function openAlignment(id,ax=null){
 const e=F().e.find(q=>q.id===id),a=pt(e.a),b=e.b&&pt(e.b);
 const current=b?Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI:e.rot||0;
 let angle=ax?Math.atan2(-ax.nx,ax.ny)*180/Math.PI:current;
 if(ax)angle+=180*Math.round((current-angle)/180);
 managerMode='axisTrim';mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();
 const root=make('section',undefined,mgr);root.style.cssText='display:grid;gap:12px;padding:12px';
 make('h2',e.name+' · Hizala / Açı',root);
 make('button','Planda aksa dokun',root).onclick=()=>pickDrawingAxis(line=>openAlignment(id,line));
 make('p',ax?'Referans düğümü seçilen aksa taşınır. Açı aksa göre ek dönüştür.':'Referans düğümü sabit kalır. Açı +X yönünden saat yönünde ölçülür.',root);
 const label=make('label',ax?'Ek açı (°)':'Açı (°)',root),input=make('input',undefined,label);
 input.type='number';input.step='any';input.value=ax?0:current;
 make('p','Bağlı elemanlar taşınmaz. Uç bağlantılarını ve statik çözümü yeniden kontrol edin.',root);
 const status=make('p','',root);
 make('button','Uygula',root).onclick=()=>{
  try{
   const value=(ax?angle:0)+input.valueAsNumber;
   const model=alignedModel(id,ax,value);
   if(!change(()=>{M=model})){status.textContent=$('status').textContent;return}
   mgr.hidden=true;selected=id;pending=null;setup();fit();msg(e.name+' · '+value.toFixed(2)+'° · Bağlantıları kontrol edin.');
  }catch(err){status.textContent=err.message}
 };
 make('button','Vazgeç',root).onclick=()=>mgr.hidden=true;
}

function wallContactReport(w){
 const f=F(),p=supportFootprint(w,M);
 const ends=[0,1].map(i=>p[i].map((n,j)=>(n+p[3-i][j])/2));
 const contacts=ends.map(point=>f.e.filter(e=>{
  if(e===w||!['Kolon','Perde','Kiriş'].includes(e.type))return false;
  if(e.type==='Kiriş'&&wallHeight(w,f)<f.h-e.h-1e-6)return false;
  const poly=e.b?supportFootprint(e,M):rect(e,M);
  return poly.length&&poly.every((a,j)=>{
   const b=poly[(j+1)%poly.length];
   return (b[0]-a[0])*(point[1]-a[1])-(b[1]-a[1])*(point[0]-a[0])>=-1e-5;
  });
 }).map(e=>e.name));
 mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();managerMode='axisTrim';
 const root=make('section',undefined,mgr);
 make('h2',w.name+' · Mesnet ön kontrolü',root);
 contacts.forEach((names,i)=>make('p',(i?'B':'A')+' ucu · '+(names.join(', ')||'Aynı katta temas bulunamadı'),root));
 make('p',fi?wallBearing(M,fi,w)||'Alt kattaki perde izi orta çizgiyi kesintisiz kapsıyor.':'En alt kat · Temel bağlantısı ayrıca doğrulanmalı.',root);
 make('p','Uçlarda geometrik temas, yük aktarımını kanıtlamaz. İki uçtan mesnetli kirişe ilişkin kolon hükmü perdeye uygulanamaz.',root);
 const link=make('a','ideCAD · TBDY 3.6.2.4',root);
 link.href='https://help.idecad.com.tr/ideCAD/b3-tuerue-duezensizlik-3-6-2-4';link.target='_blank';link.rel='noopener';
 make('button','Kapat',root).onclick=()=>mgr.hidden=true;
}
