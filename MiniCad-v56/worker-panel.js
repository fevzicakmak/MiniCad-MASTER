async function checkNodeTransfer(model){
 const nodes=[],labels=[];
 let elements=0,stations=0;
 for(const f of model.floors)for(const e of f.e){
  elements++;
  for(const n of axisNodes(e)){
   nodes.push(n);labels.push(f.name+' / '+e.name);
   if(n[0]==='station')stations++;
  }
 }
 if(!nodes.length)throw Error('Kontrol için önce bir eleman ekleyin.');
 const url=URL.createObjectURL(verticalWorkerSource69j);
 let worker,timer;
 try{
  worker=new Worker(url);
  const result=await new Promise((resolve,reject)=>{
   timer=setTimeout(()=>reject(Error('Hesap motoru zamanında yanıt vermedi.')),15000);
   worker.onerror=e=>reject(Error(e.message||'Hesap motoru başlatılamadı.'));
   worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data.coordinates);
   worker.postMessage({kind:'geometry-check',model,nodes});
  });
  if(result?.length!==nodes.length)throw Error('Eksik düğüm aktarımı.');
  let max=0;
  nodes.forEach((n,i)=>{
   const d=Math.hypot(...sub2(pt(n,model),result[i]));
   if(!(d<=1e-6))throw Error(labels[i]+' · Düğüm konumu uyuşmuyor.');
   max=Math.max(max,d);
  });
  return {elements,stations,count:nodes.length,max};
 }finally{clearTimeout(timer);worker?.terminate();URL.revokeObjectURL(url)}
}
$('geometryCheck').onclick=async()=>{
 const snapshot=clone(M);
 mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;managerMode='axisTrim';
 const panel=make('section',undefined,mgr);panel.style.cssText='display:grid;gap:12px;padding:12px';
 make('h2','Düğüm aktarımı',panel);
 make('small','Tüm katlar · '+snapshot.floors.length+' kat',panel);
 const status=make('strong','Hesap motoru başlatılıyor…',panel);
 const detail=make('div','',panel);
 make('p','Bu kontrol çizimle hesap motorundaki koordinatları karşılaştırır. Statik çözüm veya taşıyıcı sistem onayı vermez.',panel);
 if(snapshot.floors.some(f=>f.e.some(e=>e.cutProfile)))make('p','Çokgen kolon bulundu. Statik analiz kilitli.',panel);
 make('button','Kapat',panel).onclick=()=>mgr.hidden=true;
 try{
  const r=await checkNodeTransfer(snapshot);
  if(JSON.stringify(M)!==JSON.stringify(snapshot))throw Error('Proje değişti. Kontrolü tekrarlayın.');
  status.style.color='#71f6cb';status.textContent='Koordinatlar eşleşti';
  detail.textContent=r.elements+' eleman · '+r.count+' düğüm başvurusu · '+r.stations+' aks üzeri kesim noktası · En büyük fark '+Number(r.max.toPrecision(3))+' cm';
 }catch(err){status.style.color='#ffb68d';status.textContent=err.message}
};
