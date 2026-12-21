// Boundary editor: one transactional model change, no destructive element reset.
function openBoundaryEditor(kind,raftId=null){
 const floorIndex=fi,raft=kind==='raft'?F().e.find(e=>isRadye(e)&&e.id===raftId):null;
 const nodes=kind==='outline'?M.outline:raft?.nodes;
 if(!nodes?.length)return msg(kind==='outline'?'Önce kitle sınırını oluşturun.':'Düzenlenecek radye bulunamadı.');
 const original=clone(M),sourceKey=JSON.stringify(M),points=miniCadBoundaryEdit.world(original,nodes);
 const title=kind==='outline'?'Kitleyi düzenle':'Radye temeli düzenle';
 managerMode='boundary';mgr.classList.remove('engMode');mgr.hidden=false;mgr.replaceChildren();mgr.scrollTop=0;
 const root=make('section',undefined,mgr);root.dataset.boundaryEditor=kind;root.style.cssText='display:grid;gap:8px;min-width:0';
 const top=make('div',undefined,root);top.className='floorHead';
 const heading=make('div',undefined,top);make('h2',title,heading);make('small',kind==='raft'?F().name+' · '+raft.name:'Proje kitle sınırı · '+F().name,heading);
 const close=make('button','×',top);close.setAttribute('aria-label','Kapat');close.onclick=()=>{mgr.hidden=true};
 const note=make('p','Her kenara cm cinsinden çıkma yazın. Pozitif dışa, negatif içe. Mevcut eleman konumları ve kimlikleri korunur.',root);note.style.cssText='margin:0;font-size:12px';
 const preview=make('canvas',undefined,root);preview.width=620;preview.height=300;preview.dataset.boundaryPreview='';preview.setAttribute('aria-label','Eski ve yeni sınır önizlemesi; kenar numaraları');preview.style.cssText='display:block;width:100%;max-height:180px;object-fit:contain;background:#101c28;border:1px solid #526475;border-radius:6px';
 const caption=make('small','Kesikli gri: mevcut sınır · Yeşil: yeni sınır · Numaralar: ilgili kenar',root);
 const quick=make('div',undefined,root);quick.className='bar';quick.style.cssText='display:flex;align-items:center;gap:6px;flex-wrap:wrap';
 const allLabel=make('label','Tüm kenarlar (cm) ',quick),all=make('input',undefined,allLabel);all.type='number';all.step='any';all.value='0';all.inputMode='decimal';all.setAttribute('aria-label','Tüm kenarlar çıkma (cm)');all.style.width='88px';
 const allButton=make('button','Tüm kenarlara yaz',quick);
 const editGrid=make('div',undefined,root);editGrid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:6px;align-items:center';
 const inputs=points.map((a,i)=>{
  const b=points[(i+1)%points.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const l=make('label',undefined,editGrid);l.style.cssText='display:flex;align-items:center;gap:5px;justify-content:space-between;border:1px solid #465a6b;border-radius:6px;padding:6px;min-width:0';
  const label=make('span','Kenar '+(i+1)+' · '+(d/100).toFixed(2)+' m',l);label.style.fontSize='12px';
  const input=make('input',undefined,l);input.type='number';input.step='any';input.value='0';input.inputMode='decimal';input.dataset.boundaryOffset=String(i);input.setAttribute('aria-label','Kenar '+(i+1)+' çıkma (cm)');input.style.cssText='width:68px;min-width:54px;font-size:16px';
  return input;
 });
 let link=null;
 if(kind==='outline'){
  const l=make('label',undefined,root);l.style.cssText='display:flex;gap:8px;align-items:center;font-size:12px';
  link=make('input',undefined,l);link.type='checkbox';link.checked=true;link.dataset.boundaryLink='';link.style.cssText='width:22px;height:22px;flex:0 0 22px';
  l.append(document.createTextNode('Aynı mevcut kitle sınırına sahip radyeleri birlikte düzenle.'));
  make('small','Farklı sınırı olan radyeler kendi “Radye temeli düzenle” aracıyla değiştirilir. Bağlı döşeme kenarları güncellenir.',root);
 }
 const status=make('div',undefined,root);status.dataset.boundaryStatus='';status.setAttribute('role','status');status.style.cssText='font-size:13px;overflow-wrap:anywhere;min-height:20px';
 const actions=make('div',undefined,root);actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
 const cancel=make('button','Vazgeç',actions),apply=make('button','Uygula',actions);apply.style.cssText='flex:1;background:#24564d;border-color:#65c9b4;min-height:44px';cancel.style.minHeight='44px';
 const read=()=>inputs.map(e=>{if(!e.value.trim()||!Number.isFinite(e.valueAsNumber))throw Error('Her kenar için geçerli sayı girin.');return e.valueAsNumber});
 function draw(next){
  const c=preview.getContext('2d'),W=preview.width,H=preview.height;if(!c)return;const poly=[...points,...(next??[])],xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
  const scale=Math.min((W-84)/Math.max(1,xmax-xmin),(H-60)/Math.max(1,ymax-ymin)),to=p=>[W/2+(p[0]-(xmin+xmax)/2)*scale,H/2+(p[1]-(ymin+ymax)/2)*scale];
  c.clearRect(0,0,W,H);
  function stroke(p,color,dash,fill){c.beginPath();p.forEach((q,i)=>i?c.lineTo(...to(q)):c.moveTo(...to(q)));c.closePath();if(fill){c.fillStyle=fill;c.fill()}c.strokeStyle=color;c.lineWidth=3;c.setLineDash(dash);c.stroke();c.setLineDash([])}
  if(next)stroke(next,'#68efca',[],'#254c4a');stroke(points,'#a0b3c0',[7,5]);
  c.font='bold 19px system-ui';c.textAlign='center';c.textBaseline='middle';
  points.forEach((a,i)=>{const b=points[(i+1)%points.length],k=to([(a[0]+b[0])/2,(a[1]+b[1])/2]);c.beginPath();c.arc(...k,12,0,Math.PI*2);c.fillStyle='#153c42';c.fill();c.strokeStyle='#a5f1dd';c.lineWidth=1.5;c.stroke();c.fillStyle='#eafcf7';c.fillText(String(i+1),...k)});
 }
 function refresh(){
  try{
   const offsets=read(),hasChange=offsets.some(v=>v!==0),next=hasChange?miniCadBoundaryEdit.offsetPolygon(points,offsets):points;
   draw(next);status.textContent='Alan: '+(areaOf(points)/10000).toFixed(2)+' → '+(areaOf(next)/10000).toFixed(2)+' m²';apply.disabled=!hasChange;
  }catch(err){draw(null);status.textContent='Geçersiz sınır: '+(err.message||'Kenarları kontrol edin.');apply.disabled=true}
 }
 inputs.forEach(e=>e.oninput=refresh);
 allButton.onclick=()=>{if(!all.value.trim()||!Number.isFinite(all.valueAsNumber)){status.textContent='Tüm kenarlar için geçerli sayı girin.';return}inputs.forEach(e=>e.value=all.value);refresh()};
 cancel.onclick=()=>{mgr.hidden=true;msg('Sınır düzenleme iptal edildi; proje değişmedi.')};
 apply.onclick=()=>{
  try{
   if(fi!==floorIndex||JSON.stringify(M)!==sourceKey)throw Error('Model veya aktif kat değişti; düzenleme panelini yeniden açın.');
   const offsets=read();if(!offsets.some(v=>v!==0))throw Error('Değişiklik yok.');
   const result=miniCadBoundaryEdit.apply(original,{kind,floorIndex,raftId,offsets,linkIdenticalRafts:!!link?.checked});
   // Preserve the normal validation, slab/opening, parapet, undo and save path.
   if(!change(()=>{M=result.model})){status.textContent=$('status').textContent;return}
   pending=null;outlineDraft=null;obDraft=null;slabDraft=[];axisSel=null;selected=kind==='raft'?raftId:null;
   mgr.hidden=true;setup();fit();
   const count=Array.isArray(result.updatedRafts)?result.updatedRafts.length:Number(result.updatedRafts)||0;
   msg(title+': '+(areaOf(result.oldPoints)/10000).toFixed(2)+' → '+(areaOf(result.newPoints)/10000).toFixed(2)+' m². '+(kind==='outline'&&count?count+' bağlı radye güncellendi. ':'')+'Geri Al ile önceki sınır korunur.');
   window.Kutuk.record('sinir_duzenleme',{kind,floorIndex,raftId,offsets,updatedRafts:count},true)
  }catch(err){status.textContent='İşlem yapılmadı: '+(err.message||'Geçersiz sınır.')}
 };
 refresh();
}
