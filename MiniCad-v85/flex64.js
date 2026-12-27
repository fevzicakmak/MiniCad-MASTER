
// Horizontal foundation only. Unknowns Uz, Rx, Ry at each DKMT vertex.
function mesh64(f){
 const ids=new Map(f.nodes.map((n,i)=>[n.meshNode,i]));
 return {xyz:f.nodes.map(n=>n.xyzM),tri:f.faces63.map(t=>t.map(id=>ids.get(id)))};
}
function plate64(mesh,material,uniform,points=[],unilateral=false){
 const {xyz,tri}=mesh,{E,nu,h,k}=material;
 if(![E,h,k].every(x=>Number.isFinite(x)&&x>0)||!(nu>-1&&nu<.5)||!(uniform>=0&&Number.isFinite(uniform)))throw Error('Malzeme, yatak katsayısı veya yük geçersiz.');
 if(!tri.length||tri.length>3000||xyz.some(p=>Math.abs(p[2]-xyz[0][2])>1e-8))throw Error('Yatay ağ gerekli. En fazla 3000 üçgen destekleniyor.');
 const area=xyz.map(()=>0),F=Array(3*xyz.length).fill(0);
 const local=[2,3,4,8,9,10,14,15,16];
 const blocks=tri.map(t=>{
  const elem=dkmtTri(t.map(i=>xyz[i].map(x=>100*x)),h,E,nu);
  for(const i of t)area[i]+=elem.areaM2/3;
  return {dofs:t.flatMap(i=>[3*i+1,3*i+2,3*i+3]),Kglobal:local.map(i=>local.map(j=>elem.Kglobal[i][j]))};
 });
 const springs=area.map((a,i)=>{
  F[3*i]=-uniform*a;
  return {dof:3*i+1,kKNperM:k*a,law:'LINEAR_BILATERAL'};
 });
 const transfers=[];
 for(const point of points){
  if(point.pieces)transfers.push(spread66(mesh,F,point));
  else apply64(mesh,F,point);
 }
 if(!F.some(Boolean))throw Error('Düşey yük gerekli.');
 let open=new Set(),w,steps=0;
 for(;;){
  if(++steps>25)throw Error('Temas çözümü yakınsamadı. Sonuç gösterilmedi.');
  const active=springs.filter((_,i)=>!open.has(i));
  if(active.length<3)throw Error('Dengeli temas için yeterli düşey yay kalmadı.');
  const matrix=global51Assemble(F.length,blocks,active,[]);
  const result=sparse58cSolve(matrix,F);
  if(result.status!=='LAB_SOLVED')throw Error('Plak çözümü reddedildi.');
  w=area.map((_,i)=>-result.solution[3*i]);
  if(!unilateral)break;
  const next=new Set();
  w.forEach((d,i)=>{if(d< -1e-12)next.add(i)});
  if(next.size===open.size&&[...next].every(i=>open.has(i)))break;
  open=next;
 }
 const rows=[],separated=[];
 w.forEach((u,i)=>{
  if(open.has(i))separated.push({node:i+1,u:-u});
  else rows.push({node:i+1,axis:2,force:k*area[i]*u});
 });
 const reaction=rows.reduce((s,r)=>s+r.force,0);
 const foundation={areaM2:area.reduce((s,a)=>s+a,0),faces63:tri.map(t=>t.map(i=>i+1)),nodes:xyz.map((xyzM,i)=>({xyzM,meshNode:i+1,areaM2:area[i]}))};
 const pressure=pressure63(foundation,{rows,separated,spring:[0,0,reaction]});
 if(unilateral&&pressure.min.q< -1e-8)throw Error("Düşey temas dengesi doğrulanamadı.");
 const summary={foundation,pressure,w,separated,steps,transfers,peak:Math.max(...w)*1000,reaction};
 if(unilateral)summary.contact=contact65(summary);
 return summary;
}

function apply64({xyz,tri},F,{x,y,P}){
 if(![x,y,P].every(Number.isFinite))throw Error('Geçersiz mesnet yükü.');
 for(const t of tri){
  const [[a,b],[c,d],[e,g]]=t.map(i=>xyz[i]);
  const det=(c-a)*(g-b)-(d-b)*(e-a);
  const u=((x-a)*(g-b)-(y-b)*(e-a))/det,v=((y-b)*(c-a)-(x-a)*(d-b))/det;
  const weights=[1-u-v,u,v];
  if(weights.every(w=>w>=-1e-9&&w<=1+1e-9)){
   t.forEach((n,i)=>F[3*n]-=P*weights[i]);return;
  }
 }
 throw Error('Mesnet bileşkesi ağ dışında. Yük aktarılmadı.');
}
function refine64(mesh){
 if(mesh.tri.length>750)throw Error('İnce ağ 3000 üçgeni aşacak. Başlangıç ağını seyrekleştirin.');
 const xyz=mesh.xyz.slice(),edges=new Map(),tri=[];
 function mid(i,j){
  const key=Math.min(i,j)+'/'+Math.max(i,j);
  if(!edges.has(key)){
   edges.set(key,xyz.length);
   xyz.push(xyz[i].map((v,k)=>(v+xyz[j][k])/2));
  }
  return edges.get(key);
 }
 for(const [a,b,c] of mesh.tri){
  const i=mid(a,b),j=mid(b,c),k=mid(c,a);
  tri.push([a,i,k],[i,b,j],[k,j,c],[i,j,k]);
 }
 return {xyz,tri};
}
function check64(mesh,r,uniform,points){
 const residual=[0,0,0],scale=[0,0,0],origin=mesh.xyz[0];
 function add(x,y,P){
  [P,(y-origin[1])*P,-(x-origin[0])*P].forEach((v,i)=>{residual[i]+=v;scale[i]+=Math.abs(v)});
 }
 for(const p of r.pressure.points){add(p.x,p.y,p.force);add(p.x,p.y,-uniform*p.area)}
 for(const p of points){
  add(p.x,p.y,-p.P);
  for(const [i,v] of [[1,p.Mx??0],[2,p.My??0]]){residual[i]+=v;scale[i]+=Math.abs(v)}
 }
 if(residual.some((v,i)=>!Number.isFinite(v)||!Number.isFinite(scale[i])||Math.abs(v)>1e-7*Math.max(1,scale[i])))throw Error('Fz, Mx veya My dengesi sağlanamadı.');
 return residual;
}

function flexPanel64(panel,f,current,fmt){
 const box=make('details',undefined,panel);
 make('summary','Esnek radye · Ağ karşılaştırması',box);
 const data=amBuild(),el=data.elements.find(e=>e.key===f.element);
 const h=data.foundations.find(e=>e.element===f.element)?.thickness;
 const k=f.beddingKNperM3;
 if(!el||M.floors[el.floor].e[el.sourceIndex].kind!=='radye'||!(k>0&&h>0)){
  make('p','Bu deney için radye ve kayıtlı pozitif yatak katsayısı gerekli.',box);return;
 }
 make('p','Kalınlık '+fmt(h)+' cm · Yatak katsayısı '+fmt(k)+' kN/m³. Brüt elastik DKMT plak, düşey yaylar. Yatay etki ve üstyapıyla ortak çözüm yok.',box);
 make('small','G ve Q seçenekleri düşey ön hesaptaki kolon ve perde eksenel tepkilerini aktarır. Uç momentleri otomatik üretilmez. Alan yönteminde ek moment girilirse kesit yükü doğrusal değişir. Kolon, perde, kiriş ve radye öz ağırlıkları eklenmez. Tasarım onayı vermez.',box);
 const select=make('select',undefined,box);
 select.setAttribute('aria-label','Esnek radye yükü');select.style.cssText='width:100%;margin:10px 0';
 for(const label of ['Düzgün yayılı yük','G+Q','G','Q'])make('option',label,select);
 const method=make('select',undefined,box);
 method.setAttribute('aria-label','Kesit yük aktarımı');method.style.cssText='width:100%;margin-bottom:10px';
 for(const name of ['Net kesit alanına dağıt','Merkezde tekil yük'])make('option',name,method);
 const mode=make('select',undefined,box);
 mode.setAttribute('aria-label','Esnek radye teması');mode.style.cssText='width:100%;margin-bottom:10px';
 for(const name of ['İki yönlü yay','Düşeyde yalnız basınç'])make('option',name,mode);
 make('small','Tek yönlü çözümde gri düğümler açık, düşey tepki sıfırdır. Düğüm oranı ayrılan alan oranı değildir.',box);
 const fields=['Radye E (MPa)','Radye Poisson oranı','Yayılı yük (kPa)'].map(label=>{
  const v=make('input',undefined,make('label',label,box));
  v.style.cssText='display:block;width:100%;font-size:16px;margin-bottom:8px';v.inputMode='decimal';return v;
 });
 const moments=make('details',undefined,box);
 make('summary','Ek uç momentleri · kN·m',moments);
 make('small','Radyeye etkiyen momentleri net kesit merkezinde, global X ve Y için sağ el kuralıyla girin. Boş alan sıfırdır. G, Q ve G+Q denemeleri bağımsızdır. Değerler projeye kaydedilmez.',moments);
 const byCase=new Map();
 function momentForm(){
  for(const row of byCase.values())row.grid.hidden=true;
  moments.hidden=!select.selectedIndex||!!method.selectedIndex;
  if(moments.hidden)return;
  const key=select.value;
  if(byCase.has(key)){byCase.get(key).grid.hidden=false;return}
  const grid=make('div',undefined,moments);
  const inputs=M.floors[0].e.filter(e=>['Kolon','Perde'].includes(e.type)).map((e,i)=>{
   const line=make('div',undefined,grid);
   line.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0';
   const pair=['Mx','My'].map(axis=>{
    const v=make('input',undefined,make('label',e.name+' '+axis,line));
    v.placeholder='0';v.style.cssText='width:100%;min-width:0;font-size:16px';
    v.oninput=clear;
    return v;
   });
   return {name:e.name,pair};
  });
  byCase.set(key,{grid,inputs});
 }
 const go=make('button','İki ağı çöz',box),out=make('div',undefined,box);
 let revision=0;
 function clear(){revision++;out.replaceChildren();fields[2].parentNode.hidden=!!select.selectedIndex;method.hidden=!select.selectedIndex;momentForm()}
 fields.forEach(v=>v.oninput=clear);select.onchange=mode.onchange=method.onchange=clear;clear();
 go.onclick=async()=>{
  if(!current())return;
  clear();const id=revision;go.disabled=true;
  try{
   const [E,nu,p]=fields.map(v=>v.value.trim()?Number(v.value.replace(',','.')):NaN);
   const uniform=select.selectedIndex?0:p;
   if(!select.selectedIndex&&!(uniform>0))throw Error('Pozitif yayılı yük gerekli.');
   const coarse=mesh64(f),fine=refine64(coarse);
   out.textContent='Ağlar çözülüyor…';
   const points=select.selectedIndex?await transfer62(f,select.value,method.selectedIndex?true:'area'):[];
   if(id!==revision||!current())return;
   if(!moments.hidden){
    const {inputs}=byCase.get(select.value);
    if(inputs.length!==points.length)throw Error('Mesnet listesi değişti.');
    points.forEach((point,i)=>{
     const {name,pair}=inputs[i];
     const values=pair.map(v=>Number(v.value.trim().replace(',','.')));
     if(name!==point.name||!values.every(Number.isFinite))throw Error(name+' · Uç momentlerini kontrol edin.');
     [point.Mx,point.My]=values;
    });
   }
   const results=[];
   for(const mesh of [coarse,fine]){
    await new Promise(done=>setTimeout(done,30));
    if(id!==revision||!current()||!box.isConnected)return;
    const r=plate64(mesh,{E,nu,h,k},uniform,points,mode.selectedIndex===1);
    check64(mesh,r,uniform,points);
    if(Math.abs(r.foundation.areaM2-f.areaM2)>1e-7*f.areaM2)throw Error('Ağ alanı uyuşmuyor.');
    results.push(r);
   }
   const [a,b]=results;
   out.replaceChildren();
   if(b.transfers.some(t=>t.Mx||t.My))make('strong',select.value+' · Elle girilen uç momentleri dahil',out);
   if(b.transfers.length){
    const details=make('details',undefined,out);
    make('summary','Kesit yükleri · '+b.transfers.length+' mesnet',details);
    make('small','Net alan, düşey kuvvet, ek momentler ve doğrusal yük aralığı. Üçgen sayıları ilk ve ince ağ sırasındadır. Bu değerler zemin basıncı değildir.',details);
    b.transfers.forEach((t,i)=>make('p',t.name+' · '+fmt(t.area)+' m² · '+fmt(t.P)+' kN · '+'Mx '+fmt(t.Mx)+' · My '+fmt(t.My)+' kN·m · '+t.bounds.map(fmt).join(' … ')+' kPa · '+a.transfers[i].count+' / '+t.count+' üçgen',details));
    if(b.transfers.some(t=>t.bounds[0]< -1e-7))make('strong','Çekme tepkisi var. Bağlantı ve ankrajı inceleyin.',out);
   }
   for(const r of results)make('p',r.foundation.faces63.length+' üçgen · En büyük oturma '+fmt(r.peak)+' mm · Tepe '+fmt(r.pressure.max.q)+' kPa · Tepki '+fmt(r.reaction)+' kN',out);
   if(b.contact){
    for(const r of results){
     const c=r.contact;
     make('p',r.foundation.faces63.length+' üçgen · Ayrılan düğüm '+c.count+' / '+c.total+' · En büyük açıklık '+fmt(c.gapMM)+' mm · '+r.steps+' çözüm',out);
    }
    make('div','Açıklık farkı '+fmt(Math.abs(a.contact.gapMM-b.contact.gapMM))+' mm',out);
    if(!!a.contact.count!==!!b.contact.count)make('strong','Ağlar temas kaybı konusunda farklı sonuç verdi.',out);
   }
   const diff=Math.abs(b.peak-a.peak);
   make('strong','Oturma farkı '+fmt(diff)+' mm'+(b.peak>0?' · İnce ağa göre %'+fmt(100*diff/b.peak):''),out);
   make('p','İki ağın farkı tek başına yakınsama kanıtı değildir. Harita ince ağa aittir.',out);
   if(results.some(r=>r.pressure.min.q< -1e-8))make('strong','Yay çekmesi var. Tam temas varsayımını inceleyin.',out);
   map63(out,b.foundation,b.pressure,fmt,current);
  }catch(err){if(id===revision)out.textContent=err.message}
  finally{go.disabled=false}
 };
}

// Require a non-collinear set carrying compression. No capacity inference.
function contact65(r){
 const active=r.pressure.points.filter(p=>p.q>1e-8);
 if(active.length<3)throw Error('Basınç taşıyan üç düğüm gerekli.');
 const a=active[0],d=p=>Math.hypot(p.x-a.x,p.y-a.y);
 const b=active.reduce((u,v)=>d(u)>d(v)?u:v);
 if(!active.some(p=>Math.abs((b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x))>1e-10*d(b)**2))
  throw Error('Basınç taşıyan düğümler aynı doğru üzerinde.');
 const gap=r.separated.reduce((peak,t)=>Math.max(peak,t.u),0);
 return {gapMM:gap*1000,count:r.separated.length,total:r.w.length};
}

// Integrate linear triangle weights over a clipped footprint, including holes.
// Use triangle-local coordinates for the signed first moments. All lengths in m.
function weights66(vertices,parts){
 const [[x,y],[b,c],[d,e]]=vertices;
 const det=(b-x)*(e-y)-(c-y)*(d-x);
 if(!Number.isFinite(det)||!det)throw Error('Geçersiz radye üçgeni.');
 let area=0,X=0,Y=0;
 for(const polygon of parts)polygon.forEach((ring,hole)=>{
  let a=0,mx=0,my=0;
  for(let i=0;i<ring.length;i++){
   const [u,v]=ring[i],[r,s]=ring[(i+1)%ring.length];
   const cross=(u-x)*(s-y)-(v-y)*(r-x);
   a+=cross;mx+=cross*((u-x)+(r-x));my+=cross*((v-y)+(s-y));
  }
  const sign=Math.sign(a)*(hole?-1:1);
  area+=sign*a/2;X+=sign*mx/6;Y+=sign*my/6;
 });
 const j=(X*(e-y)-Y*(d-x))/det,k=((b-x)*Y-(c-y)*X)/det;
 return [area-j-k,j,k];
}

function spread66({xyz,tri},F,{name,pieces,x,y,P,A,Mx=0,My=0}){
 const polygon=pieces.map(poly=>poly.map(ring=>ring.map(([u,v])=>[u/100,v/100])));
 const area=A/10000,points=polygon.flat(2);
 if(!(area>0)||![area,x,y,P].every(Number.isFinite))throw Error('Geçersiz mesnet yükü.');
 const [lo,hi]=[0,1].map(i=>points.reduce(([a,b],p)=>[Math.min(a,p[i]),Math.max(b,p[i])],[Infinity,-Infinity]));
 const shares=new Map(),forces=new Map();
 const field=field67(polygon,P,Mx,My);
 let count=0;
 for(const t of tri){
  const vertices=t.map(i=>xyz[i].slice(0,2));
  if([lo,hi].some(([a,b],i)=>vertices.every(p=>p[i]<a)||vertices.every(p=>p[i]>b)))continue;
  const parts=window.polygonClipping.intersection(polygon,[vertices]);
  if(!parts.length)continue;
  count++;
  const areaWeights=weights66(vertices,parts);
  const loads=Mx||My?loads67(vertices,parts,field):areaWeights.map(w=>P*w/area);
  loads.forEach((v,i)=>forces.set(t[i],(forces.get(t[i])??0)+v));
  areaWeights.forEach((w,i)=>{
   if(!Number.isFinite(w)||w< -area*1e-9)throw Error(name+' · Geçersiz alan payı.');
   if(w>0)shares.set(t[i],(shares.get(t[i])||0)+w);
  });
 }
 let sum=0,mx=0,my=0;
 for(const [i,w] of shares){
  sum+=w;mx+=(xyz[i][0]-x)*w;my+=(xyz[i][1]-y)*w;
 }
 if(!count||Math.max(Math.abs(sum-area),Math.abs(mx),Math.abs(my))>area*1e-7)
  throw Error(name+' · Kesit alanı veya momentleri ağda korunmadı.');
 const error=[-P,-Mx,-My];
 for(const [i,v] of forces){
  error[0]+=v;error[1]-=(xyz[i][1]-y)*v;error[2]+=(xyz[i][0]-x)*v;
 }
 if(error.some((v,i)=>!Number.isFinite(v)||Math.abs(v)>1e-7*Math.max(1,Math.abs([P,Mx,My][i]))))
  throw Error(name+' · Eksenel yük veya uç momenti korunmadı.');
 for(const [i,v] of forces)F[3*i]-=v;
 return {name,area,P,count,nodes:shares.size,Mx,My,bounds:field.bounds};
}

// Positive downward pressure. Global right-hand moments at the section centroid.
// Integral x*q = My and integral y*q = -Mx, in centroidal axes.
function field67(polygon,P,Mx,My){
 const {A,x,y,Ix,Iy,Ixy}=section18(polygon);
 const det=Ix*Iy-Ixy*Ixy;
 if(!(det>1e-12*Ix*Iy)||![P,Mx,My].every(Number.isFinite))throw Error('Moment veya kesit ataletleri geçersiz.');
 const a=(Ix*My+Ixy*Mx)/det,b=(-Iy*Mx-Ixy*My)/det;
 const q=(u,v)=>P/A+a*(u-x)+b*(v-y);
 const bounds=polygon.flat(2).reduce(([lo,hi],p)=>[Math.min(lo,q(...p)),Math.max(hi,q(...p))],[Infinity,-Infinity]);
 return {a,b,q,bounds};
}
// Exact integral of affine pressure times each linear triangle basis.
function loads67(vertices,parts,field){
 const [[x,y],[b,c],[d,e]]=vertices;
 const det=(b-x)*(e-y)-(c-y)*(d-x);
 const s=section18(parts),P=s.A*field.q(s.x,s.y);
 const X=P*(s.x-x)+field.a*s.Iy+field.b*s.Ixy;
 const Y=P*(s.y-y)+field.a*s.Ixy+field.b*s.Ix;
 const j=(X*(e-y)-Y*(d-x))/det,k=((b-x)*Y-(c-y)*X)/det;
 return [P-j-k,j,k];
}
