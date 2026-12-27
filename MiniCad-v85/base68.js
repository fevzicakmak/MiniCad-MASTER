
function actions68(a,c,raw,split=false){
 if(!live65d.current(a,raw)||!a.liveSolved||a.realDesignAllowed!==false||!a.solutions.includes(c)||c.status!=='EXPERIMENT_SOLVED')throw Error('Güncel 3B çözüm gerekli.');
 const data=amBuild(),raft=data.foundations[0],audit=a.audit;
 if(data.foundations.length!==1||audit.raftMesh68.length!==1)throw Error('Tek radye gerekli.');
 const bottom=data.elements.filter(e=>e.floor===0&&['Kolon','Perde'].includes(e.type));
 const sections=floor18(M,M.floors[0]).supports;
 if(!bottom.length||bottom.length!==sections.length)throw Error('Taban kesitleri eksik.');
 const nodes=audit.nodes,react=c.result.constraintReaction;
 const z0=raft.ring[0][2]/100,h=raft.thickness;
 const mid=z0-h/200;
 const sum=Array(6).fill(0),scale=Array(6).fill(0);
 function accumulate(target,v,arm){
  const m=load52Cross(arm,v);
  for(let i=0;i<6;i++){
   const value=v[i]+(i>=3?m[i-3]:0);
   target[i]+=value;
   if(target===sum)scale[i]+=Math.abs(value);
  }
 }
 for(const n of nodes)if(n.element!==raft.element){
  const v=n.dofs.map(j=>audit.G[j-1]*c.g+audit.Q[j-1]*c.q);
  accumulate(sum,v,[n.xyzM[0],n.xyzM[1],n.xyzM[2]-mid]);
 }
 // A foundation-side DOF must belong to exactly one support coupling.
 const index=dofIndex58(nodes,react.length),owners=new Map();
 const parts=new Map(),rows=audit.constraints.map((r,i)=>({...r,id:'MPC:'+i}));
 const basis=split?integrate67y.basis(react.length,rows):null;
 const solution=split?integrate67y.solve(basis,react):null;
 if(split&&!(solution.relativeResidual<=1e-7))throw Error('Kısıt çözümü tutarsız.');
 for(const [i,row] of rows.entries()){
  const terms=row.terms.filter(t=>t.coef!==0);
  const ids=terms.filter(t=>index.get(t.dof).station.element===raft.element);
  if(!ids.length)continue;
  const keys=new Set(terms.map(t=>index.get(t.dof).station.element).filter(k=>k!==raft.element));
  if(!keys.size&&row.kind==='diagnostic-shell-normal-gauge')continue;
  if(keys.size!==1||!bottom.some(e=>keys.has(e.key)))throw Error('Radye bağı tek mesnete atanamadı.');
  const key=[...keys][0];
  if(split&&basis.ambiguous.has(i))throw Error('Radye bağı belirsiz.');
  for(const {dof,coef} of ids){
   if(split){
    if(!parts.has(dof))parts.set(dof,new Map());
    const m=parts.get(dof);
    m.set(key,(m.get(key)??0)+solution.representative[i]*coef);
   }
   if(!split&&owners.has(dof)&&owners.get(dof)!==key)throw Error('Ortak temel serbestliği ayrıştırılamadı.');
   owners.set(dof,key);
  }
 }
 for(const n of nodes)if(n.element===raft.element)for(const id of n.dofs)
  if(!owners.has(id)&&Math.abs(react[id-1])>1e-6)throw Error('Atanmamış radye tepkisi.');
 for(const [id,m] of parts){
  const total=[...m.values()].reduce((a,b)=>a+b,0);
  if(!(Math.abs(total-react[id-1])<=1e-7*Math.max(1,Math.abs(total))))throw Error('Radye düğüm tepkisi tutarsız.');
 }
 const points=bottom.map((e,i)=>{
  const {pieces,name}=sections[i],{A,x,y}=section18(pieces);
  if(e.name!==name||!data.contacts.some(o=>o.a===e.key&&o.b===raft.element&&o.kind==='foundation-contact')||
    window.polygonClipping.difference(pieces,[raft.ring.map(p=>p.slice(0,2))]).length)throw Error(name+' · Radye teması eksik.');
  const ends=nodes.filter(n=>n.element===raft.element&&n.dofs.some(id=>split?parts.get(id)?.has(e.key):owners.get(id)===e.key));
  if(!ends.length)throw Error(name+' · Radye bağlantısı yok.');
  const action=Array(6).fill(0);
  for(const n of ends){
   const v=n.dofs.map(id=>split?(parts.get(id)?.get(e.key)??0):owners.get(id)===e.key?react[id-1]:0);
   const arm=[n.xyzM[0],n.xyzM[1],n.xyzM[2]-mid];
   accumulate(sum,v.map(t=>-t),arm);
   accumulate(action,v,[arm[0]-x/100,arm[1]-y/100,arm[2]]);
  }
  return {name,pieces,A,x:x/100,y:y/100,P:-action[2],Mx:action[3],My:action[4],action};
 });
 if(sum.some((v,i)=>!Number.isFinite(v)||Math.abs(v)>1e-6*Math.max(1,scale[i])))throw Error('Taban etkileri dış yüklerle dengede değil. '+sum.map(v=>v.toExponential(2)).join(' '));
 return {points,sum,raft,h};
}

function replay68(a,c,raw,split=false){
 const {points,raft,h,sum}=actions68(a,c,raw,split);
 const f=a.input.foundations.find(x=>x.key===raft.element);
 const mat=a.input.elements.find(x=>x.key===raft.element);
 const nodes=a.audit.nodes.filter(x=>x.element===raft.element);
 const faces63=a.audit.raftMesh68[0].triangles;
 const mesh=mesh64({nodes,faces63});
 const uniform=c.g*(mat.gamma*h/100+mat.g)+c.q*mat.q;
 const result=plate64(mesh,{E:mat.E,nu:mat.nu,k:f.ks,h},uniform,points,true);
 check64(mesh,result,uniform,points);
 if(Math.abs(result.reaction-c.result.totalReactionKN)>1e-6*Math.max(1,Math.abs(result.reaction)))
  throw Error('Radye ve 3B çözüm toplam tepkileri uyuşmuyor.');
 return {points,result,uniform,sum};
}

$('base68').onclick=()=>{
 managerMode='axisTrim';mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;
 const root=make('section',undefined,mgr);root.style.cssText='display:grid;gap:10px;min-width:0;overflow-wrap:anywhere';
 const head=make('div',undefined,root);head.className='floorHead';
 make('h2','3B → Radye',head);
 make('button','Kapat',head).onclick=()=>mgr.hidden=true;
 make('small','Deneysel tek radye çözümü. Yalnız bu formdaki yükler ve brüt öz ağırlık kullanılır. Kayıtlı döşeme yüklerini aşağıdaki düğmeyle alabilirsiniz. Kiriş tekil yükleri ayrıca seçilir. Kat noktaları seçilirse yükler döşeme üçgeninin düğümlerine dağıtılır. Geçici girdiler projeye kaydedilmez. Perde aktarımı doğrulanmadı. Tasarım kilitli.',root);
 const t=live65d.template();
 if(t.foundations.length!==1){make('p','Tek radye gerekli.',root);return}
 function input(label,parent=root,value=''){
  const v=make('input',undefined,make('label',label,parent));
  v.style.cssText='width:100%;min-width:0;font-size:16px';v.value=value;return v;
 }
 const source=input('Malzeme, yük ve zemin verilerinin kaynağı');
 const fields=['Ortak E (MPa)','Poisson oranı','Birim ağırlık (kN/m³)','Yatak katsayısı (kN/m³)','Toplam Kx (kN/m)','Toplam Ky (kN/m)','Kütle Q katsayısı','Ağ aralığı (cm)'].map((s,i)=>input(s,root,i===7?'100':''));
 make('small','Her eleman için öz ağırlık hariç düzgün düşey ek yükleri girin. Boş değer kabul edilmez. G ve Q kütleye katılır.',root);
 const fill=make('button','Kayıtlı döşeme yüklerini al',root);
 const floorCount=M.floors.reduce((n,f)=>n+(f.vertical30?.points?.length||0),0);
 const beamCount=M.floors.reduce((n,f)=>n+f.e.filter(e=>e.type==='Kiriş'&&e.beam54?.P>0).length,0);
 const pointMode=make('select',undefined,root);
 pointMode.hidden=!beamCount;
 pointMode.setAttribute('aria-label','Tekil kiriş yükleri');
 make('option','Tekil kiriş yüklerini dışarıda bırak',pointMode);
 make('option',beamCount+' tekil kiriş yükünü dahil et',pointMode);
 const floors=make('select',undefined,root);
 floors.hidden=!floorCount;
 floors.setAttribute('aria-label','Kat nokta yükleri');
 make('option','Kat nokta yüklerini dışarıda bırak',floors);
 make('option',floorCount+' kat nokta yükünü dahil et',floors);
 const warning=make('strong',undefined,root);
 function update74(){
  const count=(floors.selectedIndex?0:floorCount)+(pointMode.selectedIndex?0:beamCount);
  warning.textContent=count?'Kapsam dışı tekil yük sayısı '+count+' · Sonuç tüm proje yüklerini içermez.':'';
 }
 update74();
 floors.onchange=pointMode.onchange=()=>{update74();confirm.checked=false;rev++;out.replaceChildren()};
 const beamFill=make('button','Kayıtlı kiriş yüklerini al',root);
 const note=make('div','Yalnız boş alanlar doldurulur. Önce ortak birim ağırlığı girin.',root);
 note.setAttribute('role','status');
 const grid=make('div',undefined,root);grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px';
 const loads=t.elements.map(e=>['G','Q'].map(k=>input(e.label+' '+k+' (kN/'+(e.kind==='line'?'m':'m²')+')',grid)));
 const confirm=input('Girdileri ve deney kapsamını kontrol ettim');confirm.type='checkbox';confirm.style.width='24px';
 const pre=make('button','Yükleri önceden kontrol et',root);
 const go=make('button','3B çöz ve radyeye aktar',root),out=make('div',undefined,root);
 const read=v=>v.value.trim()?Number(v.value.replace(',','.')):NaN;
 const fmt=v=>v.toLocaleString('tr-TR',{maximumFractionDigits:5});
 let rev=0;
 root.oninput=e=>{if(!out.contains(e.target)){rev++;out.replaceChildren()}};
 const imported=new Map();
 const storage=draft78(t),inputs=[source,...fields,...loads.flat()];
 const bar=make('div',undefined,root);
 source.parentElement.before(bar);
 bar.style.cssText='display:grid;gap:6px';
 const saveDraft=make('button','Radye taslağını kaydet',bar);
 const loadDraft=make('button','Taslağı geri yükle',bar);
 const undoDraft=make('button','Geri yüklemeyi geri al',bar);
 undoDraft.hidden=true;
 let previous=null;
 undoDraft.onclick=()=>{
  if(!previous)return;
  if(live65d.template().modelHash!==t.modelHash){draftStatus.textContent='Model değişti. Formu yeniden açın.';return}
  applyDraft(previous);previous=null;undoDraft.hidden=true;
  draftStatus.textContent='Önceki form değerlerine dönüldü.';
 };
 root.addEventListener('input',e=>{
  if(out.contains(e.target)||e.target===confirm)return;
  previous=null;undoDraft.hidden=true;
  draftStatus.textContent='Form değişti. Taslak kendiliğinden güncellenmez.';
 });
 const draftStatus=make('small','Bu tarayıcıda aynı proje ve model için tek taslak saklanır. Onay ve sonuçlar kaydedilmez.',bar);
 draftStatus.setAttribute('role','status');
 function capture(){
  return {values:inputs.map(x=>x.value),origins:loads.flat().map(x=>imported.has(x)?imported.get(x).beam?'beam':'slab':'manual'),floor:floors.selectedIndex===1,beam:pointMode.selectedIndex===1};
 }
 function applyDraft(d){
  inputs.forEach((x,i)=>x.value=d.values[i]);
  floors.selectedIndex=Number(d.floor);pointMode.selectedIndex=Number(d.beam);
  imported.clear();
  d.origins.forEach((origin,j)=>{
   if(origin==='manual')return;
   const i=Math.floor(j/2),k=j%2,x=loads[i][k];
   imported.set(x,{i,k,value:read(x),beam:origin==='beam'});
  });
  update74();rev++;out.replaceChildren();confirm.checked=false;
  note.textContent='Yükleri ve kaynak bilgilerini yeniden kontrol edin.';
 }
 saveDraft.onclick=()=>{
  try{
   const d=capture();
   storage.save(d.values,d.origins,d.floor,d.beam);
   draftStatus.textContent='Taslak bu tarayıcıya kaydedildi. Yeni kayıt önceki taslağın yerini alır.';
  }catch(e){draftStatus.textContent='Taslak kaydedilemedi. '+e.message}
 };
 loadDraft.onclick=()=>{
  try{
   const d=storage.read();
   if(!d){draftStatus.textContent='Bu proje ve model için kayıtlı taslak yok.';return}
   previous=capture();applyDraft(d);undoDraft.hidden=false;
   draftStatus.textContent='Taslak yüklendi. Hesap için yeniden onaylayın.';
  }catch(e){draftStatus.textContent='Taslak yüklenemedi. '+e.message}
 };
 fill.onclick=beamFill.onclick=event=>{
  const beam=event.currentTarget===beamFill;
  try{
   const rows=beam?beams73(t,pointMode.selectedIndex===1):slabs72(t,read(fields[2]));
   note.replaceChildren();
   if(!rows.length){note.textContent=beam?'Kayıtlı yayılı kiriş yükü yok.':'Kayıtlı döşeme yükü yok.';return}
   let count=0;
   for(const {i,label,g,q} of rows){
    const status=[g,q].map((value,k)=>{
     const input=loads[i][k],key=k?'Q':'G';
     if(beam&&!value)return key+' için kayıt yok';
     if(value===null)return 'G elle kontrol edilmeli, öz ağırlık ayrılmamış';
     if(input.value.trim())return key+' korundu';
     input.value=String(value);
     imported.set(input,{i,k,value,beam});
     count++;
     return key+' alındı';
    });
    make('div',label+' · '+status.join(' · '),note);
   }
   if(count){previous=null;undoDraft.hidden=true;draftStatus.textContent="Yükler değişti. Taslağı yeniden kaydedebilirsiniz.";rev++;out.replaceChildren();confirm.checked=false}
  }catch(err){note.textContent=err.message}
 };
 root.addEventListener('input',e=>{
  if(imported.delete(e.target))note.textContent='Yük elle değiştirildi. Alanları tekrar kontrol edin.';
 });
 const check=make('button','Katlar arası perde bağlantısını dene',root);
 const shared=make('button','Perdeli modeli radyeye aktar · deney',root);
 const building=make('button','3B çöz ve çubuk kuvvetlerini incele',root);
 const modal=make('button','Modal analiz · İlk 6 mod',root);
 const auto=make('button','Modal analiz · Otomatik',root);
 go.before(building,auto,modal);
 out.before(check,shared);
 make('small','Bağlantı deneyi yalnız birleşimleri inceler. Perdeli aktarım ayrıca radye tepkilerini hesaplar.',root);
 auto.onclick=modal.onclick=building.onclick=pre.onclick=go.onclick=check.onclick=shared.onclick=async event=>{
  const automatic=event.currentTarget===auto;
  const modalRun=automatic||event.currentTarget===modal;
  const preview=event.currentTarget===pre;
  auto.disabled=modal.disabled=building.disabled=pre.disabled=true;
  const trial=event.currentTarget===check;
  const split=event.currentTarget===shared;
  shared.disabled=check.disabled=true;
  const token=++rev;
  go.disabled=true;out.textContent='Aktif proje çözülüyor…';
  try{
   await new Promise(done=>setTimeout(done,40));
   if(token!==rev||!root.isConnected||mgr.hidden)return;
   const [E,nu,gamma,ks,kx,ky,psi,h]=fields.map(read),src=source.value.trim();
   if(preview){
    const errors=issues77(t,src,fields.map(read),loads.map(pair=>pair.map(read)),{floor75:floors.selectedIndex===1,points74:pointMode.selectedIndex===1});
    if(errors.length){
     out.replaceChildren();
     make('strong','Ön kontrol · '+errors.length+' uyarı. Düzeltmek için satıra dokunun.',out);
     const all=[...fields,...loads.flat()];
     for(const [msg,id] of errors){
      const button=make('button',msg,out);
      button.style.cssText='width:100%;white-space:normal;margin-top:6px';
      button.onclick=()=>{const target=id===-1?source:all[id];target.focus();target.scrollIntoView({block:'center'})};
     }
     return;
    }
   }
   const beamSummary=[];
   if(imported.size){
    const rows=[];
    const types=new Set([...imported.values()].map(v=>v.beam));
    if(types.has(false))rows.push(...slabs72(t,gamma));
    if(types.has(true))rows.push(...beams73(t,pointMode.selectedIndex===1));
    for(const [input,{i,k,value}] of imported){
     const row=rows.find(r=>r.i===i);
     if(row?.L)beamSummary.push(row.label+' · '+(k?'Q':'G')+' '+fmt(value)+' kN/m × '+fmt(row.L)+' m = '+fmt(value*row.L)+' kN');
     if(!row||read(input)!==value||(k?row.q:row.g)!==value)throw Error('Aktarılan yükler değişti. Formu yeniden açın.');
    }
   }
   const usePoints=pointMode.selectedIndex===1;
   if(usePoints){
    const pts=points74(amBuild());
    if(!pts.length||pts.length!==beamCount)throw Error('Tekil yük listesi değişti.');
    for(const p of pts)beamSummary.push(p.label+' · '+p.kind+' '+fmt(p.P)+' kN · A ucundan '+fmt(p.d)+' m');
   }
   const raw={...t,floor75:floors.selectedIndex===1,points74:usePoints,source:src,confirm:confirm.checked,h,psi,
    elements:t.elements.map((e,i)=>({...e,E,nu,gamma,g:read(loads[i][0]),q:read(loads[i][1]),massG:true,massQ:true,source:src})),
    foundations:[{...t.foundations[0],ks,kx,ky,source:src}]};
   if(modalRun){
    const model=modal84(raw);
    const active=()=>token===rev&&root.isConnected&&!mgr.hidden;
    const reply=automatic
     ?await search85(model,active,n=>out.textContent=n+' mod çözülüyor · X ve Y hedefi %95')
     :await new Promise(resolve=>sparse63eWorker(model.d,6,resolve));
    if(!active()||!reply)return;
    if(reply.error)throw Error(reply.error);
    if(live65d.template().modelHash!==t.modelHash)throw Error('Model değişti. Formu yeniden açın.');
    const r=reply.result,shape=automatic?reply.shape:shapes84(model,r);
    out.replaceChildren();
    make('strong','Doğal titreşim · Ön inceleme',out);
    make('p','Brüt kesitler ve radye dahil. G + ψQ altında temas sabit tutulur. Hareket görsel olarak büyütülür. Mod sırası ve yeterliliği garanti edilmez. Spektrum ve deprem tasarımı için kullanmayın.',out);
    if(automatic){
     make('strong',reply.complete?'X ve Y için %95 hedefine ulaşıldı.':'Mod sınırında %95 hedefine ulaşılamadı. Sonuçlar eksik.',out);
     for(const step of reply.history){
      const shares=step.quality.checks.map(({axis,ratio})=>'XY'[axis]+' '+(ratio===null?'—':'%'+(100*ratio).toFixed(3)));
      make('p',step.requested+' mod · '+shares.join(' · '),out);
     }
    }
    modes63fCanvas(model.g,shape,out,active);
    const ratios=a=>a.map(x=>x===null?'—':(100*x).toFixed(2)+'%').join(' / ');
    make('strong','Toplam etkin kütle payı X / Y / Z · '+ratios(r.cumulativeRatio),out);
    for(const m of r.modes)make('p',m.mode+'. mod · '+m.periodS.toFixed(5)+' s · '+m.frequencyHz.toFixed(3)+' Hz · '+ratios(m.effectiveRatio),out);
    return;
   }
   if(preview){
    out.replaceChildren();
    if(!confirm.checked){
     make('strong','Alanlar dolduruldu. Ağ kontrolü için girdileri onaylayıp ön kontrolü tekrarlayın.',out);
    }else{
     const input=live65d.input(raw);
     const mesh=live65dMesh(input.h,input);
     if(!mesh.b61.loads.loadVectors.Q.some(v=>v!==0))throw Error('Q yük vektörü boş.');
     make('strong','Yükler ve ağ kontrol edildi. Statik çözüm yapılmadı.',out);
    }
    const rows=ledger76(raw,(i,k)=>imported.has(loads[i][k]));
    for(const row of rows)if(row.unit==='kN'&&row.state==='Kayıttan')row.state=confirm.checked?'Ağa aktarıldı':'Seçildi · ağ bekliyor';
    renderRows77(out,rows,fmt,true);
    return;
   }
   if(trial){
    const test=wallTrial69(raw),reports=wallReport69(test,raw);
    out.replaceChildren();
    report76(out,test.a,raw,(i,k)=>imported.has(loads[i][k]),fmt);
    make('strong','Deneysel perde sürekliliği · '+test.audit.pairs.length+' birleşim',out);
    make('p','Yalnız eşleşen yüzlerde bağlantı dengesi. Kesit dayanımı doğrulanmadı. Radye aktarımı kapalı.',out);
    for(const c of reports){
     make('h4',c.name,out);
     c.interfaces.forEach((i,j)=>{
      const pair=test.audit.pairs[j];
      make('p',i.lowerId+' ↔ '+i.upperId+' · '+fmt(pair.zM)+' m · alt/üst Fz '+fmt(i.lower.force[2])+' / '+fmt(i.upper.force[2])+' kN',out);
     });
    }
    return;
   }
   const test=split?wallTrial69(raw):null;
   if(test)wallReport69(test,raw);
   const a=test?test.a:live65d.run(raw,()=>{},true);
   const current=()=>{if(token===rev&&live65d.current(a,raw))return true;out.textContent='Girdiler değişti. Yeniden çözün.';return false};
   if(!current())return;
   out.replaceChildren();
   report76(out,a,raw,(i,k)=>imported.has(loads[i][k]),fmt);
   if(event.target===building){
    panel80(out,a,raw,current,fmt);
    return;
   }
   if(split)try{panel80(out,a,raw,current,fmt)}catch(err){make('p',err.message,out)}
   if(raw.floor75){
    const list=make('details',undefined,out);
    make('summary','Aktarılan kat noktaları · '+floorCount,list);
    for(const f of M.floors)for(const p of f.vertical30?.points??[])
     make('p',f.name+' · '+p.kind+' '+fmt(p.P)+' kN · X '+fmt(p.x)+' cm · Y '+fmt(p.y)+' cm',list);
    make('small','Düğüm dağılımı kuvveti ve momenti korur. Yerel gerilme veya zımbalama kontrolü sağlamaz.',list);
   }
   if(warning.textContent)make('strong',warning.textContent,out);
   if(beamSummary.length){
    const list=make('details',undefined,out);
    make('summary','Aktarılan kiriş yükleri · '+beamSummary.length,list);
    for(const line of beamSummary)make('p',line,list);
   }
   if(imported.size)make('p','Kayıtlardan kullanılan alan sayısı '+imported.size+' · Beton öz ağırlığı 3B modelde bir kez hesaplandı.',out);
   if(split)make('strong','Deneysel perde sürekliliği · '+test.audit.pairs.length+' birleşim · Ortak düğüm tepkileri ayrıştırılıyor. Tasarım için kullanmayın.',out);
   make('p','Tek yönlü yeniden çözüm · Net kesite N, Mx ve My aktarılır. Fx, Fy ve Mz yalnız dengede izlenir. Radye öz ağırlığı ve ek yükleri bir kez eklenir. Üstyapıya geri besleme yoktur.',out);
   const comparison=make('section',undefined,out),pairs=[];
   for(const c of a.solutions){
    const d=make('details',undefined,out);d.open=c===a.solutions[0];
    make('summary',c.name,d);
    try{
     const {points,result,uniform}=replay68(a,c,raw,split);
     make('strong','Radye tepkisi '+fmt(result.reaction)+' kN',d);
     make('p','Radye yayılı yükü '+fmt(uniform)+' kPa · En büyük oturma '+fmt(result.peak)+' mm',d);
     for(const p of points)if(p.P< -1e-6)make('strong',p.name+' · Eksenel çekme var. Bağlantıyı inceleyin.',d);
     for(const p of points)make('p',p.name+' · N '+fmt(p.P)+' kN · Mx '+fmt(p.Mx)+' · My '+fmt(p.My)+' kN·m',d);
     if(result.transfers.some(x=>x.bounds[0]< -1e-7))make('strong','Kesitte çekme var. Ankrajı inceleyin.',d);
     const map=map63(d,result.foundation,result.pressure,fmt,current);
     pairs.push({name:c.name,result,map});
    }catch(err){make('p','Aktarım durdu. '+err.message,d)}
   }
   try{panel79(comparison,pairs,current,fmt)}
   catch(e){comparison.textContent='Karşılaştırma yapılamadı. '+e.message}
  }catch(err){if(token===rev)out.textContent=err.message}
  finally{auto.disabled=modal.disabled=building.disabled=pre.disabled=go.disabled=check.disabled=shared.disabled=false}
 };
};

function wallTrial69(raw){
 if(wallContinuity68cEnabled||wallContinuity68eEnabled||wallContinuity68bEnabled||wallRefinement67q!==null)throw Error('Başka bir perde deneyi açık.');
 const saved=wallContinuity68cAudit;
 try{
  wallContinuity68cAudit=null;
  wallContinuity68cEnabled=true;
  const a=live65d.run(raw,()=>{},true),audit=wallContinuity68cAudit;
  if(!audit?.pairs.length||audit.addedRows!==audit.rankAfter-audit.rankBefore||
     !Number.isFinite(audit.rigidMotionMaxError)||audit.rigidMotionMaxError>1e-7||
     !a.liveSolved||a.realDesignAllowed!==false||a.solutions.length!==2||
     !a.solutions.every(c=>c.status==='EXPERIMENT_SOLVED'&&Number.isFinite(c.result.totalReactionKN)))
    throw Error('Eşleşmiş perde bağlantısı ve iki geçerli yük çözümü gerekli.');
  return {a,audit};
 }finally{
  wallContinuity68cEnabled=false;
  wallContinuity68cAudit=saved;
 }
}
function wallReport69({a,audit},raw){
 if(!live65d.current(a,raw))throw Error('Girdiler değişti.');
 return reference68d.evaluate(a,audit.pairs).cases.map(c=>{
  if(!(c.relativeResidual<=1e-6)||!c.interfaces.length||c.interfaces.some(i=>i.status!=='MPC_ACTION_REACTION_OK'))
   throw Error('Kat birleşim kuvvetleri güvenilir biçimde ayrıştırılamadı.');
  return {name:c.name,interfaces:c.interfaces};
 });
}

function slabs72(t,gamma){
 if(live65d.template().modelHash!==t.modelHash)throw Error('Proje değişti. Formu yeniden açın.');
 const byKey=new Map(amBuild().elements.map(e=>[e.key,e]));
 const rows=[];
 t.elements.forEach(({key,label},i)=>{
  const info=byKey.get(key);
  if(info?.type!=='Döşeme')return;
  const slab=M.floors[info.floor].e[info.sourceIndex],v=slab.gravity29;
  if(!v)return;
  const {g,q}=gravity29(slab);
  if(q>1000||v.include&&g>1000)throw Error(label+' · Yük aralık dışında.');
  if(v.include&&(!(gamma>=1&&gamma<=40)||gamma!==v.gamma))
   throw Error(label+' · Ortak birim ağırlık kayıtla eşleşmeli ('+v.gamma+' kN/m³).');
  rows.push({i,label,g:v.include?g:null,q});
 });
 return rows;
}

function beams73(t,includePoints=false){
 if(live65d.template().modelHash!==t.modelHash)throw Error('Proje değişti. Formu yeniden açın.');
 const a=amBuild(),nodes=new Map(a.nodes.map(n=>[n.id,n.xyz]));
 const rows=[];
 for(const e of a.elements){
  if(e.type!=='Kiriş')continue;
  const b=M.floors[e.floor].e[e.sourceIndex],v=b.beam54;
  if(v===undefined)continue;
  const i=t.elements.findIndex(x=>x.key===e.key&&x.kind==='line');
  if(i<0)throw Error(e.name+' · Kiriş eşleşmedi.');
  const label=t.elements[i].label;
  beamLoads54(M,{e:[b]});
  if(v.P&&!includePoints)throw Error(label+' · Tekil yük var. Önce tekil kiriş yüklerini dahil edin.');
  if(!v.q)continue;
  const L=a.members.filter(m=>m.element===e.key).reduce((s,m)=>{
   const u=nodes.get(m.from),w=nodes.get(m.to);
   return s+Math.hypot(...u.map((x,j)=>x-w[j]))/100;
  },0);
  const [x,y]=pt(b.a,M),[u,w]=pt(b.b,M);
  if(!(L>0&&Math.abs(L-Math.hypot(x-u,y-w)/100)<1e-7)||v.q>1000)
   throw Error(label+' · Açıklık veya yük aralığı uyuşmuyor.');
  rows.push({i,label,L,g:v.qKind==='G'?v.q:0,q:v.qKind==='Q'?v.q:0});
 }
 return rows;
}

function points74(data){
 const rows=[],nodes=new Map(data.nodes.map(n=>[n.id,n.xyz]));
 for(const e of data.elements.filter(e=>e.type==='Kiriş')){
  const b=M.floors[e.floor].e[e.sourceIndex],v=b.beam54;
  if(!v)continue;
  beamLoads54(M,{e:[b]});
  if(!v.P)continue;
  const A=pt(b.a,M),B=pt(b.b,M),L=Math.hypot(B[0]-A[0],B[1]-A[1]);
  const parts=data.members.filter(m=>m.element===e.key);
  const first=nodes.get(parts[0]?.from),last=nodes.get(parts.at(-1)?.to);
  if(!first||!last||A.some((x,j)=>Math.abs(last[j]-first[j]-(B[j]-x))>1e-5))
   throw Error(e.name+' · Analitik açıklık uyuşmuyor.');
  const xyz=first.map((x,j)=>x+(last[j]-x)*v.d*100/L);
  const dist=(a,b)=>Math.hypot(...a.map((x,j)=>x-b[j]));
  if(!parts.some(m=>[m.from,m.to].some(id=>dist(nodes.get(id),xyz)<1e-6))){
   const hit=parts.filter(m=>{
    const a=nodes.get(m.from),z=nodes.get(m.to);
    return Math.abs(dist(a,xyz)+dist(xyz,z)-dist(a,z))<1e-6;
   });
   if(hit.length!==1)throw Error(e.name+' · Tekil yük konumu belirsiz.');
   const m=hit[0],id='N'+(data.nodes.length+1);
   data.nodes.push({id,xyz,elements:[e.key]});
   data.members.splice(data.members.indexOf(m)+1,0,{...m,id:'M'+(data.members.length+1),from:id});
   m.to=id;
  }
  rows.push({key:e.key,label:e.floorName+' / '+e.name,xyz,d:v.d,P:v.P,kind:v.pKind});
 }
 return rows;
}
function station74(data,mesh,points,source){
 const stations=link49Build(data,mesh,true).stations;
 return points.map(p=>{
  const found=stations.filter(n=>n.element===p.key&&p.xyz.every((x,j)=>Math.abs(x/100-n.xyzM[j])<1e-8));
  if(found.length!==1)throw Error(p.label+' · Tekil yük düğümü eşleşmedi.');
  return {case:p.kind,kind:'point',nodeType:'frame',node:found[0].id,q:[0,0,-p.P],mass:true,source};
 });
}

// Linear triangular nodal distribution, coordinates in cm.
function distribute75({x,y},faces,nodes){
 const hits=[];
 for(const ids of faces){
  const [[a,b],[u,v],[r,s]]=ids.map(id=>nodes.get(id).xyz);
  const det=(u-a)*(s-b)-(v-b)*(r-a);
  if(!(Math.abs(det)>1e-10))throw Error('Geçersiz döşeme üçgeni.');
  const j=((x-a)*(s-b)-(y-b)*(r-a))/det,k=((u-a)*(y-b)-(v-b)*(x-a))/det;
  const w=[1-j-k,j,k];
  if(w.some(t=>t< -1e-10))continue;
  const parts=ids.map((id,i)=>({id,w:w[i]})).filter(t=>t.w>1e-10).sort((a,b)=>a.id-b.id);
  hits.push(parts);
 }
 if(!hits.length)return null;
 const parts=hits[0];
 if(hits.some(h=>h.length!==parts.length||h.some((p,i)=>p.id!==parts[i].id||Math.abs(p.w-parts[i].w)>1e-9)))
  throw Error('Çakışan döşeme üçgenleri.');
 if(parts.length<3){
  const edges=new Map();
  for(const ids of faces)for(let i=0;i<3;i++){
   const pair=[ids[i],ids[(i+1)%3]];
   if(!parts.every(p=>pair.includes(p.id)))continue;
   const key=pair.sort((a,b)=>a-b).join('/');
   edges.set(key,(edges.get(key)||0)+1);
  }
  if([...edges.values()].some(n=>n!==2))throw Error('Döşeme veya boşluk sınırındaki yükü kontrol edin.');
 }
 const sum=parts.reduce((s,p)=>s+p.w,0);
 for(const p of parts)p.w/=sum;
 if(![x,y].every((c,j)=>Math.abs(parts.reduce((s,p)=>s+p.w*nodes.get(p.id).xyz[j],0)-c)<1e-6))
  throw Error('Nokta yükü moment dengesi sağlanmadı.');
 return parts;
}

function floor75(data,mesh,source){
 const nodes=new Map(mesh.nodes.map(n=>[n.id,n])),loads=[];
 const slabs=new Map(data.elements.filter(e=>e.type==='Döşeme').map(e=>[e.key,e.floor]));
 M.floors.forEach((f,i)=>{
  const surfaces=mesh.surfaces.filter(s=>slabs.get(s.element)===i);
  for(const [j,p] of (f.vertical30?.points??[]).entries()){
   const label=f.name+' · Nokta '+(j+1)+' · ';
   if(!p||![p.P,p.x,p.y].every(Number.isFinite)||p.P<=0||!['G','Q'].includes(p.kind))throw Error(label+'Pozitif yük, konum ve G/Q sınıfı gerekli.');
   const hits=surfaces.map(s=>distribute75(p,s.triangles,nodes)).filter(Boolean);
   if(hits.length!==1)throw Error(label+'Tek bir döşeme içinde olmalı. Boşlukları ve çakışmaları kontrol edin.');
   for(const {id,w} of hits[0])loads.push({case:p.kind,kind:'point',nodeType:'shell',node:id,q:[0,0,-p.P*w],mass:true,source});
  }
 });
 if(!loads.length)throw Error('Kat nokta yükü bulunamadı.');
 return loads;
}

function ledger76(raw,fromRecord){
 const byKey=new Map(raw.elements.map((e,i)=>[e.key,i])),rows=[];
 for(const info of amBuild().elements){
  const {key,floor,sourceIndex,type}=info,i=byKey.get(key);
  const e=M.floors[floor].e[sourceIndex],label=info.floorName+' / '+info.name;
  const add=(kind,value,unit,unclear=false)=>{
   const k=kind==='G'?0:kind==='Q'?1:-1;
   const actual=k<0?null:raw.elements[i][k?'q':'g'];
   const state=unclear||k<0?'Kontrol gerekli':fromRecord(i,k)?'Kayıttan':actual===value?'Elle eşleşti':'Farklı değer';
   rows.push({label,kind,value,unit,actual,state});
  };
  if(type==='Döşeme'&&e.gravity29){
   const v=e.gravity29;
   add('G',v.g,'kN/m²',v.include!==true||v.gamma!==raw.elements[i].gamma);
   add('Q',v.q,'kN/m²');
  }
  if(type==='Kiriş'&&e.beam54){
   const v=e.beam54;
   if(v.q)add(v.qKind,v.q,'kN/m');
   if(v.P)rows.push({label:label+' · A+'+v.d+' m',kind:v.pKind,value:v.P,unit:'kN',state:raw.points74?'Kayıttan':'Hariç'});
  }
 }
 for(const f of M.floors)for(const p of f.vertical30?.points??[])
  rows.push({label:f.name+' · ('+p.x+', '+p.y+') cm',kind:p.kind,value:p.P,unit:'kN',state:raw.floor75?'Kayıttan':'Hariç'});
 return rows;
}

function totals76(a){
 const sum={};
 for(const kind of ['G','Q']){
  const total=-a.loadTotals[kind].force[2];
  const vertical=a.audit.nodes.reduce((s,n)=>s-a.audit[kind][n.dofs[2]-1],0);
  if(!(Number.isFinite(total)&&Math.abs(total-vertical)<=1e-7*Math.max(1,Math.abs(total))))
   throw Error(kind+' düşey yük toplamı düğüm kayıtlarıyla uyuşmuyor.');
  sum[kind]=total;
 }
 for(const c of a.solutions){
  const expected=c.g*sum.G+c.q*sum.Q;
  if(!(Math.abs(c.result.totalReactionKN-expected)<=1e-6*Math.max(1,Math.abs(expected))))
   throw Error(c.name+' düşey yük ve temel tepkisi uyuşmuyor.');
 }
 return sum;
}

function report76(out,a,raw,fromRecord,fmt){
 const totals=totals76(a),rows=ledger76(raw,fromRecord);
 make('strong','Radye dahil düşey yükler · G '+fmt(totals.G)+' kN · Q '+fmt(totals.Q)+' kN',out);
 renderRows77(out,rows,fmt,false);
}
function renderRows77(out,rows,fmt,preview){
 if(!rows.length)return;
 const issue=r=>!['Kayıttan','Elle eşleşti','Ağa aktarıldı'].includes(r.state);
 const count=rows.filter(issue).length;
 const list=make('details',undefined,out);
 list.open=count>0;
 make('summary','Kayıtlı yüklerin karşılaştırması · '+rows.length+' satır · '+count+' inceleme',list);
 make('small',preview?'Yalnız kayıtlı ek yükler karşılaştırılır.':'Toplamlar öz ağırlığı ve form girdilerini içerir. Liste yalnız kayıtlı ek yükleri karşılaştırır. Elle eşleşme aynı sayısal değeri belirtir.',list);
 for(const r of rows.sort((a,b)=>Number(issue(b))-Number(issue(a)))){
  const saved=Number.isFinite(r.value)?fmt(r.value):'geçersiz';
  const actual=Number.isFinite(r.actual)?' · Form '+fmt(r.actual)+' '+r.unit:'';
  const line=make('p',r.state+' · '+r.label+' · '+(r.kind||'Sınıfsız')+' '+saved+' '+r.unit+actual,list);
  if(issue(r))line.style.color='#ffce83';
 }
}

function pointQ77(s){
 return M.floors.some(f=>
  (s.floor75===true&&f.vertical30?.points?.some(p=>p?.kind==='Q'&&Number.isFinite(p.P)&&p.P>0))||
  (s.points74===true&&f.e.some(e=>e.type==='Kiriş'&&e.beam54?.pKind==='Q'&&Number.isFinite(e.beam54.P)&&e.beam54.P>0)));
}

function issues77(t,source,values,loads,options){
 const errors=[];
 if(t.modelHash!==live65d.template().modelHash)throw Error('Proje değişti. Formu yeniden açın.');
 if(!source||source.length>300)errors.push(['Veri kaynağı 1–300 karakter olmalı.',-1]);
 const limits=[['E (MPa)',1000,100000],['Poisson',0,.45],['Birim ağırlık',1,40],['Yatak katsayısı',1,1e7],['Kx',1,1e8],['Ky',1,1e8],['Kütle Q katsayısı',0,1],['Ağ aralığı (cm)',60,200]];
 limits.forEach(([name,min,max],i)=>{
  if(!(values[i]>=min&&values[i]<=max))errors.push([name+' · '+min+' – '+max,i]);
 });
 loads.forEach((pair,i)=>pair.forEach((v,k)=>{
  if(!(v>=0&&v<=1000))errors.push([t.elements[i].label+' · '+(k?'Q':'G')+' · 0 – 1000 '+(t.elements[i].kind==='line'?'kN/m':'kN/m²'),8+2*i+k]);
 }));
 if(!loads.some(a=>a[1]>0)&&!pointQ77(options))errors.push(['Pozitif Q yükü girin veya kayıtlı tekil Q yükünü seçin.',9]);
 return errors;
}

function draft78(t){
 const project=activeId,model=t.modelHash,keys=t.elements.map(e=>e.key);
 const key='minicad.raft.v1.'+hash65a(JSON.stringify([project,model]));
 function verify(d){
  if(activeId!==project||live65d.template().modelHash!==model)throw Error('Proje değişti. Formu yeniden açın.');
  if(d?.version!==1||d.model!==model||d.project!==project||JSON.stringify(d.keys)!==JSON.stringify(keys)||
    !Array.isArray(d.values)||d.values.length!==9+2*keys.length||
    !d.values.every(v=>typeof v==='string'&&v.length<=1000&&!/[\r\n]/.test(v))||
    !Array.isArray(d.origins)||d.origins.length!==2*keys.length||
    !d.origins.every(x=>['manual','beam','slab'].includes(x))||
    typeof d.floor!=='boolean'||typeof d.beam!=='boolean')throw Error('Taslak bu modelle uyumlu değil.');
  return d;
 }
 function read(){
  const raw=localStorage.getItem(key);
  if(raw===null)return null;
  const {data,sum}=JSON.parse(raw);
  if(hash65a(JSON.stringify(data))!==sum)throw Error('Taslak bütünlüğü doğrulanamadı.');
  return verify(data);
 }
 function save(values,origins,floor,beam){
  const data=verify({version:1,project,model,keys,values,origins,floor,beam});
  localStorage.setItem(key,JSON.stringify({data,sum:hash65a(JSON.stringify(data))}));
 }
 return {read,save};
}

function compare79(results){
 if(results.length!==2)throw Error('İki geçerli radye çözümü gerekli.');
 const rows=results.map(r=>{
  const points=r.pressure.points,byId=new Map(points.map(n=>[n.id,n]));
  if(!points.length||points.length!==byId.size||!Number.isFinite(r.peak)||
     points.some(n=>![n.q,n.x,n.y,n.area].every(Number.isFinite)||n.area<=0||n.gap&&n.q!==0))
   throw Error('Basınç düğümleri geçersiz.');
  const total=points.reduce((s,n)=>s+n.area*n.q,0);
  if(!(Math.abs(total-r.reaction)<=1e-6*Math.max(1,Math.abs(total))))throw Error('Basınç toplamı uyuşmuyor.');
  const top=points.reduce((a,b)=>a.q>=b.q?a:b);
  const open=points.reduce((s,n)=>s+(n.gap?n.area:0),0);
  return {byId,top,open,peak:r.peak,reaction:r.reaction};
 });
 const [a,b]=rows;
 if(a.byId.size!==b.byId.size||JSON.stringify(results[0].foundation.faces63)!==JSON.stringify(results[1].foundation.faces63)||
    [...a.byId].some(([id,n])=>['x','y','area'].some(k=>n[k]!==b.byId.get(id)?.[k])))
  throw Error('İki çözümün radye ağları farklı.');
 return rows;
}

function link79(rows,maps,names,current,fmt,update){
 function pick(id,origin=-1){
  if(!current())return;
  const values=rows.map(r=>r.byId.get(id));
  maps.forEach((map,i)=>{
   const n=values[1-i];
   map.mark(id,names[1-i]+' · Aynı düğüm '+fmt(n.q)+' kPa'+(n.gap?' · Ayrıldı':''),origin!==i);
  });
  update(values);
 }
 maps.forEach((map,i)=>map.listen(id=>pick(id,i)));
 return pick;
}

function panel79(box,pairs,current,fmt){
 const rows=compare79(pairs.map(p=>p.result));
 const names=pairs.map(p=>p.name);
 box.style.cssText='display:grid;gap:8px;padding:10px;background:#102333;border-radius:12px;margin:10px 0';
 make('strong','Radye birleşim karşılaştırması',box);
 const table=make('table',undefined,box);
 table.style.cssText='width:100%;table-layout:fixed;font-size:14px;overflow-wrap:anywhere';
 function line(label,values,header=false){
  const tr=make('tr',undefined,table);
  [label,...values].forEach((v,i)=>{
   const cell=make(header||!i?'th':'td',v,tr);
   cell.style.cssText='border-bottom:1px solid #375067;padding:6px 2px;text-align:'+(i?'right':'left');
  });
 }
 line('Büyüklük',names.map(s=>'Yük '+s),true);
 for(const [label,read] of [['Tepki (kN)',r=>r.reaction],['Tepe (kPa)',r=>r.top.q],['Oturma (mm)',r=>r.peak],['Ayrılma¹ (m²)',r=>r.open]])
  line(label,rows.map(r=>fmt(read(r))));
 make('small','¹ Ayrılan düğümlerin alan payı. Tepe noktaları farklı olabilir. İki yük durumu ayrı değerlendirilir.',box);
 const detail=make('div',undefined,box);
 detail.setAttribute('aria-live','polite');
 const pick=link79(rows,pairs.map(p=>p.map),names,current,fmt,values=>{
  const n=values[0];
  detail.textContent='M'+n.id+' · X '+fmt(n.x)+' m · Y '+fmt(n.y)+' m';
  values.forEach((v,i)=>make('div',names[i]+' → '+fmt(v.q)+' kPa'+(v.gap?' · Ayrıldı':''),detail));
 });
 rows.forEach((r,i)=>make('button',names[i]+' tepesini göster · M'+r.top.id,box).onclick=()=>pick(r.top.id));
 pick(rows[0].top.id);
}

const metrics80=['N','Vy','Vz','T','My','Mz'];
function cut80(f,x){
 const [n,y,z,t,my,mz]=f.localEndForces,[qx,qy,qz]=f.localUniform;
 if(!(x>=0&&x<=f.lengthM))throw Error('Kesit parça dışında.');
 const v=[-n-qx*x,-y-qy*x,-z-qz*x,-t,-my-z*x-qz*x*x/2,-mz+y*x+qy*x*x/2];
 if(!v.every(Number.isFinite))throw Error('Kesit değerleri geçersiz.');
 return v;
}
function frames80(a,raw){
 if(!live65d.current(a,raw)||a.realDesignAllowed!==false||!a.liveSolved)throw Error('Güncel deneysel çözüm gerekli.');
 const elements=new Map(amBuild().elements.filter(e=>['Kolon','Kiriş'].includes(e.type)).map(e=>[e.key,e]));
 return a.solutions.map(c=>{
  const data=a.recovery.cases.filter(r=>r.name===c.name);
  if(c.status!=='EXPERIMENT_SOLVED'||data.length!==1)throw Error('Birleşim eşleşmedi.');
  const parts=data[0].frame.map(f=>{
   const element=elements.get(f.element);
   if(!element||!(f.lengthM>0)||f.localEndForces.length!==12||!f.localEndForces.every(Number.isFinite)||
    ![f.start80,f.end80].every(v=>v?.length===3&&v.every(Number.isFinite))||
    cut80(f,f.lengthM).some((v,i)=>Math.abs(v-f.localEndForces[6+i])>1e-7*Math.max(1,...f.localEndForces.map(Math.abs))))
    throw Error('Çubuk uç dengesi veya kimliği geçersiz.');
   return {element,f};
  });
  if(!parts.length||new Set(parts.map(p=>p.f.element)).size!==elements.size)throw Error('Çubuk kapsamı eksik.');
  return {name:c.name,parts};
 });
}

function chart80(box,f,k,fmt){
 const key=metrics80[k],unit=k<3?'kN':'kN·m',L=f.lengthM;
 const {min,max}=f.extrema[key],lo=Math.min(0,min.value),hi=Math.max(0,max.value);
 const X=x=>12+276*x/L,Y=v=>12+96*(hi-v)/(hi-lo||1);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 300 120');
 svg.style.cssText='width:100%;background:#0b1b29;border-radius:8px;touch-action:pan-y';
 svg.setAttribute('aria-label',key+' diyagramı');
 box.append(svg);
 function path(d,color){
  const el=document.createElementNS(svg.namespaceURI,'path');
  for(const [a,b] of Object.entries({d,stroke:color,'stroke-width':2,fill:'none'}))el.setAttribute(a,b);
  svg.append(el);return el;
 }
 const val=x=>cut80(f,x)[k];
 path('M12 '+Y(0)+'H288','#718799');
 path('M12 '+Y(val(0))+' Q150 '+Y(2*val(L/2)-(val(0)+val(L))/2)+' 288 '+Y(val(L)),'#53efd2');
 const bar=path('M12 6V114','#ffd17a');
 const cursor=make('input',undefined,box);
 cursor.type='range';cursor.min=0;cursor.max=L;cursor.step='any';cursor.style.width='100%';
 cursor.setAttribute('aria-label','Parça üzerinde kesit');
 const pos=make('strong',undefined,box);
 const table=make('table',undefined,box);table.style.cssText='width:100%;font-size:14px;text-align:right';
 const head=make('tr',undefined,table);
 for(const title of ['Yerel','Baş','Kesit','Son'])make('th',title,head);
 const cells=metrics80.map((m,i)=>{
  const tr=make('tr',undefined,table);
  if(i===k)tr.style.color='#53efd2';
  make('td',m,tr);make('td',fmt(cut80(f,0)[i]),tr);
  const cell=make('td',undefined,tr);make('td',fmt(cut80(f,L)[i]),tr);return cell;
 });
 function show(x){
  cursor.value=x;bar.setAttribute('d','M'+X(x)+' 6V114');
  pos.textContent='x = '+fmt(x)+' m · '+key+' = '+fmt(val(x))+' '+unit;
  cut80(f,x).forEach((v,i)=>cells[i].textContent=fmt(v));
 }
 cursor.oninput=()=>show(Number(cursor.value));
 svg.onclick=e=>show(L*Math.max(0,Math.min(1,(new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x-12)/276)));
 for(const [title,p] of [['En küçük',min],['En büyük',max]])
  make('button',title+' '+fmt(p.value)+' '+unit+' · '+fmt(p.x)+' m',box).onclick=()=>show(p.x);
 show(L/2);
}

function panel80(out,a,raw,current,fmt){
 const cases=frames80(a,raw),box=make('section',undefined,out);
 box.style.cssText='display:grid;gap:10px;min-width:0;overflow-wrap:anywhere';
 make('h3','Kiriş ve kolon kesit kuvvetleri',box);
 make('small','Deneysel düşey çözüm · Yerel +x yüzü, N çekme pozitif. N, Vy, Vz kN olarak, T, My, Mz kN·m olarak gösterilir. Her parçada x baştan ölçülür. Ara bağlantılarda iki tarafı ayrı inceleyin. Tasarım kilitli.',box);
 function select(label){
  const el=make('select',undefined,make('label',label,box));
  el.setAttribute('aria-label',label);
  el.style.cssText='display:block;width:100%;min-width:0;font-size:16px';return el;
 }
 const combo=select('Yük birleşimi'),floor=select('Sonuç katı'),member=select('Taşıyıcı eleman'),segment=select('Analiz parçası'),metric=select('Diyagram bileşeni');
 const contour=contour83(box,a,current,fmt);
 const view=viewer81(box,fmt,current,f=>{
  const all=cases[combo.selectedIndex].parts;
  const target=all.find(p=>p.f===f).element;
  floor.selectedIndex=floors.indexOf(target.floor);
  update({target:floor});
  member.selectedIndex=[...new Set(all.filter(p=>p.element.floor===target.floor).map(p=>p.element.key))].indexOf(target.key);
  update({target:member});
  segment.selectedIndex=all.filter(p=>p.element.key===target.key).findIndex(p=>p.f===f);
  update({target:segment});
 });
 const graph=make('div',undefined,box);graph.style.cssText='display:grid;gap:8px;min-width:0';
 const floors=[...new Set(cases[0].parts.map(p=>p.element.floor))];
 const options=(el,labels)=>{el.replaceChildren();labels.forEach(s=>make('option',s,el))};
 options(combo,cases.map(c=>'Durum '+c.name));
 options(floor,floors.map(i=>M.floors[i].name));
 options(metric,metrics80);metric.selectedIndex=4;
 function update(event){
  if(!current())return;
  const parts=cases[combo.selectedIndex].parts.filter(p=>p.element.floor===floors[floor.selectedIndex]);
  const elements=[...new Map(parts.map(p=>[p.element.key,p.element])).values()];
  if(!event||event.target===floor)options(member,elements.map(e=>e.type+' · '+e.name));
  const list=parts.filter(p=>p.element.key===elements[member.selectedIndex].key);
  if(!event||[floor,member].includes(event.target))options(segment,list.map(({f},i)=>(i+1)+' / '+list.length+' · '+f.id+' · '+fmt(f.lengthM)+' m'));
  const f=list[segment.selectedIndex].f;
  graph.replaceChildren();
  const xyz=v=>v.map(fmt).join(' / ');
  make('small','Baş → son (X/Y/Z, m) · '+xyz(f.start80)+' → '+xyz(f.end80),graph);
  const axes=make('details',undefined,graph);
  make('summary','Yerel eksen yönleri',axes);
  f.axes.forEach((v,i)=>make('div','xyz'[i]+' · '+xyz(v),axes));
  const c=a.solutions[combo.selectedIndex],ss=shells82(a,c);
  view(cases[combo.selectedIndex].parts,f,metric.selectedIndex,ss);
  contour(ss,c);
  chart80(graph,f,metric.selectedIndex,fmt);
 }
 for(const el of [combo,floor,member,segment,metric])el.onchange=update;
 update();
}

function shape81(f,t){
 const {u}=distributed62cField(f,t,f.u81);
 const p=f.start80.map((x,i)=>x+t*(f.end80[i]-x));
 if(![...u,...p].every(Number.isFinite))throw Error('Geçersiz deplasman.');
 return {p,u,t};
}

function scene81(parts,k,real,surfaces=[]){
 const mode=k<0,unit=mode?'mm':k<3?'kN':'kN·m';
 let peak=0,span=0;
 const lines=parts.map(({element,f})=>{
  const ts=new Set(Array.from({length:21},(_,i)=>i/20));
  if(!mode){
   const {min,max}=f.extrema[metrics80[k]];
   for(const e of [min,max])ts.add(Math.max(0,Math.min(1,e.x/f.lengthM)));
  }
  const points=[...ts].sort((a,b)=>a-b).map(t=>{
   const {p,u}=shape81(f,t);
   const value=mode?Math.hypot(...u)*1000:cut80(f,t*f.lengthM)[k];
   peak=Math.max(peak,Math.abs(value));
   return {p,u,value,t};
  });
  span=Math.max(span,f.lengthM);
  return {element,f,points};
 });
 const shells=mode?surfaces:[];
 for(const s of shells)peak=Math.max(peak,s.peak.mm);
 const factor=peak?(mode&&real?1:span*.12*(mode?1000:1)/peak):1;
 for(const {f,points} of lines)for(const n of points){
  const axis=f.axes[k===1||k===5?1:2];
  n.draw=n.p.map((x,j)=>x+factor*(mode?n.u[j]:axis[j]*n.value));
 }
 for(const s of shells)for(const n of s.points)n.draw=n.p.map((x,i)=>x+factor*n.u[i]);
 return {lines,peak,factor,unit,shells};
}

function viewer81(box,fmt,current,pick){
 const label=make('label','3B çerçeve',box);
 const mode=make('select',undefined,label);
 mode.style.cssText='width:100%;font-size:16px';
 for(const title of ['Deplasman · otomatik','Deplasman · gerçek ölçek','Kuvvet · seçili bileşen'])make('option',title,mode);
 const filter=make('select',undefined,box);
 filter.setAttribute('aria-label','Kabuk görünümü');
 filter.style.cssText=mode.style.cssText;
 const info=make('div',undefined,box);
 let surfaces=[],topNode;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 340 290');
 svg.setAttribute('aria-label','3B çubuk modeli');
 svg.style.cssText='display:block;width:100%;background:#091927;border-radius:12px;touch-action:pan-y';
 box.append(svg);
 const text=make('div',undefined,box);
 const note=make('small',undefined,box);
 let angle=.65,tilt=.45,scene,chosen,parts,metric,drag;
 function draw(){
  const c=Math.cos(angle),s=Math.sin(angle);
  const project=([x,y,z])=>[x*c-y*s,(x*s+y*c)*Math.sin(tilt)-z*Math.cos(tilt)];
  let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
  for(const l of [...scene.lines,...scene.shells])for(const n of l.points)for(const v of [n.p,n.draw]){
   const [x,y]=project(v);xmin=Math.min(x,xmin);xmax=Math.max(x,xmax);ymin=Math.min(y,ymin);ymax=Math.max(y,ymax);
  }
  const scale=Math.min(306/(xmax-xmin||1),254/(ymax-ymin||1));
  const xy=v=>{const [x,y]=project(v);return [170+scale*(x-(xmin+xmax)/2),145+scale*(y-(ymin+ymax)/2)]};
  svg.replaceChildren();
  function path(d,color,width){
   const p=document.createElementNS(svg.namespaceURI,'path');
   for(const [k,v] of Object.entries({d,fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round'}))p.setAttribute(k,v);
   svg.append(p);return p;
  }
  for(const shell of scene.shells){
   const color=shell.type==='Perde'?'#b4a0ff':'#58baff';
   const mesh=path(shell.faces.map(face=>'M'+face.map(n=>xy(n.draw)).join('L')+'Z').join(''),color,.65);
   mesh.dataset.shell=shell.key;
   mesh.setAttribute('fill',color);
   mesh.setAttribute('fill-opacity','.17');
   mesh.setAttribute('stroke-opacity','.52');
   mesh.onclick=()=>{if(current()){filter.selectedIndex=2+surfaces.indexOf(shell);refresh()}};
  }
  const lines=scene.lines.slice().sort((a,b)=>Number(a.f===chosen)-Number(b.f===chosen));
  for(const {f} of lines)path('M'+xy(f.start80)+'L'+xy(f.end80),'#637c92',2);
  for(const {f,points} of lines){
   const active=f===chosen;
   const curve='M'+points.map(n=>xy(n.draw)).join('L');
   if(mode.selectedIndex===2)path(points.filter((n,i)=>i%4===0||n.t===1).map(n=>'M'+xy(n.p)+'L'+xy(n.draw)).join(''),'#385871',1);
   path(curve,active?'#ffcf70':'#4edac4',active?4:2);
   const hit=path(curve+'M'+xy(f.start80)+'L'+xy(f.end80),'transparent',12);
   hit.style.cursor='pointer';hit.dataset.member=f.id;
   hit.onclick=()=>{if(current())pick(f)};
  }
  if(topNode){
   const [x,y]=xy(topNode.draw);
   const marker=path('M'+x+' '+y+'h.01','#ff7092',9);
   marker.setAttribute('pointer-events','none');
  }
 }
 function refresh(){
  if(!current())return;
  const force=mode.selectedIndex===2;
  filter.hidden=force||!surfaces.length;
  const index=filter.selectedIndex;
  const visible=index===0?surfaces:index===1?[]:surfaces.slice(index-2,index-1);
  scene=scene81(parts,force?metric:-1,mode.selectedIndex===1,visible);
  info.replaceChildren();topNode=null;
  if(scene.shells.length){
   const top=scene.shells.reduce((a,b)=>a.peak.mm>=b.peak.mm?a:b);
   topNode=top.peak;
   make('small','Mavi döşeme · Mor perde · Pembe işaret görünür yüzeylerde en büyük düğüm ötelenmesi',info);
   make('div',top.floor+' / '+top.name+' · M'+topNode.id+' · |u| '+fmt(topNode.mm)+' mm',info);
   make('small','Global Ux / Uy / Uz (mm) · '+topNode.u.map(v=>fmt(v*1000)).join(' / '),info);
  }
  const line=scene.lines.find(l=>l.f===chosen);
  const top=line.points.reduce((a,b)=>Math.abs(a.value)>=Math.abs(b.value)?a:b);
  text.textContent=line.element.name+' · '+(force?metrics80[metric]+' mutlak tepedeki değer':'Örneklenen en büyük ötelenme')+' '+fmt(top.value)+' '+scene.unit+' · x '+fmt(top.t*chosen.lengthM)+' m';
  note.textContent=(force?'Diyagram ölçeği '+fmt(scene.factor)+' m/'+scene.unit+' · pozitif yön yerel +'+([1,5].includes(metric)?'y':'z'):'Görsel büyütme ×'+fmt(scene.factor)+' · interpolasyon, 21 nokta/parça')+' · Gri başlangıç, sarı seçili parça. Döndürmek için yatay sürükleyin. Çubuk seçmek için dokunun. Yüzeyler yalnız deplasman görünümünde gösterilir.';
  draw();
 }
 filter.onchange=mode.onchange=refresh;
 svg.onpointerdown=e=>{drag={x:e.clientX,a:angle,id:e.pointerId}};
 svg.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||Math.abs(e.clientX-drag.x)<5&&!drag.moved)return;
  if(!drag.moved){svg.setPointerCapture(e.pointerId);drag.moved=true}
  angle=drag.a+(e.clientX-drag.x)*.012;draw();
 };
 svg.onpointerup=svg.onpointercancel=()=>drag=null;
 return (list,f,k,shells)=>{
  const old=filter.value;
  surfaces=shells;
  filter.replaceChildren();
  make('option','Tüm döşeme ve perdeler',filter).value='all';
  make('option','Yalnız çubuklar',filter).value='none';
  for(const s of shells)make('option',s.floor+' / '+s.type+' · '+s.name,filter).value=s.key;
  filter.value=old||'all';
  if(filter.selectedIndex<0)filter.selectedIndex=0;
  parts=list;chosen=f;metric=k;refresh();
 };
}

function shells82(a,c){
 if(!a.solutions.includes(c)||c.status!=='EXPERIMENT_SOLVED'||a.realDesignAllowed!==false)throw Error('Kabuk çözümü eksik.');
 const u=c.result.displacements,byId=new Map();
 for(const n of a.audit.nodes)if(n.meshNode!=null){
  if(byId.has(n.meshNode))throw Error('Tekrarlı kabuk düğümü.');
  byId.set(n.meshNode,n);
 }
 const surfaces=new Map(a.audit.shell82.map(s=>[s.element,s]));
 return a.rows.filter(r=>['Döşeme','Perde'].includes(r.type)).map(r=>{
  const s=surfaces.get(r.key),nodes=new Map();
  if(!s?.triangles.length)throw Error(r.name+' ağı eksik.');
  const faces=s.triangles.map(ids=>{
   if(ids.length!==3||new Set(ids).size!==3)throw Error('Kabuk üçgeni geçersiz.');
   return ids.map(id=>{
    if(!nodes.has(id)){
     const n=byId.get(id);
     if(n?.element!==r.key)throw Error('Kabuk düğümü eşleşmedi.');
     const d=n.dofs.slice(0,3).map(i=>u[i-1]);
     if(d.length!==3||![...n.xyzM,...d].every(Number.isFinite))throw Error('Kabuk ötelenmesi geçersiz.');
     nodes.set(id,{id,p:n.xyzM,u:d,mm:1000*Math.hypot(...d)});
    }
    return nodes.get(id);
   });
  });
  const points=[...nodes.values()];
  return {...r,points,faces,peak:points.reduce((a,b)=>a.mm>=b.mm?a:b)};
 });
}

function rotate83(r,x,y){
 const {u,v,normal}=r.axes,n=miCross(x,y),sign=miDot(n,normal);
 if(!(Math.abs(Math.abs(sign)-1)<1e-8)||r.gauss.length!==3)throw Error('Yüzey eksenleri uyuşmuyor.');
 const a=miDot(x,u),b=miDot(x,v),c=miDot(y,u),d=miDot(y,v);
 const tensor=([i,j,h])=>[a*a*i+b*b*j+2*a*b*h,c*c*i+d*d*j+2*c*d*h,a*c*i+b*d*j+(a*d+b*c)*h];
 return r.gauss.map(g=>{
  const [q,w]=g.Q;
  const values=[...tensor(r.N),...tensor(g.M).map(m=>sign*m),sign*(a*q+b*w),sign*(c*q+d*w)];
  if(!values.every(Number.isFinite))throw Error('Kabuk kuvveti geçersiz.');
  return values;
 });
}

function field83(a,c,s){
 const cases=a.recovery.cases.filter(r=>r.name===c.name);
 if(cases.length!==1||!a.solutions.includes(c)||c.status!=='EXPERIMENT_SOLVED'||a.realDesignAllowed!==false)throw Error('Birleşim eksik.');
 const results=cases[0].shell.filter(r=>r.element===s.key);
 const index=new Map(results.map(r=>[r.id,r]));
 if(results.length!==s.faces.length||index.size!==results.length)throw Error('Üçgen kapsamı eksik.');
 let x=[1,0,0],y=[0,1,0];
 if(s.type==='Perde'){
  y=[0,0,1];
  const [a,b]=miCross(y,results[0].axes.normal),L=Math.hypot(a,b);
  const sign=(Math.abs(a)>1e-9?a:b)<0?-1:1;
  x=[sign*a/L,sign*b/L,0];
 }
 const faces=s.faces.map(face=>{
  const r=index.get(s.key+'|'+face.map(n=>n.id).join(','));
  if(!r)throw Error('Üçgen sonuç kaydı eşleşmedi.');
  index.delete(r.id);
  const samples=rotate83(r,x,y);
  const values=samples[0].map((_,i)=>samples.reduce((v,g)=>v+g[i]/3,0));
  return {xy:face.map(n=>[miDot(x,n.p),miDot(y,n.p)]),values,samples};
 });
 return {faces,x,y};
}

function contour83(box,a,current,fmt){
 const panel=make('details',undefined,box);
 make('summary','Döşeme ve perde kuvvet haritası',panel);
 const select=label=>{
  const el=make('select',undefined,panel);
  el.setAttribute('aria-label',label);
  el.style.cssText='width:100%;margin:6px 0;font-size:16px';return el;
 };
 const surface=select('Harita elemanı'),metric=select('Kabuk bileşeni');
 const keys=['N11','N22','N12','M11','M22','M12','Q1','Q2'];
 keys.forEach(k=>make('option',k,metric));
 const out=make('div',undefined,panel);
 let shells=[],solution;
 function paint(){
  out.replaceChildren();
  if(!panel.open||!current())return;
  try{
   const s=shells[surface.selectedIndex],k=metric.selectedIndex;
   const {faces,x,y}=field83(a,solution,s),unit=k>=3&&k<=5?'kN·m/m':'kN/m';
   const show=v=>Math.abs(v)>0&&Math.abs(v)<.00001?v.toExponential(2):fmt(v);
   make('strong',solution.name+' · '+keys[k]+' ('+unit+')',out);
   make('p','1 → sağ, 2 → yukarı · XYZ yönleri '+x.map(fmt).join('/')+' ve '+y.map(fmt).join('/')+'. Normal 1 × 2.',out);
   let left=Infinity,right=-Infinity,bottom=Infinity,top=-Infinity,min=0,max=0;
   faces.forEach(({xy,values},i)=>{
    if(values[k]<faces[min].values[k])min=i;
    if(values[k]>faces[max].values[k])max=i;
    for(const [u,v] of xy){left=Math.min(left,u);right=Math.max(right,u);bottom=Math.min(bottom,v);top=Math.max(top,v)}
   });
   const scale=Math.min(300/(right-left),225/(top-bottom));
   const peak=Math.max(Math.abs(faces[min].values[k]),Math.abs(faces[max].values[k]));
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 320 245');svg.style.cssText='width:100%;background:#0b1827';
   svg.setAttribute('aria-label','Kabuk iç kuvvet haritası');out.append(svg);
   const legend=make('div','−'+show(peak)+'         0         +'+show(peak)+' '+unit,out);
   legend.style.cssText='white-space:pre-wrap;text-align:center;border-top:10px solid;border-image:linear-gradient(90deg,#2474dd,#ededed,#de3c30) 1';
   const info=make('p',undefined,out);
   let selected;
   function pick(i){
    if(!current())return;
    if(selected)selected.setAttribute('stroke','#42576c');
    selected=svg.children[i];selected.setAttribute('stroke','#ffdf35');
    const f=faces[i];
    info.textContent='Üçgen '+(i+1)+' · Ortalama '+show(f.values[k])+' '+unit+' · Gauss noktaları '+f.samples.map(v=>show(v[k])).join(' / ');
   }
   faces.forEach(({xy,values},i)=>{
    const p=document.createElementNS(svg.namespaceURI,'polygon');
    const t=peak?values[k]/peak:0,rgb=t<0?[36,116,221]:[222,60,48];
    p.setAttribute('points',xy.map(([u,v])=>[160+(u-(left+right)/2)*scale,122-(v-(bottom+top)/2)*scale]).join(' '));
    p.setAttribute('fill','rgb('+rgb.map(v=>Math.round(237+(v-237)*Math.abs(t))).join(',')+')');
    p.setAttribute('stroke','#42576c');p.onclick=()=>pick(i);svg.append(p);
   });
   for(const [title,i] of [['En düşük ortalama',min],['En yüksek ortalama',max]])
    make('button',title+' · '+show(faces[i].values[k]),out).onclick=()=>pick(i);
   make('p','Renkler üçgen ortalamasını gösterir. Ölçek seçime göre değişir. Düğümlerde yumuşatma yapılmaz. Donatı tasarımında kullanmayın.',out);
   pick(Math.abs(faces[min].values[k])>Math.abs(faces[max].values[k])?min:max);
  }catch(e){out.textContent=e.message}
 }
 panel.ontoggle=surface.onchange=metric.onchange=paint;
 return (ss,c)=>{
  const key=surface.value;
  shells=ss;solution=c;surface.replaceChildren();
  for(const s of ss)make('option',s.floor+' / '+s.type+' · '+s.name,surface).value=s.key;
  surface.value=key;if(surface.selectedIndex<0)surface.selectedIndex=0;
  paint();
 };
}

function modal84(raw){
 const s=live65d.input(raw),x=live65dMesh(s.h,s),v=x.b61;
 const {massDiagonalT:mass,loadVectors:{G,Q}}=v.loads;
 const {k}=gauge63z.clean(x.j62.trial,mass,[G,Q]);
 const preload=validate62lCases(v,{...x.j62,trial:k},x.i62,[{name:'G+ψQ',g:1,q:s.psi}]).results[0];
 if(preload.status!=='EXPERIMENT_SOLVED')throw Error('Temas ön yükü çözülemedi. '+preload.reason);
 const contacts=preload.result.contacts;
 if(contacts.length!==x.i62.vertical.length)throw Error('Temas kapsamı eksik.');
 const signature=hash65a(center65a.canonical(s));
 const d={...reduce63c(k,mass,contacts),translationAxes:sparse63eAxes(k),signature,name:'Brüt kesit · G+ψQ'};
 return {d,g:modes63fGeometry(k)};
}

function shapes84({d,g},r,count=6){
 const valid=x=>Number.isFinite(x)&&x>=0&&x<1e-6;
 if(!Number.isInteger(count)||count<1||count>16||r.requested!==count||r.modes.length!==count||!valid(r.massOrthError)||!valid(r.stiffOrthError)||
    r.modes.some(m=>!valid(m.residual)||!Number.isFinite(m.periodS)||m.periodS<=0))
  throw Error('İstenen modlar için yakınsama doğrulanamadı.');
 return modes63fShape(d,r,g);
}

function assess85(model,reply){
 if(reply.error)throw Error(reply.error);
 const r=reply.result,count=reply.history.at(-1).requested;
 const shape=shapes84(model,r,count);
 const quality=modes63fQuality(r,.95,[0,1]);
 if(quality.passed!==reply.complete)throw Error('Mod hedefi uyuşmuyor.');
 for(const {axis,ratio} of quality.checks){
  if(ratio===null||r.modes.some(m=>!Number.isFinite(m.effectiveRatio[axis]))||
     Math.abs(r.modes.reduce((s,m)=>s+m.effectiveRatio[axis],0)-ratio)>1e-8)
   throw Error('Yatay etkin kütle doğrulanamadı.');
 }
 return {shape,quality};
}

function search85(model,active,progress){
 return new Promise((resolve,reject)=>{
  let cancel;
  const watch=setInterval(()=>{
   if(!active()){
    clearInterval(watch);
    cancel?.();
    resolve(null);
   }
  },100);
  try{
   cancel=modes63fAuto(model.d,.95,[0,1],reply=>{
    clearInterval(watch);
    if(!active())return resolve(null);
    try{resolve({...assess85(model,reply),...reply})}catch(error){reject(error)}
   },n=>{if(active())progress(n)});
  }catch(error){clearInterval(watch);reject(error)}
 });
}
