// A section endpoint is a distance along a real axis, never a second grid line.
function stationNode(ax,p){
 return ['station',ax.k,ax.i,ax.ny*p[0]-ax.nx*p[1]];
}
function stationPosition(m,n){
 const a=axisRef(n[1],n[2],m);
 if(!a||n.length!==4||!Number.isFinite(n[3]))throw Error('Kesim noktasının bağlı olduğu aks bulunamadı.');
 const norm=a.nx*a.nx+a.ny*a.ny;
 return [(a.nx*a.d+a.ny*n[3])/norm,(a.ny*a.d-a.nx*n[3])/norm];
}
function cleanupStations(m){
 const refs=new Map(),locked=new Set(m.baseAxisKeys||[]);
 const protect=n=>nodeAxisKeys(n).forEach(k=>locked.add(k));
 (m.outline||[]).forEach(protect);
 for(const f of m.floors){
  const lines=floorAxes(m,f),cols=f.e.filter(e=>e.type==='Kolon').map(e=>rect(e,m));
  for(const e of f.e){
   if(!['Perde','Kiriş'].includes(e.type)){axisNodes(e).forEach(protect)}
   else{
    const axis=memberAxis(lines,pt(e.a,m),pt(e.b,m));
    if(axis)locked.add(axisKey(axis.k,axis.i));
    for(const n of [e.a,e.b]){
     const p=pt(n,m);
     if(!axis||n[0]==='station'||!cols.some(poly=>poly.some((q,j)=>onSeg2(p,q,poly[(j+1)%poly.length])))){
      protect(n);continue;
     }
     for(const key of nodeAxisKeys(n)){
      const records=refs.get(key)||[];records.push({n,p,axis,name:e.name,f});refs.set(key,records);
     }
    }
   }
   for(const r of e.boundary||[])if(r.kind==='axis')locked.add(axisKey(r.k,r.i));
  }
 }
 const options=[];
 for(const [key,records] of refs){
  const [k,num]=key.split(':'),i=+num;
  if(locked.has(key)||k==='o'||m[k].length<=2)continue;
  if(m.floors.some(f=>f.axisKeys?.includes(key)&&!records.some(r=>r.f===f)))continue;
  options.push({key,k,i,value:m[k][i],names:[...new Set(records.map(r=>r.name))],records});
 }
 return options;
}
function reducedGrid(m,options){
 const drop=new Set(options.map(o=>o.key)),replace=new Map(),out=clone(m);
 for(const opt of options)for(const r of opt.records)replace.set(nodeKey(r.n),stationNode(r.axis,r.p));
 const maps={o:[]};
 for(const k of ['x','y']){
  maps[k]=[];out[k]=m[k].filter((v,i)=>{
   if(drop.has(axisKey(k,i)))return false;
   maps[k][i]=i-options.filter(o=>o.k===k&&o.i<i).length;return true;
  });
  if(out[k].length<2)throw Error('Her yönde en az iki aks korunmalı.');
 }
 const ix=(k,i)=>k==='o'?i:maps[k][i];
 const keys=a=>a.filter(k=>!drop.has(k)).map(v=>{let [k,i]=v.split(':');return axisKey(k,ix(k,+i))});
 function fix(n){
  const q=replace.get(nodeKey(n))||n;
  const r=q[0]==='station'?['station',q[1],ix(q[1],q[2]),q[3]]:q[0]==='ob'?['ob',q[1],ix(q[1],q[2]),q[3],ix(q[3],q[4])]:[ix('x',q[0]),ix('y',q[1])];
  if(!(Math.hypot(...sub2(pt(n,m),pt(r,out)))<1e-6))throw Error('Düğüm konumu değişiyor. Temizlik durduruldu.');
  return r;
 }
 out.baseAxisKeys=keys(out.baseAxisKeys);
 if(out.outline)out.outline=out.outline.map(fix);
 for(const f of out.floors){
  f.axisKeys=keys(f.axisKeys);
  for(const e of f.e){
   if(e.a)e.a=fix(e.a);if(e.b)e.b=fix(e.b);
   if(e.nodes)e.nodes=e.nodes.map(fix);
   for(const b of e.boundary||[]){
    if(b.kind==='axis')b.i=ix(b.k,b.i);
    if(b.a)b.a=fix(b.a);if(b.b)b.b=fix(b.b);
   }
  }
 }
 validateProject(out);return out;
}
function reviewStations(){
 const options=cleanupStations(M),state=JSON.stringify(M);
 if(!options.length)return msg('Kolon yüzlerinde temizlenebilecek ek aks bulunamadı.');
 mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;managerMode='axisTrim';
 const root=make('section',undefined,mgr);root.style.cssText='display:grid;gap:12px';
 make('h2','Yardımcı aksları temizle',root);
 make('p','Eski kayıtlarda aksı kimin eklediği yazmıyor. Yalnızca kaldırmak istediğiniz adayları seçin. Tüm katlar kontrol edilir. Eleman uçları aynı yerde kalır.',root);
 const inputs=options.map(o=>{
  const l=make('label',undefined,root),box=make('input',undefined,l);
  box.type='checkbox';box.style.width='22px';
  l.append(' '+o.k.toUpperCase()+' = '+Number(o.value.toFixed(4))+' cm · '+o.names.join(', '));return box;
 });
 const note=make('small','Tek işlemde geri alabilirsiniz.',root);
 make('button','Seçilen aksları temizle',root).onclick=()=>{
  try{
   if(JSON.stringify(M)!==state)throw Error('Proje değişti. Listeyi yeniden açın.');
   const chosen=options.filter((_,i)=>inputs[i].checked);
   if(!chosen.length)throw Error('Önce kaldırılacak aksları seçin.');
   const candidate=reducedGrid(M,chosen);
   if(!change(()=>{M=candidate})){note.textContent=$('status').textContent;return}
   mgr.hidden=true;axisSel=null;pending=null;selected=null;setup();render();msg(chosen.length+' aks kaldırıldı. Eleman konumları korundu.');
  }catch(err){note.textContent=err.message}
 };
 make('button','Vazgeç',root).onclick=()=>mgr.hidden=true;
}
