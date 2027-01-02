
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
 const four=input('Statik ön incelemeye dört yönlü yatay deneyi ekle');
 four.type='checkbox';four.style.width='24px';four.dataset.auto228='trial';
 const options=make('div',undefined,root);
 options.hidden=true;
 four.onchange=()=>{options.hidden=!four.checked};
 make('p','Seçenek açıkken radye taslağını kaydederseniz kat yükleri ve dışmerkezlik de saklanır. Deprem ve rüzgâr tasarımı kapsam dışı.',options);
 const shift228=input('Dışmerkezlik (cm) · X yükünde Y, Y yükünde X',options,'0');
 const forces228=M.floors.slice(1).map(f=>input(f.name+' yatay yük (kN)',options,'1'));
 const sources232=track232(shift228,forces228);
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
  if(!storage.matches()){draftStatus.textContent='Model değişti. Formu yeniden açın.';return}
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
  return {raw231:{sources:sources232.slice(),enabled:four.checked,cm:shift228.value,loads:forces228.map(f=>f.value)},values:inputs.map(x=>x.value),origins:loads.flat().map(x=>imported.has(x)?imported.get(x).beam?'beam':'slab':'manual'),floor:floors.selectedIndex===1,beam:pointMode.selectedIndex===1};
 }
 function applyDraft(d){
  const trial=d.raw231||d.trial;
  if(d.raw231)sources232.splice(0,sources232.length,...trial.sources);
  else sources232.fill(trial?'draft':'initial');
  four.checked=d.raw231?trial.enabled:!!trial;
  options.hidden=!four.checked;
  shift228.value=trial?.cm??0;
  forces228.forEach((f,i)=>f.value=trial?.loads[i]??1);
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
   const lateral=four.checked?inputs228(forces228.map(read),read(shift228),M.floors.length-1):undefined;
   storage.save(d.values,d.origins,d.floor,d.beam,lateral);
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
 const capButton=make('button','Perde ve kolon üst uçlarını düşey bağla · Deney',root);
 const shared=make('button','Perdeli modeli radyeye aktar · deney',root);
 const building=make('button','3B çöz ve çubuk kuvvetlerini incele',root);
 const modal=make('button','Modal analiz · İlk 6 mod',root);
 const compare116=make('button','Brüt ve etkin kesitleri karşılaştır · Deney',root);
 const auto=make('button','Modal analiz · Otomatik',root);
 const batch181=make("button","Statik ön incelemeyi başlat · G ve G+Q",root);
 batch181.style.cssText="background:#08786f;color:white;min-height:48px;width:100%;white-space:normal";
 const walls91=make('button','Modal analiz · Katlar arası perde deneyi',root);
 go.before(batch181,building,auto,compare116,modal,walls91);
 out.before(check,capButton,shared);
 make('small','Bağlantı deneyi yalnız birleşimleri inceler. Perdeli aktarım ayrıca radye tepkilerini hesaplar.',root);
 batch181.onclick=compare116.onclick=walls91.onclick=auto.onclick=modal.onclick=building.onclick=pre.onclick=go.onclick=check.onclick=capButton.onclick=shared.onclick=async event=>{
  const batch=event.currentTarget===batch181;
  const wallsRun=event.currentTarget===walls91;
  const comparing=event.currentTarget===compare116;
  const automatic=comparing||wallsRun||event.currentTarget===auto;
  const modalRun=automatic||event.currentTarget===modal;
  const preview=event.currentTarget===pre;
  batch181.disabled=compare116.disabled=walls91.disabled=auto.disabled=modal.disabled=building.disabled=pre.disabled=true;
  const cap=event.currentTarget===capButton;
  const trial=event.currentTarget===check||cap;
  const split=event.currentTarget===shared;
  shared.disabled=check.disabled=capButton.disabled=true;
  const token=++rev;
  go.disabled=true;out.textContent='Aktif proje çözülüyor…';
  try{
   await new Promise(done=>setTimeout(done,40));
   if(token!==rev||!root.isConnected||mgr.hidden)return;
   const [E,nu,gamma,ks,kx,ky,psi,h]=fields.map(read),src=source.value.trim();
   if(preview||batch){
    const errors=issues77(t,src,fields.map(read),loads.map(pair=>pair.map(read)),{floor75:floors.selectedIndex===1,points74:pointMode.selectedIndex===1});
    if(four.checked){
     try{inputs228(forces228.map(read),read(shift228),M.floors.length-1)}
     catch(err){errors.push([err.message,-228])}
    }
    if(batch&&!confirm.checked)errors.push(["Girdileri ve deney kapsamını kontrol edip onaylayın.",-2]);
    if(errors.length){
     out.replaceChildren();
     make('strong','Ön kontrol · '+errors.length+' uyarı. Düzeltmek için satıra dokunun.',out);
     const all=[...fields,...loads.flat()];
     for(const [msg,id] of errors){
      const button=make('button',msg,out);
      if(batch)button.dataset.issue182=String(id);
      button.style.cssText='width:100%;white-space:normal;margin-top:6px';
      button.onclick=()=>{const target=id===-228?(!Number.isFinite(read(shift228))?shift228:forces228.find(f=>!(read(f)>=0))||forces228[0]||four):id===-2?confirm:id===-1?source:(all[id]??pointMode);target.focus();target.scrollIntoView({block:'center'})};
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
   if(batch){
    const current=state=>{
     const linked=state&&state===focusState125&&(state.member165||state.ends185)&&out.contains(state.host);
     return token===rev&&root.isConnected&&(!mgr.hidden||linked)&&storage.matches();
    };
    if(!storage.matches())throw Error('Proje veya katlar değişti. Formu yeniden açın.');
    const trial=four.checked?inputs228(forces228.map(read),read(shift228),M.floors.length-1):null;
    const result=static181(raw,current,trial);
    if(trial){
     if(!result.cuts.length)throw Error('Dört yön çalıştırılamadı. Kat kesiti bulunamadı.');
     trial.rows=await run230(out,result,trial.cm/100,trial.loads,current);
     if(!current())throw Error('Model değişti. Ön incelemeyi yenileyin.');
     trial.sources=sources232.slice();
     trial.bounds=result.bounds235(trial.loads,trial.cm,M.floors);
     trial.text=report227(trial.rows,trial.loads,trial.cm,M.floors,trial.sources,trial.bounds);
    }
    out.replaceChildren();
    show181(out,result,current,trial);return;
   }
   if(modalRun){
    const model=wallsRun?wall91(raw):modal84(raw,comparing);
    const active=()=>token===rev&&root.isConnected&&!mgr.hidden;
    const reply=automatic
     ?await search85(model,active,n=>out.textContent=n+' mod çözülüyor · X ve Y hedefi %95')
     :await new Promise(resolve=>sparse63eWorker(model.d,6,resolve));
    if(!active()||!reply)return;
    if(reply.error)throw Error(reply.error);
    let gross116;
    if(comparing){
     out.textContent='Brüt kesit çözülüyor…';
     gross116=await search85(modal84(raw),active,()=>{});
     if(!active()||!gross116)return;
     if(gross116.error)throw Error(gross116.error);
    }
    if(live65d.template().modelHash!==t.modelHash)throw Error('Model değişti. Formu yeniden açın.');
    const r=reply.result,shape=automatic?reply.shape:shapes84(model,r);
    out.replaceChildren();
    make('strong','Doğal titreşim · Ön inceleme',out);
    if(wallsRun)make('strong','Deneysel perde sürekliliği · '+model.wallPairs+' eşleşme',out);
    if(comparing){
     make('strong','Etkin kesit · Çerçeve deneyi',out);
     make('p','Kiriş EI ×0,35, kolon EI ×0,70. Döşeme zar ve eğilme ×0,25. Radye brüt. Her çözüm kendi G + ψQ temasını kullanır. Etkin modlardan yatay uç kuvvetleri incelenebilir. G ve G+Q ayrıca çözülebilir. Tasarım kapalı.',out);
     make('p','İlk altı periyot · Brüt → etkin. Sıralama mod biçimi eşleşmesi anlamına gelmez.',out);
     if(!gross116.complete)make('strong','Brüt modelde %95 hedefi sağlanamadı.',out);
     r.modes.slice(0,6).forEach((m,i)=>{
      const t=gross116.result.modes[i].periodS;
      make('p',(i+1)+'. sıra · '+t.toFixed(5)+' → '+m.periodS.toFixed(5)+' s · %'+((m.periodS/t-1)*100).toFixed(2),out);
     });
     make('strong','Etkin kesit sonuçları · Büyütülmüş hareket',out);
    }else make('p','Brüt kesitler ve radye dahil. G + ψQ altında temas sabit tutulur. Hareket görsel olarak büyütülür. Mod sırası ve yeterliliği garanti edilmez. Spektrum ve deprem tasarımı için kullanmayın.',out);
    if(automatic){
     if(comparing)panel118(out,model,(state)=>{
      const linked=state&&state===focusState125&&(state.peak147?.detail154||state.member165||state.center175)&&out.contains(state.host);
      return (active()||(linked&&token===rev&&root.isConnected))&&live65d.template().modelHash===t.modelHash;
     });
     if(reply.complete)panel86(out,model,reply,()=>active()&&live65d.template().modelHash===t.modelHash);
     if(!comparing&&reply.complete)panel115(out,model,reply,()=>active()&&live65d.template().modelHash===t.modelHash);
     if(!comparing&&reply.complete)panel114(out,model,reply,()=>active()&&live65d.template().modelHash===t.modelHash);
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
    let bounds;
    out.replaceChildren();
    if(!confirm.checked){
     make('strong','Alanlar dolduruldu. Ağ kontrolü için girdileri onaylayıp ön kontrolü tekrarlayın.',out);
    }else{
     const input=live65d.input(raw);
     const mesh=live65dMesh(input.h,input);
     if(four.checked)bounds=limits234(mesh.j62.trial.stations,new Map(mesh.d61.elements.map(e=>[e.key,e])),forces228.map(read),read(shift228),M.floors);
     if(!mesh.b61.loads.loadVectors.Q.some(v=>v!==0))throw Error('Q yük vektörü boş.');
     make('strong','Yükler ve ağ kontrol edildi. Statik çözüm yapılmadı.',out);
    }
    if(four.checked){
     if(!storage.matches())throw Error('Proje veya katlar değişti. Formu yeniden açın.');
     const summary=summary233(forces228.map(read),read(shift228),M.floors,sources232);
     const panel=make('section',undefined,out);
     panel.dataset.preview233='trial';
     const watch233=setInterval(()=>{
      if(!panel.isConnected){clearInterval(watch233);return}
      try{if(storage.matches())return}catch{}
      clearInterval(watch233);
      out.textContent='Model değişti. Ön kontrol için formu yeniden açın.';
      confirm.checked=false;
     },500);
     panel.style.overflowWrap='anywhere';
     make('h4','Dört yön · Deney yükleri',panel);
     make('strong',summary.total,panel);
     make('p',summary.shift,panel);
     for(const line of summary.rows)make('div',line,panel);
     if(bounds)for(const line of bounds)make('p',line,panel).dataset.limit234='cm';
     else make('small','Kolon sınırlarını görmek için girdileri onaylayıp ön kontrolü tekrarlayın.',panel);
    }
    const rows=ledger76(raw,(i,k)=>imported.has(loads[i][k]));
    for(const row of rows)if(row.unit==='kN'&&row.state==='Kayıttan')row.state=confirm.checked?'Ağa aktarıldı':'Seçildi · ağ bekliyor';
    renderRows77(out,rows,fmt,true);
    return;
   }
   if(trial){
    const test=wallTrial69(raw,cap),reports=wallReport69(test,raw);
    const cuts211=mixed211(test.a,amBuild());
    out.replaceChildren();
    report76(out,test.a,raw,(i,k)=>imported.has(loads[i][k]),fmt);
    make('strong','Deneysel perde sürekliliği · '+test.audit.pairs.length+' birleşim',out);
    make('p','Yalnız eşleşen yüzlerde bağlantı dengesi. Kesit dayanımı doğrulanmadı. Radye aktarımı kapalı.',out);
    if(cap)make('p','Deneysel düşey bağ · '+test.a.audit.constraints.filter(c=>c.kind==='lab214-wall-column-z').length+' çakışan uç. Yalnız iki ucunda kolon bulunan uygun perdelerde düşey hareket eşitlendi. Kiriş boyunca sürekli bağlantı ve yük payları doğrulanmadı.',out);
    panel211(out,cuts211,M.floors);
    if(cap)panel215(out,raw,test.a,cuts211,()=>token===rev);
    if(cap)panel217(out,raw,test.a,cuts211,()=>token===rev);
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
  }catch(err){
   if(token===rev){
    out.textContent=err.message;
    if(batch&&Number.isInteger(err.stopped230))stopped230(out,err.stopped230,batch181);
    if(batch&&err.completed182){
     status182(out,err.completed182);
     if(four.checked)status229(out,0,false,true);
    }
    if(batch&&Number.isInteger(err.failed229))status229(out,err.failed229,true);
   }
  }
  finally{batch181.disabled=compare116.disabled=walls91.disabled=auto.disabled=modal.disabled=building.disabled=pre.disabled=go.disabled=check.disabled=capButton.disabled=shared.disabled=false}
 };
};

function wallTrial69(raw,cap=false){
 if(wallContinuity68cEnabled||wallContinuity68eEnabled||wallContinuity68bEnabled||wallRefinement67q!==null)throw Error('Başka bir perde deneyi açık.');
 const saved=wallContinuity68cAudit;
 cap214Enabled=cap;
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
  cap214Enabled=false;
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

function floors231(floors){
 return JSON.stringify(floors.map(f=>[f.id,f.name,f.h,f.e.map(e=>e.id).sort()]));
}

function trial231(d,signature,count){
 if(d===undefined)return;
 if(d?.signature!==signature||!Array.isArray(d.loads))throw Error('Yatay yük taslağının katları uyuşmuyor.');
 inputs228(d.loads,d.cm,count);
}

function draft78(t){
 const signature=floors231(M.floors);
 const project=activeId,model=t.modelHash,keys=t.elements.map(e=>e.key);
 const key='minicad.raft.v1.'+hash65a(JSON.stringify([project,model]));
 function verify(d){
  if(!matches())throw Error('Proje değişti. Formu yeniden açın.');
  if(d?.version!==1||d.model!==model||d.project!==project||JSON.stringify(d.keys)!==JSON.stringify(keys)||
    !Array.isArray(d.values)||d.values.length!==9+2*keys.length||
    !d.values.every(v=>typeof v==='string'&&v.length<=1000&&!/[\r\n]/.test(v))||
    !Array.isArray(d.origins)||d.origins.length!==2*keys.length||
    !d.origins.every(x=>['manual','beam','slab'].includes(x))||
    typeof d.floor!=='boolean'||typeof d.beam!=='boolean')throw Error('Taslak bu modelle uyumlu değil.');
  if('raw231' in d)throw Error('Taslak biçimi geçersiz.');
  trial231(d.trial,signature,M.floors.length-1);
  return d;
 }
 function read(){
  const raw=localStorage.getItem(key);
  if(raw===null)return null;
  const {data,sum}=JSON.parse(raw);
  if(hash65a(JSON.stringify(data))!==sum)throw Error('Taslak bütünlüğü doğrulanamadı.');
  return verify(data);
 }
 function save(values,origins,floor,beam,lateral){
  const trial=lateral?{signature,loads:lateral.loads,cm:lateral.cm}:undefined;
  const data=verify({version:1,project,model,keys,values,origins,floor,beam,trial});
  localStorage.setItem(key,JSON.stringify({data,sum:hash65a(JSON.stringify(data))}));
 }
 function matches(){
  return activeId===project&&signature===floors231(M.floors)&&live65d.template().modelHash===model;
 }
 return {read,save,matches};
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

function chart80(box,f,k,fmt,inspect){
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
  if(inspect)inspect(x);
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

function variant116(x,psi){
 const classes=effective63mExampleClasses(x);
 if(x.d61.elements.some(e=>e.type==='Perde'))throw Error('Etkin kesit deneyi perdeli modelleri kapsamıyor.');
 const factors=Object.fromEntries([...new Set(Object.values(classes))].map(c=>[c,c==='raft'?[1,1,1,1]:stiffness63lFactors(c)]));
 const members=[];
 const a=effective63mBuild(x,{capture117:f=>members.push(f),confirm:true,psi,classes,excludeRaft:false,source:'Aktif model · çerçeve deneyi'});
 if(!(a.assemblyError<1e-8))throw Error('Brüt matris karşılaştırması başarısız.');
 return {members,trial:a.effective,info:{classes,factors,counts:a.counts,error:a.assemblyError}};
}
function modal84(raw,effective=false,trial){
 const s=live65d.input(raw),x=live65dMesh(s.h,s),v=x.b61;
 const {massDiagonalT:mass,loadVectors:{G,Q}}=v.loads;
 if(trial)limits234(x.j62.trial.stations,new Map(x.d61.elements.map(e=>[e.key,e])),trial.loads,trial.cm,M.floors);
 const variant=effective?variant116(x,s.psi):null;
 const {k}=gauge63z.clean(variant?.trial??x.j62.trial,mass,[G,Q]);
 const preload=validate62lCases(v,{...x.j62,trial:k},x.i62,[{name:'G+ψQ',g:1,q:s.psi}]).results[0];
 if(preload.status!=='EXPERIMENT_SOLVED')throw Error('Temas ön yükü çözülemedi. '+preload.reason);
 const contacts=preload.result.contacts;
 if(contacts.length!==x.i62.vertical.length)throw Error('Temas kapsamı eksik.');
 const signature=hash65a(center65a.canonical(variant?{s,effective:variant.info}:wallContinuity68cEnabled?{s,wall91:true}:s));
 const d={...reduce63c(k,mass,contacts),translationAxes:sparse63eAxes(k),signature,name:variant?'Etkin kesit · G+ψQ':'Brüt kesit · G+ψQ'};
 return {d,assembled117:variant?.members,variant116:variant?.info,system90:k,contacts90:contacts,mesh89:x,g:modes63fGeometry(k),raftUZ:x.i62.vertical.map(v=>v.dof)};
}

function shapes84({d,g},r,count=6){
 const valid=x=>Number.isFinite(x)&&x>=0&&x<1e-6;
 if(!Number.isInteger(count)||count<1||count>32||r.requested!==count||r.modes.length!==count||!valid(r.massOrthError)||!valid(r.stiffOrthError)||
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

function inputs86(ss,s1,soil){
 function value(x){
  x=x.trim().replace(',','.');
  if(!/^\d+(\.\d+)?$/.test(x))throw Error('Ss ve S1 değerlerini ondalık sayı olarak girin.');
  return Number(x);
 }
 return spectrum63gParameters(value(ss),value(s1),soil);
}

function horizontal86(model,reply,p){
 if(!assess85(model,reply).quality.passed)throw Error('X ve Y kütle hedefi eksik.');
 const result=spectrum63gBuild({...model.d,compare99:reply.result.requested>16,geometry63f:model.g},reply.result,p.ss,p.s1,p.soil);
 const axes=result.directions.slice(0,2);
 if(axes.some(a=>!a.target95||!Number.isFinite(a.maxNodalDisplacementM)||
   !Number.isFinite(a.totalInertiaKN.cqc)||Math.abs(a.massRatio-reply.result.cumulativeRatio[a.axis])>1e-7))
  throw Error('Yatay spektrum sonucu doğrulanamadı.');
 return {...result,directions:axes};
}

function panel86(host,model,reply,current){
 const box=make('details',undefined,host);
 make('summary','Yatay elastik spektrum · CQC / SRSS',box);
 if(model.variant116)make('strong','Etkin kesit · Yatay modal kuvvetler ve G+Q ile bileşen sınırları. Tasarım kapalı.',box);
 make('p','Harita katsayılarını ve zemin sınıfını girin. %5 sönüm, azaltılmamış elastik ön inceleme. ZF için sahaya özel analiz gerekir.',box);
 function field(label){
  const x=make('input',undefined,make('label',label+' ',box));
  x.inputMode='decimal';x.setAttribute('aria-label',label);
  return x;
 }
 const ss=field('Ss'),s1=field('S1'),soil=make('select',undefined,box);
 soil.setAttribute('aria-label','Zemin sınıfı');
 soil.add(new Option('Zemin sınıfı seçin',''));
 for(const z of ['ZA','ZB','ZC','ZD','ZE'])soil.add(new Option(z,z));
 const run=make('button','Spektrumu hesapla',box),out=make('div',undefined,box);
 box.oninput=box.onchange=e=>{if(!out.contains(e.target))out.replaceChildren()};
 const fmt=x=>x.toFixed(4);
 run.onclick=()=>{
  out.replaceChildren();
  try{
   if(!current())throw Error('Model değişti. Modal analizi yenileyin.');
   const p=inputs86(ss.value,s1.value,soil.value),r=horizontal86(model,reply,p);
   make('strong',p.soil+' · SDS '+fmt(p.SDS)+' · SD1 '+fmt(p.SD1),out);
   make('p','TA '+fmt(p.TA)+' s · TB '+fmt(p.TB)+' s · TL '+p.TL+' s',out);
   make('p','Radye dahil toplam atalet gösterilir. Tasarım taban kesmesi ve göreli kat ötelemesi hesaplanmaz. Yönler ayrı değerlendirilir.',out);
   if(!r.srssAllowed)make('p','Yakın modlar nedeniyle SRSS gösterilmiyor.',out);
   panel87(out,r,current,model,reply);
   for(const a of r.directions){
    const v=a.totalInertiaKN;
    make('strong','XY'[a.axis]+' · CQC '+fmt(v.cqc)+' kN'+(r.srssAllowed?' · SRSS '+fmt(v.srss)+' kN':''),out);
    make('p','En büyük düğüm ötelemesi (CQC) '+fmt(1000*a.maxNodalDisplacementM)+' mm',out);
    for(const m of a.modes)make('p',m.mode+'. mod · '+fmt(m.periodS)+' s · Sa '+fmt(m.saG)+' g · '+fmt(m.inertiaKN)+' kN',out);
   }
  }catch(e){out.textContent=e.message}
 };
}

function reduce87(result,axis,c){
 const a=result.directions[axis],p=result.parameters;
 if(![0,1].includes(axis)||a?.axis!==axis||!a.target95||result.realDesignAllowed!==false||result.dynamicDesignAllowed!==false)
  throw Error('Yatay ön inceleme koşulları eksik.');
 const modes=a.modes.map(m=>{
  const ra=reduced63hRa(p,m.periodS,c.R,c.D,c.I);
  if(!Number.isFinite(ra))throw Error('Ra geçersiz.');
  return {mode:m.mode,ra,saG:m.saG/ra,inertiaKN:m.inertiaKN/ra};
 });
 const total=spectrum63gCombine(modes.map(m=>m.inertiaKN),result.correlation);
 return {modes,cqc:total.cqc,realDesignAllowed:false,dynamicDesignAllowed:false};
}

function reference87(p,c,massT,periodS,modalBaseKN,irregular){
 const v=reduced63hBase(p,c,{massT,periodS,modalBaseKN,irregular});
 if(![v.minKN,v.equivalentKN,v.factor].every(x=>Number.isFinite(x)&&x>0))
  throw Error('Referans hesabı geçersiz.');
 const targetKN=v.gamma*v.equivalentKN,scaledKN=modalBaseKN*v.factor;
 if(![targetKN,scaledKN].every(x=>Number.isFinite(x)&&x>0))throw Error('Ölçek sonucu geçersiz.');
 return {...v,targetKN,scaledKN,realDesignAllowed:false,dynamicDesignAllowed:false};
}

function panel87(host,r,current,model,reply){
 const box=make('details',undefined,host);
 make('summary','Azaltılmış spektrum ve taban kesmesi · Ön inceleme',box);
 make('p','Her yönü ayrı inceleyin. R, D ve I seçimi doğrulanmaz. R/I ≥ D ≥ 1 ve I ≥ 1 gerekir.',box);
 function input(label){
  const x=make('input',undefined,make('label',label+' ',box));
  x.inputMode='decimal';x.setAttribute('aria-label',label);
  const read=()=>{
   const s=x.value.trim().replace(',','.');
   if(!/^\d+(\.\d+)?$/.test(s)||!(+s>0)||!Number.isFinite(+s))throw Error(label+' için pozitif sayı girin.');
   return +s;
  };
  read.node=x;return read;
 }
 function select(label,items){
  const x=make('select',undefined,box);
  x.setAttribute('aria-label',label);
  items.forEach(t=>x.add(new Option(t,t)));
  return x;
 }
 const axis=select('Deprem yönü',['X','Y']);
 const mode=select('Katsayı kullanımı',['X ve Y ortak','X ve Y ayrı']);
 const caption=make('strong','X ve Y ortak katsayıları',box);
 const R=input('Davranış katsayısı R'),D=input('Dayanım fazlalığı D'),I=input('Önem katsayısı I');
 const Ry=input('Y davranış katsayısı R'),Dy=input('Y dayanım fazlalığı D');
 function toggle104(){
  caption.textContent=mode.selectedIndex?'X yönü R ve D · I iki yönde ortak':'X ve Y ortak katsayıları';
  for(const field of [Ry,Dy])field.node.parentElement.hidden=!mode.selectedIndex;
 }
 mode.onchange=toggle104;
 toggle104();
 const run=make('button','Azaltılmış spektrumu hesapla',box),out=make('div',undefined,box);
 if(model.variant116){
  box.oninput=box.onchange=()=>out.replaceChildren();
  run.onclick=()=>{
   out.replaceChildren();
   try{
    if(!current())throw Error('Model değişti. Analizi yenileyin.');
    const i=axis.selectedIndex;
    const c=factors104(r.parameters,i,{R:R(),D:D()},mode.selectedIndex?{R:Ry(),D:Dy()}:null,I());
    const cut=cut88(model,reply,r,i,c),b=balance89(model,reply,r,i,c,cut);
    if(!b.ok||!b.matched)throw Error('Taban kesme dengesi sağlanamadı.');
    const floors=cuts106(model,reply,r,i,c,cut);
    if(!floors.length)throw Error('Kat kesiti bulunamadı.');
    let gap=0;
    for(const t of floors){
     const check=balance107(model,reply,r,i,c,t);
     if(!check.ok)throw Error(t.label+' katında kesit dengesi sağlanamadı.');
     for(const row of check.rows)gap=Math.max(gap,Math.abs(row.gap));
    }
    make('strong',axis.value+' · Etkin kesit · R '+c.R+' · D '+c.D+' · I '+c.I,out);
    make('p','Radye üstü kesme (CQC) '+cut.cqc.toFixed(3)+' kN · '+floors.length+' kat kesitinde en büyük modal denge farkı '+gap.toExponential(2)+' kN',out);
    panel106(out,model,reply,r,i,c,cut);
    panel108(out,model,reply,r,i,c,current);
    panel110(out,model,reply,r,c,current);
   }catch(err){out.textContent='Etkin kuvvetler gösterilemiyor. '+err.message}
  };
  return;
 }
 make('p','İsteğe bağlı referans hesabı için aynı yön ve modelden doğrulanmış verileri girin. Radye dahil ataleti taban kesmesi olarak kullanmayın. Ölçek modele uygulanmaz.',box);
 const mass=input('Referans kütle (t)'),period=input('Referans periyot (s)'),base=input('Modal taban kesmesi (kN)');
 const irregular=select('Düzensizlik kararı',['A1, B2 veya B3 seçimi','En az biri var','Hiçbiri yok']);
 axis.onchange=()=>{
  for(const field of [mass,period,base])field.node.value='';
  irregular.selectedIndex=0;
 };
 make('small','Yön değişince referans verileri ve düzensizlik seçimi temizlenir.',box);
 const check=make('button','Referans ölçeğini hesapla',box),ref=make('div',undefined,box);
 box.oninput=box.onchange=()=>{out.replaceChildren();ref.replaceChildren()};
 make('small','Aşağıdaki deney için seçili yönde aynı kesite ait referans kütle, periyot ve düzensizlik kararını girin. Modal taban kesmesi alanı kullanılmaz.',box);
 const compare=make('button','Radye üstü kesmeyi hedefle karşılaştır',box);
 const preview=make('div',undefined,box);
 box.addEventListener('input',()=>preview.replaceChildren());
 box.addEventListener('change',()=>preview.replaceChildren());
 run.onclick=check.onclick=compare.onclick=e=>{
  preview.replaceChildren();
  let snapshot;
  out.replaceChildren();ref.replaceChildren();
  try{
   if(!current())throw Error('Model değişti. Analizi yenileyin.');
   const c=factors104(r.parameters,axis.selectedIndex,{R:R(),D:D()},mode.selectedIndex?{R:Ry(),D:Dy()}:null,I());
   const a=reduce87(r,axis.selectedIndex,c);
   make('strong',axis.value+' · R '+c.R+' · D '+c.D+' · I '+c.I,out);
   make('strong',axis.value+' · Radye dahil azaltılmış atalet (CQC) '+a.cqc.toFixed(3)+' kN',out);
   for(const m of a.modes)make('p',m.mode+'. mod · Ra '+m.ra.toFixed(3)+' · SaR '+m.saG.toFixed(4)+' g',out);
   try{
    const cut=cut88(model,reply,r,axis.selectedIndex,c);
    make('strong',axis.value+' · Radye kotu üstü kesme (CQC) '+cut.cqc.toFixed(3)+' kN',out);
    make('p','Kesit kotu '+cut.z.toFixed(3)+' m · Üst düğümler '+cut.upperT.toFixed(3)+' t · Hariç tutulan taban kotu '+cut.baseT.toFixed(3)+' t',out);
    make('small','Taban kotundaki kolon ve perde düğüm kütleleri de dışarıda kalır. Bu ön sonuç yönetmelik taban kesmesi olarak kullanılmaz.',out);
    const detail=make('details',undefined,out);
    make('summary','İşaretli mod katkıları',detail);
    cut.forces.forEach((f,i)=>make('p',(i+1)+'. mod · '+f.toFixed(4)+' kN',detail));
    try{
     const b=balance89(model,reply,r,axis.selectedIndex,c,cut);
     make('strong',b.ok?'Yay tepkisi ile kesme dengesi sağlandı':'Kesme dengesi sağlanamadı. Sonucu kullanmayın.',out);
     const line=(label,v)=>make('p',label+' · '+v.toFixed(4)+' kN',out);
     line('Yay tepkisi eksi taban ataleti (CQC)',b.total);
     line('Eleman uçları · '+b.count+' parça · '+b.foot.toFixed(3)+' m',b.element);
     line('Ara kot düğüm ataleti',b.extra);
     line('Bağlantı kısıtlarının net katkısı (CQC)',b.constraint);
     make('p','Kalan fark (CQC) · '+b.remainder.toExponential(3)+' kN',out);
     make('strong',b.ok&&b.matched?'Kısıtlar dahil kesit dengesi sağlandı.':'Kesit dengesi doğrulanmadı. Sonucu kullanmayın.',out);
     make('small','Her modun işaretli kuvvetleri ayrı denetlenir. CQC büyüklükleri doğrudan toplanamaz. Tekil bağlantı dayanımı denetlenmez.',out);
     const rows=make('details',undefined,out);
     make('summary','Mod bazında kısıt ve denge farkı',rows);
     b.rows.forEach((v,i)=>make('p',(i+1)+'. mod · Kısıt '+v.constraint.toFixed(4)+' kN · Fark '+v.remainder.toExponential(3)+' kN',rows));
     if(b.ok&&b.matched){
      snapshot={cut,b};
      panel106(out,model,reply,r,axis.selectedIndex,c,cut);
      panel108(out,model,reply,r,axis.selectedIndex,c,current);
      panel109(out,model,reply,r,c,current);
      panel110(out,model,reply,r,c,current);
      for(const name of ['A','B'])panel110(out,model,reply,r,c,current,name);
      panel92(out,model,reply,r,axis.selectedIndex,c);
      try{
       const drifts=drift91(model,reply,r,axis.selectedIndex,c);
       panel93(out,drifts,model,reply,r,axis.selectedIndex,c,current);
       make('strong',axis.value+' · Kolon uçlarında göreli öteleme',out);
       make('small','Azaltılmış ve ölçeklenmemiş CQC. Her katta en büyük Δ/h ilk sırada. Etkin ötelenme ve yönetmelik sınırı kapsam dışı.',out);
       for(const floor of new Set(drifts.map(x=>x.floor))){
        const list=drifts.filter(x=>x.floor===floor),group=make('details',undefined,out);
        const describe=x=>x.name+' · '+x.mm.toFixed(4)+' mm · Δ/h ‰'+(1000*x.ratio).toFixed(4);
        make('summary',list[0].label+' · '+describe(list[0]),group);
        for(const row of list)make('p',describe(row)+' · h '+row.h.toFixed(3)+' m',group);
       }
      }catch(err){make('p','Öteleme hesaplanamadı. '+err.message,out)}
     }
    }catch(error){make('p','Denge denetlenemedi. '+error.message,out)}
   }catch(err){make('p','Kesit hesaplanamadı. '+err.message,out)}
   if(e.currentTarget===compare){
    if(!snapshot)throw Error('Güncel ve dengesi doğrulanmış kesit gerekli.');
    if(!irregular.selectedIndex)throw Error('Düzensizlik kararını seçin.');
    const {cut,b}=snapshot;
    const v=modes105(r.parameters,c,mass(),period(),irregular.selectedIndex===1,cut,b,r.correlation);
    panel105(preview,axis.value,cut,v);
    panel106(preview,model,reply,r,axis.selectedIndex,c,cut,v.factor);
    return;
   }
   if(e.currentTarget!==check)return;
   if(!irregular.selectedIndex)throw Error('Düzensizlik kararını seçin.');
   const v=reference87(r.parameters,c,mass(),period(),base(),irregular.selectedIndex===1);
   make('strong',axis.value+' · Referans taban kesmesi önizlemesi',ref);
   make('p','Minimum '+v.minKN.toFixed(3)+' kN · Eşdeğer '+v.equivalentKN.toFixed(3)+' kN · γE '+v.gamma+' · Ölçek '+v.factor.toFixed(4),ref);
   make('p','Hedef γE × Ve '+v.targetKN.toFixed(3)+' kN · Girilen '+v.modalBaseKN.toFixed(3)+' kN · Ölçek sonrası '+v.scaledKN.toFixed(3)+' kN',ref);
   make('small','Yalnız girilen referans için hesaplandı. Model ve kat ötelemeleri değişmedi.',ref);
  }catch(error){(e.currentTarget===compare?preview:ref).textContent=error.message}
 };
}

function partition88({d,g,raftUZ},axis){
 const ids=new Set(raftUZ),eps=1e-6;
 const supports=g.nodes.filter(n=>ids.has(n.dofs[2]));
 if(![0,1].includes(axis)||!ids.size||supports.length!==ids.size||ids.size!==raftUZ.length)
  throw Error('Radye düğümleri doğrulanamadı.');
 const z=supports[0].xyz[2];
 if(supports.some(n=>Math.abs(n.xyz[2]-z)>eps))throw Error('Tek radye kotu gerekli.');
 const upper=[],base=[];
 for(const n of g.nodes){
  const dz=n.xyz[2]-z,i=n.dofs[axis]-1;
  if(!Number.isFinite(dz)||dz < -eps||d.translationAxes[i]!==axis)throw Error('Kesit kotu veya yön hatalı.');
  (dz>eps?upper:base).push(i);
 }
 const mass=arr=>arr.reduce((s,i)=>s+d.fullMassDiagonal[i],0);
 const upperT=mass(upper),baseT=mass(base);
 if(!(upperT>0&&baseT>=0))throw Error('Üst düğüm kütlesi eksik.');
 return {upper,base,upperT,baseT,z};
}

function cut88(model,reply,r,axis,c){
 if(r.signature!==model.d.signature||reply.result.signature!==r.signature||!reply.complete)
  throw Error('Kesit için güncel modal çözüm gerekli.');
 const {upper,base,upperT,baseT,z}=partition88(model,axis);
 const a=r.directions[axis],m=model.d.fullMassDiagonal;
 if(Math.abs(upperT+baseT-a.totalMassT)>1e-7*a.totalMassT)throw Error('Kütle dengesi sağlanamadı.');
 const forces=reduce87(r,axis,c).modes.map((q,k)=>{
  const mode=reply.result.modes[k],v=mode.fullVector;
  const scale=mode.participation[axis]*q.saG*r.parameters.g;
  const sum=ids=>ids.reduce((s,i)=>s+m[i]*v[i],0)*scale;
  const f=sum(upper),b=sum(base);
  if(!Number.isFinite(b)||Math.abs(f+b-q.inertiaKN)>1e-7*Math.max(1,Math.abs(f),Math.abs(b)))
   throw Error('Modal kuvvet dengesi sağlanamadı.');
  return f;
 });
 return {z,upperT,baseT,forces,cqc:spectrum63gCombine(forces,r.correlation).cqc,
  realDesignAllowed:false,dynamicDesignAllowed:false};
}

function crossing89(model,axis,plane){
 const {upper,z}=partition88(model,axis);
 const x=model.mesh89,k=x.j62.trial;
 const foot=plane??k.stations.reduce((h,n)=>Math.min(h,n.xyzM[2]),Infinity);
 if(!Number.isFinite(foot)||foot<z-1e-6)throw Error("Çerçeve tabanı belirlenemedi.");
 const above=new Set(model.g.nodes.filter(n=>n.xyz[2]>foot+1e-6).map(n=>n.dofs[axis]));
 const offset=plane===undefined?upper.filter(i=>!above.has(i+1)):[];
 const mat=new Map(x.b61.stiffness.material.byElement.map(a=>[a.element,a]));
 const frames=frames117(model);
 const geo=new Map(x.d61.surfaces.map(a=>[a.element,a]));
 const nodes=new Map(k.shellNodes.map(a=>[a.meshNode,a]));
 const stations=new Map(k.stations.map(a=>[a.id,a]));
 const members=new Map(k.frameMembers.map(a=>[a.id,a]));
 if(frames.length!==members.size)throw Error('Çubuk kapsamı eksik.');
 const parts=[];
 function add(kind,id,dofs,ns,getK){
  if(dofs.join()!==ns.flatMap(n=>n.dofs).join())throw Error('Eleman serbestlikleri uyuşmuyor.');
  const top=ns.filter(n=>above.has(n.dofs[axis]));
  if(!top.length||top.length===ns.length)return;
  const K=getK();
  const row=top.reduce((s,n)=>K[dofs.indexOf(n.dofs[axis])].map((v,j)=>v+s[j]),dofs.map(()=>0));
  parts.push({kind,id,dofs,row});
 }
 for(const f of frames){
  const m=members.get(f.id);
  add('Çubuk',f.element,f.dofs,[stations.get(m.from),stations.get(m.to)],()=>f.Kglobal);
 }
 for(const t of k.shellElements){
  const ns=t.nodes.map(i=>nodes.get(i)),mm=mat.get(t.element);
  add('Kabuk',t.element,t.dofs,ns,()=>dkmtShellTri(ns.map(n=>n.xyzM.map(v=>100*v)),geo.get(t.element).thickness,mm.eMPa,mm.nu,model.variant116?.factors[model.variant116.classes[t.element]]).Kglobal);
 }
 if(!parts.length)throw Error('Kesiti geçen eleman bulunamadı.');
 return {parts,foot,offset};
}

function balance89(model,reply,r,axis,c,cut){
 const {parts,foot,offset}=crossing89(model,axis);
 const top=model.g.nodes.filter(n=>n.xyz[2]>foot+1e-6).map(n=>n.dofs[axis]-1);
 const modes=reduce87(r,axis,c).modes;
 const {base}=partition88(model,axis),ids=new Set(base.map(i=>i+1));
 const springs=model.mesh89.j62.trial.springs.filter(s=>model.d.translationAxes[s.dof-1]===axis);
 if(!springs.length||springs.some(s=>!ids.has(s.dof)))throw Error('Radye yatay yayları doğrulanamadı.');
 const rows=modes.map((q,k)=>{
  const m=reply.result.modes[k],u=m.fullVector;
  const scale=m.participation[axis]*q.saG*r.parameters.g;
  const extra=offset.reduce((s,i)=>s+model.d.fullMassDiagonal[i]*u[i],0)*scale;
  const element=parts.reduce((sum,p)=>sum+p.row.reduce((s,v,j)=>s+v*u[p.dofs[j]-1],0),0)*scale/m.lambda;
  const reaction=springs.reduce((s,t)=>s+(t.kKNperM??t.k)*u[t.dof-1],0)*scale/m.lambda;
  const basal=base.reduce((s,i)=>s+model.d.fullMassDiagonal[i]*u[i],0)*scale;
  const total=reaction-basal,unresolved=total-element-extra,gap=Math.abs(total-cut.forces[k]);
  if(!Number.isFinite(gap))throw Error('Geçersiz denge sonucu.');
  const action=reactions90(model,m);
  const constraint=top.reduce((s,i)=>s+action[i],0)*scale/m.lambda;
  const remainder=unresolved-constraint;
  return {element,extra,total,unresolved,constraint,remainder,gap,ok:gap<=1e-5*Math.max(1,Math.abs(total),Math.abs(cut.forces[k]))};
 });
 const combine=key=>spectrum63gCombine(rows.map(v=>v[key]),r.correlation).cqc;
 return {foot,rows,constraint:combine("constraint"),remainder:combine("remainder"),matched:rows.every(v=>Math.abs(v.remainder)<=1e-5*Math.max(1,Math.abs(v.total))),ok:rows.every(v=>v.ok),count:parts.length,element:combine('element'),extra:combine('extra'),unresolved:combine('unresolved'),total:combine('total')};
}

// Recover constraint actions from dependent equations. Free equations are an independent check.
function reactions90(model,mode){
 const {d,system90:k,contacts90}=model,u=mode.fullVector;
 const residual=u.map((x,i)=>mode.lambda*d.fullMassDiagonal[i]*x);
 for(const [a,b,v] of k.upper){
  residual[a-1]-=v*u[b-1];
  if(a!==b)residual[b-1]-=v*u[a-1];
 }
 for(const s of contacts90)if(s.state==='COMPRESSION')residual[s.dof-1]-=s.k*u[s.dof-1];
 const free=new Set(d.free),action=residual.slice();
 for(const i of free)action[i]=0;
 for(let i=0;i<u.length;i++)if(!free.has(i)){
  for(const [j,c] of d.T[i])action[d.free[j]]-=c*residual[i];
 }
 let err=0,norm=0;
 for(let i=0;i<u.length;i++){
  err=Math.max(err,Math.abs(residual[i]-action[i]));
  norm=Math.max(norm,Math.abs(action[i]),Math.abs(mode.lambda*d.fullMassDiagonal[i]*u[i]));
 }
 if(!Number.isFinite(norm)||!(err<=1e-5*norm))throw Error('Kısıt tepkileri serbest denklemleri sağlamıyor.');
 return action;
}

function wall91(raw){
 if(wallContinuity68cEnabled||wallContinuity68eEnabled||wallContinuity68bEnabled||wallRefinement67q!==null)
  throw Error('Başka perde deneyi etkin.');
 const saved=wallContinuity68cAudit;
 try{
  wallContinuity68cAudit=null;
  wallContinuity68cEnabled=true;
  const model=modal84(raw),a=wallContinuity68cAudit;
  if(!a?.pairs.length||!a.addedRows||a.rankAfter-a.rankBefore!==a.addedRows||!(a.rigidMotionMaxError<=1e-7))
   throw Error('Uyumlu katlar arası perde bağlantısı doğrulanamadı.');
  return {...model,wallPairs:a.pairs.length};
 }finally{
  wallContinuity68cEnabled=false;
  wallContinuity68cAudit=saved;
 }
}

function driftPair92(model,reply,r,axis,c){
 if(!reply.complete||r.signature!==model.d.signature||reply.result.signature!==r.signature)
  throw Error('Güncel modal analiz gerekli.');
 const scales=reduce87(r,axis,c).modes.map((q,i)=>{
  const m=reply.result.modes[i];
  return m.participation[axis]*q.saG*r.parameters.g/m.lambda;
 });
 return (lo,hi)=>{
  const signed=reply.result.modes.map((m,i)=>scales[i]*(m.fullVector[hi.dofs[axis]-1]-m.fullVector[lo.dofs[axis]-1]));
  const delta=spectrum63gCombine(signed,r.correlation).cqc;
  const h=hi.xyzM[2]-lo.xyzM[2];
  return {signed,z:lo.xyzM[2],h,mm:1000*delta,ratio:delta/h};
 };
}

function wallDrift92(model,reply,r,axis,c){
 const measure=driftPair92(model,reply,r,axis,c);
 return wallEnds92(model).map(({e,lo,hi,x,y,end})=>({
  floor:e.floor,label:e.floorName,name:e.name,key:e.key,x,y,end,...measure(lo,hi)
 })).sort((a,b)=>a.floor-b.floor||b.ratio-a.ratio);
}

function drift91(model,reply,r,axis,c){
 const measure=driftPair92(model,reply,r,axis,c);
 const byKey=new Map();
 for(const s of model.system90.stations){
  if(!byKey.has(s.element))byKey.set(s.element,[]);
  byKey.get(s.element).push(s);
 }
 const rows=[];
 for(const e of model.mesh89.d61.elements.filter(e=>e.type==='Kolon')){
  const ends=e.z.map(z=>(byKey.get(e.key)||[]).filter(s=>Math.abs(s.xyzM[2]-z/100)<1e-6));
  if(ends.length!==2||ends.some(a=>a.length!==1))throw Error(e.name+' kolon uçları belirsiz.');
  const [[lo],[hi]]=ends,h=hi.xyzM[2]-lo.xyzM[2];
  if(!(h>0)||Math.hypot(hi.xyzM[0]-lo.xyzM[0],hi.xyzM[1]-lo.xyzM[1])>1e-6)
   throw Error('Düşey kolon uçları gerekli.');
  rows.push({floor:e.floor,label:e.floorName,name:e.name,key:e.key,x:lo.xyzM[0],y:lo.xyzM[1],...measure(lo,hi)});
 }
 if(!rows.length)throw Error('Düşey kolon bulunamadı.');
 return rows.sort((a,b)=>a.floor-b.floor||b.ratio-a.ratio);
}

function wallEnds92(model){
 const {d61}=model.mesh89,byKey=new Map(),pairs=[],eps=1e-6;
 for(const n of model.system90.shellNodes){
  if(!byKey.has(n.element))byKey.set(n.element,[]);
  byKey.get(n.element).push(n);
 }
 const surfaces=new Map(d61.surfaces.filter(s=>s.kind==='wall-midplane').map(s=>[s.element,s.ring]));
 for(const e of d61.elements.filter(e=>e.type==='Perde')){
  const ring=surfaces.get(e.key),nodes=byKey.get(e.key)||[];
  const [z0,z1]=e.z.map(v=>v/100);
  const bottom=ring?.filter(p=>Math.abs(p[2]/100-z0)<=eps);
  if(ring?.length!==4||bottom.length!==2||!(z1-z0>eps)||
    Math.hypot(bottom[0][0]-bottom[1][0],bottom[0][1]-bottom[1][1])<=100*eps)
   throw Error(e.name+' perde sınırı belirsiz.');
  for(const [i,p] of bottom.entries()){
   const x=p[0]/100,y=p[1]/100;
   const [lo,hi]=[z0,z1].map(z=>{
    const at=q=>Math.hypot(q[0]-x,q[1]-y,q[2]-z)<=eps;
    const found=nodes.filter(n=>at(n.xyzM));
    if(found.length!==1||ring.filter(q=>at(q.map(v=>v/100))).length!==1)
     throw Error(e.name+' perde uç düğümü eksik veya tekrarlı.');
    return found[0];
   });
   pairs.push({e,lo,hi,x,y,end:i?'B':'A'});
  }
 }
 return pairs;
}

function panel92(out,model,reply,r,axis,c){
 try{
  const rows=wallDrift92(model,reply,r,axis,c);
  if(!rows.length)return;
  make('strong','XY'[axis]+' · Perde uçlarında göreli öteleme',out);
  make('small','A ve B perde orta yüzeyinin uçlarıdır. Her katta en yüksek Δ/h başlıkta görünür. Azaltılmış, ölçeklenmemiş CQC değerleri. Etkin ötelenme ve sınır kontrolü yapılmadı.',out);
  const describe=v=>v.name+' · '+v.end+' ucu · '+v.mm.toFixed(4)+' mm · Δ/h ‰'+(v.ratio*1000).toFixed(4);
  const groups=new Map();
  for(const v of rows){
   if(!groups.has(v.floor)){
    const group=make('details',undefined,out);
    make('summary',v.label+' · '+describe(v),group);
    groups.set(v.floor,group);
   }
   make('p',describe(v)+' · X '+v.x.toFixed(3)+' m · Y '+v.y.toFixed(3)+' m · h '+v.h.toFixed(3)+' m',groups.get(v.floor));
  }
 }catch(error){make('p','Perde ötelemesi hesaplanamadı. '+error.message,out)}
}

function edges93(rows,axis){
 if(![0,1].includes(axis)||!rows.length)throw Error('Kat veya yön eksik.');
 const key=axis===0?'y':'x',eps=1e-6,first=rows[0];
 let low=Infinity,high=-Infinity;
 for(const v of rows){
  if(v.floor!==first.floor||![v.x,v.y,v.z,v.h,v.mm].every(Number.isFinite)||
     v.mm<0||v.h<=0||Math.abs(v.z-first.z)>eps||Math.abs(v.h-first.h)>eps)
   throw Error('Ortak kat kotları doğrulanamadı.');
  low=Math.min(low,v[key]);high=Math.max(high,v[key]);
 }
 if(high-low<=2*eps)throw Error('İki ayrı enine uç bulunamadı.');
 const peak=list=>list.reduce((a,b)=>b.mm>a.mm?b:a);
 const ends=[low,high].map(q=>peak(rows.filter(v=>Math.abs(v[key]-q)<=eps)));
 return {key,ends,width:high-low,peak:peak(rows)};
}

function torsion93(rows,axis,C){
 const edges=edges93(rows,axis),[a,b]=edges.ends;
 if(!C.length||[a,b].some(x=>x.signed.length!==C.length||!x.signed.every(Number.isFinite)))
  throw Error('İşaretli mod bileşenleri eksik.');
 const combine=v=>1000*spectrum63gCombine(v,C).cqc;
 const diff=combine(a.signed.map((v,i)=>v-b.signed[i]));
 const mean=combine(a.signed.map((v,i)=>(v+b.signed[i])/2));
 const average=(a.mm+b.mm)/2;
 return {...edges,diff,mean,ratio:average>1e-9?Math.max(a.mm,b.mm)/average:null,
  realDesignAllowed:false,dynamicDesignAllowed:false};
}

function panel93(host,columns,model,reply,r,axis,c,current){
 const box=make('details',undefined,host);
 make('summary','XY'[axis]+' · Burulma ön incelemesi',box);
 make('p','Her enine kenarda en büyük ötelemeli taşıyıcı seçilir. Uç tepe oranı yalnız genlikleri karşılaştırır. Tepeler eşzamanlı olmayabilir. Bu bölüm merkezî yük içindir. A1 kararı verilmez.',box);
 panel94(box,model,reply,r,axis,c);
 panel95(box,model,reply,r,axis,c,current);
 const id=v=>v.name+(v.end?' ('+v.end+')':'');
 let walls;
 try{walls=wallDrift92(model,reply,r,axis,c)}
 catch(e){make('p','Perde kapsamı eksik. '+e.message,box);return}
 const groups=new Map();
 for(const row of [...columns,...walls]){
  if(!groups.has(row.floor))groups.set(row.floor,[]);
  groups.get(row.floor).push(row);
 }
 for(const [,rows] of [...groups].sort(([a],[b])=>a-b)){
  make('strong',rows[0].label,box);
  try{
   const v=torsion93(rows,axis,r.correlation);
   for(const end of v.ends)make('p',id(end)+' · '+v.key.toUpperCase()+' '+end[v.key].toFixed(3)+' m · '+end.mm.toFixed(5)+' mm',box);
   make('p','Uç tepe oranı (maksimum / iki tepenin ortalaması) · '+(v.ratio===null?'Hareket çok küçük':v.ratio.toFixed(4)),box);
   make('p','Mod bazında CQC · Uç farkı '+v.diff.toFixed(5)+' mm · Ortalama hareket '+v.mean.toFixed(5)+' mm',box);
   if(v.peak.mm>Math.max(...v.ends.map(t=>t.mm)))make('p','İç noktada daha büyük öteleme · '+id(v.peak)+' · '+v.peak.mm.toFixed(5)+' mm',box);
  }catch(e){make('p','Değerlendirilemedi. '+e.message,box)}
 }
}

// Unit horizontal acceleration. Positive offset follows the positive transverse coordinate.
function couple94(points,width,axis){
 if(![0,1].includes(axis)||!Number.isFinite(width)||width<=0||
    points.some(p=>!Number.isFinite(p.q)||!Number.isFinite(p.m)||p.m<0))
  throw Error('Geçersiz genişlik veya kütle.');
 const sum=f=>points.reduce((s,p)=>s+f(p),0);
 const mass=sum(p=>p.m),center=sum(p=>p.m*p.q)/mass;
 const J=sum(p=>p.m*(p.q-center)**2),e=.05*width;
 if(!(J>1e-12*mass*width*width))throw Error('Döşeme kütlesi enine yayılmıyor.');
 const loads=points.map(p=>({...p,df:p.m*(p.q-center)*mass*e/J}));
 const force=loads.reduce((s,p)=>s+p.df,0);
 const moment=loads.reduce((s,p)=>s+(p.q-center)*p.df,0);
 if(!(Math.abs(force)<=1e-8*mass&&Math.abs(moment-mass*e)<=1e-8*mass*e&&Number.isFinite(moment)))
  throw Error('Ek kuvvet çifti dengesi sağlanamadı.');
 return {mass,center,width,e,loads,mz:axis===0?-moment:moment};
}

function eccentric94(model,reply,r,axis,c){
 const {d61}=model.mesh89,slabs=new Map(),used=new Set();
 for(const e of d61.elements.filter(e=>e.type==='Döşeme'))slabs.set(e.key,{e,points:[]});
 for(const s of d61.surfaces.filter(s=>s.kind==='slab-midplane')){
  const a=slabs.get(s.element);
  if(!a||a.width!==undefined||!s.referenceRing?.length)throw Error('Döşeme referans sınırı belirsiz.');
  const q=s.referenceRing.map(p=>p[1-axis]/100);
  a.width=Math.max(...q)-Math.min(...q);
 }
 for(const n of model.system90.shellNodes){
  const a=slabs.get(n.element);
  if(!a)continue;
  const i=n.dofs[axis]-1;
  if(used.has(i)||model.d.translationAxes[i]!==axis)throw Error('Döşeme düğümü eşleşmedi.');
  used.add(i);
  a.points.push({i,q:n.xyzM[1-axis],m:model.d.fullMassDiagonal[i]});
 }
 if(!slabs.size)throw Error('Döşeme bulunamadı.');
 const panels=Array.from(slabs.values(),a=>({...couple94(a.points,a.width,axis),floor:a.e.floor,label:a.e.floorName,name:a.e.name}));
 return response95(model,reply,r,axis,c,panels);
}

function response95(model,reply,r,axis,c,panels){
 const increments=reply.result.modes.map(m=>panels.reduce((sum,p)=>
  sum+p.loads.reduce((s,v)=>s+v.df*m.fullVector[v.i],0),0));
 const cases=[-1,1].map(sign=>{
  const modes=reply.result.modes.map((m,j)=>{
   const participation=m.participation.slice();
   participation[axis]+=sign*increments[j];
   return {...m,participation};
  });
  const shifted={...reply,result:{...reply.result,modes}};
  const rows=[...drift91(model,shifted,r,axis,c),...wallDrift92(model,shifted,r,axis,c)];
  return {sign,rows};
 });
 return {panels,cases,realDesignAllowed:false,dynamicDesignAllowed:false};
}

function panel94(host,model,reply,r,axis,c){
 const box=make('details',undefined,host);
 make('summary','±%5 döşeme dışmerkezliği · Deney',box);
 make('p','Yalnız döşeme düğümlerinin yatay yükü, her döşemenin kendi referans genişliğine göre aynı işaretle kaydırılır. Diğer kütleler ve mod şekilleri sabittir. Tüm katın kütle merkezi kaydırılmadı. Yeni yük için mod yeterliliği ve A1 doğrulanmadı.',box);
 const out=make('div',undefined,box);
 box.ontoggle=()=>{
  if(!box.open||out.childNodes.length)return;
  try{
   const a=eccentric94(model,reply,r,axis,c);
   make('small','Kaydırma doğrultusu '+(axis===0?'Y':'X')+' · Mz, pozitif kaydırmada 1 m/s² yatay ivme içindir.',out);
   for(const p of a.panels)make('p',p.label+' · '+p.name+' · B '+p.width.toFixed(3)+' m · e ±'+(100*p.e).toFixed(2)+' cm · Mz '+p.mz.toFixed(3)+' kN·m',out);
   for(const {sign,rows} of a.cases){
    make('strong',sign>0?'+%5 kaydırma':'−%5 kaydırma',out);
    for(const floor of new Set(rows.map(x=>x.floor))){
     const group=rows.filter(x=>x.floor===floor);
     try{
      const v=torsion93(group,axis,r.correlation);
      make('p',group[0].label+' · Uç farkı '+v.diff.toFixed(5)+' mm · Tepe oranı '+(v.ratio===null?'—':v.ratio.toFixed(4))+' · En büyük öteleme '+v.peak.name+(v.peak.end?' '+v.peak.end:'')+' '+v.peak.mm.toFixed(5)+' mm',out);
     }catch(err){make('p',group[0].label+' · '+err.message,out)}
    }
   }
  }catch(err){out.textContent='Deney hesaplanamadı. '+err.message}
 };
}

// Geometric candidates only. A shared reference edge does not prove diaphragm rigidity.
function plans95(d){
 const es=new Map(d.elements.map(e=>[e.key,e])),groups=new Map();
 for(const s of d.surfaces.filter(v=>v.kind==='slab-midplane')){
  const e=es.get(s.element),r=s.referenceRing;
  if(!e||!Number.isInteger(e.floor)||!r||r.length<3||r.some(p=>!p.slice(0,2).every(Number.isFinite)))
   throw Error('Kat sınırı eksik.');
  if(!groups.has(e.floor))groups.set(e.floor,{floor:e.floor,label:e.floorName,z:e.z[1]/100,rings:[]});
  const a=groups.get(e.floor);
  if(!(Math.abs(e.z[1]/100-a.z)<1e-6))throw Error('Farklı döşeme üst kotları.');
  a.rings.push(r);
 }
 const floors=[...groups.values()].sort((a,b)=>a.floor-b.floor);
 if(!floors.length)throw Error('Döşeme yok.');
 for(const a of floors){
  const edges=new Map(),links=a.rings.map(()=>[]);
  a.rings.forEach((r,j)=>{
   const area=r.reduce((v,p,i)=>v+p[0]*r[(i+1)%r.length][1]-p[1]*r[(i+1)%r.length][0],0);
   if(!area)throw Error('Sıfır döşeme alanı.');
   const ids=r.map(p=>p.slice(0,2).map(x=>Math.round(x*1e4)).join(','));
   if(area<0)ids.reverse();
   ids.forEach((u,i)=>{
    const v=ids[(i+1)%ids.length],key=u+'|'+v,other=edges.get(v+'|'+u);
    if(u===v||edges.has(key))throw Error('Tekrarlı veya çakışan sınır.');
    if(other!==undefined){links[j].push(other);links[other].push(j)}
    edges.set(key,j);
   });
  });
  const seen=new Set([0]);
  for(const j of seen)for(const k of links[j])seen.add(k);
  if(seen.size!==links.length)throw Error(a.label+' · Ortak tam kenarlarla tek döşeme grubu doğrulanamadı.');
  a.widths=[1,0].map(i=>{
   const q=a.rings.flat().map(p=>p[i]/100);
   return Math.max(...q)-Math.min(...q);
  });
 }
 return floors;
}

function mass95(model,axis){
 const {d61}=model.mesh89,floors=plans95(d61),es=new Map(d61.elements.map(e=>[e.key,e]));
 const raft=new Set(d61.foundations.map(e=>e.element)),seen=new Set();
 let excluded=0,base=0;
 for(const [j,f] of floors.entries()){
  if(f.floor!==j||j&&f.z<=floors[j-1].z)throw Error('Kat sırası veya kotu eksik.');
  Object.assign(f,{points:[],mass:0,first:0});
 }
 const add=(f,m,q)=>{f.mass+=m;f.first+=m*q};
 for(const n of [...model.system90.stations,...model.system90.shellNodes]){
  const i=n.dofs[axis]-1,m=model.d.fullMassDiagonal[i],q=n.xyzM[1-axis];
  if(seen.has(i)||model.d.translationAxes[i]!==axis||!Number.isFinite(m)||m<0)throw Error('Düğüm kütlesi belirsiz.');
  seen.add(i);
  if(raft.has(n.element)){excluded+=m;continue}
  const e=es.get(n.element),f=floors[e?.floor];
  if(!f)throw Error('Kat ataması eksik.');
  if(e.type==='Döşeme')f.points.push({i,m,q});
  if(['Kolon','Perde'].includes(e.type)){
   const prev=floors[e.floor-1],z0=e.z[0]/100;
   if(!(f.z>z0)||Math.abs(e.z[1]/100-f.z)>1e-6||prev&&Math.abs(prev.z-z0)>1e-6)
    throw Error('Düşey eleman tam kat boyunca olmalı.');
   const t=(n.xyzM[2]-z0)/(f.z-z0);
   if(!(t>=-1e-7&&t<=1+1e-7))throw Error('Düğüm kat dışında.');
   const top=m*Math.max(0,Math.min(1,t));
   add(f,top,q);
   if(prev)add(prev,m-top,q);else base+=m-top;
  }else if(['Kiriş','Döşeme'].includes(e.type))add(f,m,q);
  else throw Error('Kütle sınıfı desteklenmiyor.');
 }
 const total=model.d.fullMassDiagonal.reduce((s,m,i)=>s+(model.d.translationAxes[i]===axis?m:0),0);
 if(!(Math.abs(total-excluded-base-floors.reduce((s,f)=>s+f.mass,0))<=1e-8*total))throw Error('Kat kütle dengesi sağlanamadı.');
 const panels=floors.map(f=>{
  const p=couple94(f.points,f.widths[axis],axis),scale=f.mass/p.mass;
  if(!Number.isFinite(scale)||scale<1-1e-8)throw Error('Kütle oranı geçersiz.');
  return {floor:f.floor,label:f.label,mass:f.mass,center:f.first/f.mass,width:p.width,e:p.e,mz:p.mz*scale,
   loads:p.loads.map(v=>({...v,df:v.df*scale}))};
 });
 return {panels,total,excluded,base};
}

function panel95(host,model,reply,r,axis,c,current){
 const box=make('details',undefined,host);
 make('summary','Kat kütlesiyle ±%5 dışmerkezlik · Deney',box);
 make('p','Ortak kenar yalnız geometrik bağlantı gösterir. Kiriş ve döşeme kendi katına, düşey düğümler kot oranıyla alt ve üst kata dağıtılır. Ek moment döşeme düğümlerine kuvvet çiftiyle uygulanır. Mod şekilleri sabit. Rijit diyafram, yeni yükte mod yeterliliği ve A1 doğrulanmadı.',box);
 const out=make('div',undefined,box);
 box.ontoggle=()=>{
  if(!box.open||out.childNodes.length)return;
  try{
   const a=mass95(model,axis);
   make('strong','Kat içi bağlantı taraması',out);
   let connected=true;
   for(const p of a.panels){
    const checks=[0,1].map(i=>links96(model,p.floor,i));
    make('p',p.label+' · '+checks.map((t,i)=>'XY'[i]+' · '+t.nodes+' düğüm · '+t.ties+' bağ · '+(t.connected?'bağlı':'bağ doğrulanamadı')).join(' / '),out);
    connected=connected&&checks.every(t=>t.connected);
   }
   if(!connected){
    make('p','Döşeme ve kiriş ağı doğrulanamadı. Kat yükü kaydırılmadı.',out);
    return;
   }
   const coverage=coverage96(model,reply,axis,a.panels);
   make('strong','Modal yük temsili · '+reply.result.modes.length+' mod',out);
   make('small','Çubuk sırası · Temsil edilen, kısıtların dışladığı ve kalan mod payı. İlk üç yüzde tam yük normuna göredir. Son oran yalnız izin verilen payı kullanır.',out);
   for(const q of coverage){
    const label=q.sign===0?'Yalnız ek moment':q.sign>0?'+%5 toplam yük':'−%5 toplam yük';
    make('p',label+' · %'+(100*q.ratio).toFixed(2),out);
    if(!q.split){
     make('p','Paylar ayrıştırılamadı. '+q.unavailable,out);
     continue;
    }
    const {blocked,missing,relative}=q.split;
    const pct=x=>'%'+(100*x).toFixed(2);
    const bar=make('div',undefined,out);
    bar.setAttribute('aria-hidden','true');
    bar.style.cssText='display:flex;height:9px;border-radius:4px;overflow:hidden;margin:4px 0';
    for(const [share,color] of [[q.ratio,'#31cfb2'],[blocked,'#90a5bd'],[missing,'#ffbd66']]){
     const piece=make('span',undefined,bar);
     piece.style.cssText='width:'+100*share+'%;background:'+color;
    }
    make('p','Kısıtların dışladığı '+pct(blocked)+' · Modların dışında '+pct(missing),out);
    make('p',relative===null?'İzin verilen pay çok küçük. Oran hesaplanmadı.':'İzin verilen yük içinde temsil '+pct(relative),out);
   }
   make('p','Payda tüm yatay düğümlerdeki kütle ağırlıklı yük normunun karesidir. Kısıtlar ve sınırlı mod sayısı oranı etkiler. Bağlı ağ rijitlik kanıtı değildir.',out);
   if(coverage.some(q=>q.ratio<.95))
    make('strong','En az bir yük için temsil %95 inceleme hedefinin altında. Burulma sonuçlarını tasarımda kullanmayın.',out);
   const v=response95(model,reply,r,axis,c,a.panels);
   compare98(out,model,reply,r.parameters,axis,c,a.panels,current);
   panel100(out,model.d,axis,a.panels,current);
   panel101(out,model,axis,a.panels,r.parameters,c,current);
   panel101(out,model,axis,a.panels,r.parameters,c,current,true);
   make('p','Model '+a.total.toFixed(3)+' t · Kaydırma dışında kalan radye '+a.excluded.toFixed(3)+' t ve taban payı '+a.base.toFixed(3)+' t',out);
   for(const p of a.panels){
    make('strong',p.label+' · '+p.mass.toFixed(3)+' t',out);
    make('p','Merkez '+'YX'[axis]+' '+p.center.toFixed(3)+' m · B '+p.width.toFixed(3)+' m · e ±'+(100*p.e).toFixed(2)+' cm · +%5 için Mz '+p.mz.toFixed(3)+' kN·m (1 m/s²)',out);
    for(const scenario of v.cases){
     const t=torsion93(scenario.rows.filter(x=>x.floor===p.floor),axis,r.correlation);
     make('p',(scenario.sign>0?'+%5':'−%5')+' · Kat uç farkı '+t.diff.toFixed(5)+' mm · Tepe oranı '+(t.ratio===null?'—':t.ratio.toFixed(4))+' · '+t.peak.name+(t.peak.end?' '+t.peak.end:'')+' '+t.peak.mm.toFixed(5)+' mm',out);
    }
   }
  }catch(e){make('p','Kat deneyi hesaplanamadı. '+e.message,out)}
 };
}

// In-plane connectivity through slab triangles, beam segments and two-sided translation constraints.
function links96(model,floor,axis){
 const k=model.system90,es=model.mesh89.d61.elements.filter(e=>e.floor===floor);
 const slabs=new Set(es.filter(e=>e.type==='Döşeme').map(e=>e.key));
 const beams=new Set(es.filter(e=>e.type==='Kiriş').map(e=>e.key));
 const owners=new Map(),graph=new Map(),points=[];
 for(const n of [...k.shellNodes,...k.stations]){
  const id=n.dofs[axis];
  owners.set(id,n.element);
  if(slabs.has(n.element)||beams.has(n.element))graph.set(id,new Set());
  if(slabs.has(n.element))points.push(id);
 }
 function join(a,b){
  if(graph.has(a)&&graph.has(b)){graph.get(a).add(b);graph.get(b).add(a)}
 }
 for(const t of [...k.shellElements,...k.frameMembers]){
  if(!slabs.has(t.element)&&!beams.has(t.element))continue;
  const ids=t.dofs?.filter(id=>owners.get(id)===t.element);
  if(ids)for(const id of ids)join(ids[0],id);
 }
 const stations=new Map(k.stations.map(n=>[n.id,n.dofs[axis]]));
 for(const f of k.frameMembers)if(beams.has(f.element))join(stations.get(f.from),stations.get(f.to));
 let ties=0;
 for(const c of k.constraints){
  const terms=c.terms.filter(t=>owners.has(t.dof)&&Math.abs(t.coef)>1e-10);
  if(terms.length<2||terms.some(t=>!graph.has(t.dof)))continue;
  const groups=new Map();
  for(const t of terms){
   const id=owners.get(t.dof);
   groups.set(id,(groups.get(id)||0)+t.coef);
  }
  if(groups.size!==2||[...groups.values()].some(x=>Math.abs(x)<1e-8)||
    Math.abs(terms.reduce((s,t)=>s+t.coef,0))>1e-7)continue;
  for(const t of terms)join(terms[0].dof,t.dof);
  ties++;
 }
 const seen=new Set(points.slice(0,1));
 for(const id of seen)for(const next of graph.get(id))seen.add(next);
 const covered=new Set(points.map(id=>owners.get(id)));
 return {ties,connected:ties>0&&slabs.size>0&&covered.size===slabs.size&&points.every(id=>seen.has(id)),nodes:points.length};
}

function coverage96(model,reply,axis,panels){
 const d=model.d;
 if(!reply.complete||reply.result.signature!==d.signature||reply.result.realDesignAllowed!==false||
    ![0,1].includes(axis)||!reply.result.modes.length)throw Error('Güncel temel modlar gerekli.');
 const extra=new Float64Array(d.fullDofs);
 for(const p of panels)for(const {i,df} of p.loads){
  if(!Number.isInteger(i)||d.translationAxes[i]!==axis||!Number.isFinite(df))throw Error('Ek yük yönü geçersiz.');
  extra[i]+=df;
 }
 return [-1,1,0].map(sign=>{
  const force=new Float64Array(d.fullDofs);
  const gamma=reply.result.modes.map(()=>0);
  let norm=0;
  for(let i=0;i<d.fullDofs;i++){
   if(d.translationAxes[i]!==axis)continue;
   const m=d.fullMassDiagonal[i],f=sign?m+sign*extra[i]:extra[i];
   if(f===0)continue;
   if(!(m>0))throw Error('Kütlesiz düğümde yatay yük.');
   force[i]=f;
   norm+=f*f/m;
   for(let j=0;j<gamma.length;j++)gamma[j]+=f*reply.result.modes[j].fullVector[i];
  }
  if(!Number.isFinite(norm)||norm<=0)throw Error('Yük normu tanımsız.');
  const ratio=gamma.reduce((s,g)=>s+g*g,0)/norm;
  if(!Number.isFinite(ratio)||ratio>1.00001)throw Error('Modal izdüşüm üst sınırı aşıldı.');
  const result={sign,ratio:Math.min(1,ratio),gamma};
  try{
   const blocked=projection97(d,force),allowed=1-blocked;
   if(ratio>allowed+1e-6)throw Error("Mod payı izin verilen yükü aşıyor.");
   result.split={blocked,missing:Math.max(0,allowed-ratio),relative:allowed>1e-6?Math.min(1,ratio/allowed):null};
  }catch(e){result.unavailable=e.message}
  return result;
 });
}

// Project M^(-1/2) f onto range(M^(1/2) T) without inverting a singular mass matrix.
function projection97(d,force){
 const n=d.reducedDofs,m=d.fullMassDiagonal;
 if(force.length!==m.length||d.T.length!==m.length||!Number.isInteger(n)||n<1||n>12000)
  throw Error('İzdüşüm boyutu geçersiz.');
 const norms=new Float64Array(n),A=[],b=[];
 let entries=0;
 for(let i=0;i<m.length;i++){
  if(!Number.isFinite(force[i])||!Number.isFinite(m[i])||m[i]<0||(!m[i]&&force[i]))
   throw Error('Kütle ve yük uyuşmuyor.');
  if(!m[i])continue;
  const w=Math.sqrt(m[i]);
  b.push(force[i]/w);
  A.push(d.T[i].map(([j,t])=>{
   if(!Number.isInteger(j)||j<0||j>=n||!Number.isFinite(t))throw Error('Kısıt dönüşümü geçersiz.');
   const v=t*w;
   norms[j]+=v*v;
   entries++;
   return [j,v];
  }));
 }
 for(const row of A)for(const pair of row)if(pair[1])pair[1]/=Math.sqrt(norms[pair[0]]);
 function transpose(v){
  const y=new Float64Array(n);
  A.forEach((row,i)=>{for(const [j,a] of row)y[j]+=a*v[i]});
  return y;
 }
 const dot=(v,w)=>v.reduce((s,x,i)=>s+x*w[i],0);
 const total=dot(b,b);
 if(!(total>0&&Number.isFinite(total)))throw Error('Yük normu geçersiz.');
 let residual=b.slice(),p=transpose(b),g=dot(p,p),iter=0;
 while(g>1e-20*total){
  if(++iter>1500||iter*(entries+n+A.length)>12000000)throw Error('İzdüşüm yakınsamadı.');
  const q=A.map(row=>row.reduce((s,[j,a])=>s+a*p[j],0));
  const step=g/dot(q,q);
  for(let i=0;i<q.length;i++)residual[i]-=step*q[i];
  const z=transpose(residual),next=dot(z,z);
  for(let j=0;j<n;j++)p[j]=z[j]+next/g*p[j];
  g=next;
 }
 const loss=dot(residual,residual)/total;
 if(!(loss>=0&&loss<=1+1e-8&&Math.abs(dot(b,residual)/total-loss)<1e-7))
  throw Error('İzdüşüm diklik denetimi başarısız.');
 return Math.min(1,loss);
}

function solve98(model,count,active){
 return new Promise((resolve,reject)=>{
  if(!active())return resolve(null);
  let cancel;
  const watch=setInterval(()=>{
   if(!active()){
    clearInterval(watch);
    cancel?.();
    resolve(null);
   }
  },100);
  try{
   cancel=sparse63eWorker({...model.d,compare99:true},count,msg=>{
    clearInterval(watch);
    if(!active())return resolve(null);
    try{
     if(msg.error)throw Error(msg.error);
     const complete=modes63fQuality(msg.result,.95,[0,1]).passed;
     const reply={result:msg.result,history:[{requested:count}],complete};
     assess85(model,reply);
     if(!complete)throw Error('X/Y etkin kütle hedefi eksik.');
     resolve(reply);
    }catch(e){reject(e)}
   });
  }catch(e){clearInterval(watch);reject(e)}
 });
}

function sample98(model,reply,p,axis,c,panels){
 const r=horizontal86(model,reply,p);
 const check=balance89(model,reply,r,axis,c,cut88(model,reply,r,axis,c));
 if(!check.ok||!check.matched)throw Error('Kesit dengesi sağlanamadı.');
 const coverage=coverage96(model,reply,axis,panels);
 const values=new Map(),edges=new Map();
 let peak=0;
 for(const {sign,rows} of response95(model,reply,r,axis,c,panels).cases){
  for(const floor of new Set(rows.map(x=>x.floor))){
   const group=rows.filter(x=>x.floor===floor),v=torsion93(group,axis,r.correlation);
   edges.set(JSON.stringify([sign,floor]),{mm:v.diff,label:group[0].label+(sign>0?' +%5':' −%5'),
    pair:JSON.stringify(v.ends.map(x=>[x.key,x.end]))});
  }
  for(const row of rows){
   const key=JSON.stringify([sign,row.floor,row.key,row.end]);
   if(values.has(key)||!Number.isFinite(row.mm))throw Error('Öteleme eşleşmesi geçersiz.');
   values.set(key,{mm:row.mm,label:row.label+' · '+row.name+' '+(row.end||'')+(sign>0?' +%5':' −%5')});
   peak=Math.max(peak,row.mm);
  }
 }
 return {count:reply.result.modes.length,values,edges,peak,coverage};
}

function change98(a,b){
 if(!a.values.size||a.values.size!==b.values.size)throw Error('Yanıt sayısı değişti.');
 let worst=null;
 for(const [key,x] of a.values){
  const y=b.values.get(key);
  if(!y)throw Error('Aynı kat ve uç karşılaştırılamadı.');
  const delta=Math.abs(y.mm-x.mm),base=Math.max(x.mm,y.mm);
  const ratio=base>0?delta/base:0;
  if(!worst||ratio>worst.ratio)worst={label:y.label,delta,ratio};
 }
 return worst;
}

function compare98(host,model,initial,p,axis,c,panels,current){
 const run=make('button','Burulma için mod sayısını karşılaştır',host);
 const log=make('div',undefined,host);
 log.setAttribute('aria-live','polite');
 run.onclick=async()=>{
  run.disabled=true;
  log.replaceChildren();
  const active=()=>log.isConnected&&!mgr.hidden&&!log.closest('details:not([open])');
  const pct=x=>x==null?'belirsiz':'%'+(100*x).toFixed(3);
  let prev=null,change=null,edge=null;
  try{
   for(const n of [4,8,16,24,32].filter(k=>k>=initial.result.modes.length&&k<=model.d.reducedDofs)){
    if(!active()||!current())throw Error('Model veya görünüm değişti.');
    const line=make('p',n+' mod çözülüyor…',log);
    const reply=n===initial.result.modes.length?initial:await solve98(model,n,active);
    if(!reply||!active()||!current())throw Error('Karşılaştırma durdu.');
    const sample=sample98(model,reply,p,axis,c,panels);
    const relative=sample.coverage.map(v=>v.split?.relative);
    line.textContent=n+' mod · En büyük göreli öteleme '+sample.peak.toFixed(6)+' mm';
    make('p','İzin verilen yükte temsil · −%5 '+pct(relative[0])+' · +%5 '+pct(relative[1])+' · Ek moment '+pct(relative[2]),log);
    if(prev){
     change=change98(prev,sample);
     edge=edgeChange99(prev,sample);
     make('p',edge.switched?'Kritik uç çifti değişti. Uç farkları aynı noktalarda karşılaştırılamadı.':'Karşılıklı uç farkındaki en büyük değişim '+pct(edge.ratio)+' · '+edge.label+' · '+edge.delta.toFixed(7)+' mm',log);
     make('p',prev.count+' → '+n+' mod · En büyük oransal değişim '+pct(change.ratio)+' · '+change.label+' · '+change.delta.toFixed(6)+' mm',log);
    }
    prev=sample;
    if(change&&change.ratio<=.01&&!edge.switched&&edge.ratio<=.01&&relative.every(x=>x!=null&&x>=.95))break;
   }
   const met=change&&change.ratio<=.01&&!edge.switched&&edge.ratio<=.01&&prev.coverage.every(v=>v.split?.relative>=.95);
   make('strong',met?'İnceleme hedefleri sağlandı.':'Mod sınırında yakınsama doğrulanamadı.',log);
   make('p','Deney hedefleri her yükte en az %95 temsil ve hem tekil noktalarda hem aynı karşılıklı uç farklarında en çok %1 değişimdir. Fark iki ölçümün büyüğüne bölünür. Ana analiz değişmedi. A1 kararı verilmez.',log);
  }catch(e){log.replaceChildren();make('p','Karşılaştırma tamamlanamadı. '+e.message,log)}
  finally{run.disabled=false}
 };
}

function edgeChange99(a,b){
 const change=change98({values:a.edges},{values:b.edges});
 return {...change,switched:[...a.edges].some(([key,x])=>b.edges.get(key).pair!==x.pair)};
}

function force100(d,panels,axis){
 const force=new Float64Array(d.fullDofs);
 if(![0,1].includes(axis))throw Error('Yatay yön gerekli.');
 for(const panel of panels)for(const {i,df} of panel.loads){
  if(!Number.isInteger(i)||d.translationAxes[i]!==axis||!Number.isFinite(df))throw Error('Ek moment yükü geçersiz.');
  force[i]+=df;
 }
 return force;
}

// Scalar harmonic compliance for the extra couple, with mass-proportional damping.
function study100(d,force){
 const allowed=1-projection97(d,force);
 if(!(allowed>1e-6))throw Error('Kısıtlı yük payı çok küçük.');
 const steps=[];
 for(const count of [8,16,32]){
  const r=signedRitz100(d,force,count);
  const fraction=r.capturedMassT/(r.upperBoundT*allowed);
  if(!Number.isFinite(fraction)||fraction>1.00001)throw Error('İzdüşüm sınırı aşıldı.');
  const staticValue=r.modes.reduce((s,v)=>s+v.gamma**2/v.lambda,0);
  const response=[.5,1,2,4,8].map(hz=>{
   const w=2*Math.PI*hz;
   let re=0,im=0;
   for(const v of r.modes){
    const a=v.lambda-w*w,b=w; // C = (1/s) M
    const k=v.gamma**2/(a*a+b*b);
    re+=k*a;im-=k*b;
   }
   return Math.hypot(re,im)/staticValue;
  });
  if(!response.every(Number.isFinite))throw Error('Frekans yanıtı geçersiz.');
  const prev=steps.at(-1);
  const change=prev?Math.max(...response.map((x,i)=>Math.abs(x-prev.response[i])/Math.max(x,prev.response[i],1e-12))):null;
  steps.push({count:r.modes.length,fraction:Math.min(1,fraction),response,change,
   converged:r.modes.filter(v=>v.converged).length,breakdown:r.breakdown});
  if(r.breakdown||r.modes.length<count)break;
 }
 return {steps,realDesignAllowed:false,dynamicDesignAllowed:false};
}

function panel100(host,d,axis,panels,current){
 const run=make('button','Ek moment için Ritz analizi',host);
 const out=make('div',undefined,host);
 run.onclick=()=>{
  let worker,url,watch,timeout;
  const stop=()=>{
   clearInterval(watch);clearTimeout(timeout);
   worker?.terminate();
   if(url)URL.revokeObjectURL(url);
   run.disabled=false;
  };
  const fail=msg=>{stop();out.textContent=msg};
  const open=()=>out.isConnected&&!mgr.hidden&&!out.closest('details:not([open])');
  try{
   if(!current())throw Error('Model değişti.');
   run.disabled=true;out.textContent='Yüke bağlı Ritz vektörleri hesaplanıyor…';
   const src=[contact61rFactor,contact61rBack,modal63dMax,modal63dEigen,sparse63eRows,sparse63eDot,sparse63eMV,
    projection97,signedRitz100,study100].map(f=>f.toString()).join('\n')+
    '\nonmessage=e=>{try{postMessage(study100(e.data.d,e.data.force))}catch(err){postMessage({error:err.message})}}';
   url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
   worker=new Worker(url);
   worker.onerror=e=>fail(e.message||'Ritz çözümü kesildi.');
   watch=setInterval(()=>{if(!open())fail('Ritz analizi durduruldu.')},150);
   timeout=setTimeout(()=>fail('Ritz analizi süre sınırını aştı.'),60000);
   worker.onmessage=({data})=>{
    stop();
    try{
     if(!open()||!current())throw Error('Görünüm veya model değişti.');
     if(data.error)throw Error(data.error);
     out.replaceChildren();
     make('strong','XY'[axis]+' · Ek momentin Ritz uzayında temsili',out);
     make('p','İzin verilen yük içindeki pay, yakınsamamış Ritz vektörlerini de içerir. Ana modal çözüm ve A1 kararı değişmez.',out);
     for(const s of data.steps){
      make('strong',s.count+' vektör · %'+(100*s.fraction).toFixed(3)+' temsil',out);
      make('p','Özçift artık sınırını geçen '+s.converged+'/'+s.count+
       (s.change===null?'':' · En büyük yanıt değişimi %'+(100*s.change).toFixed(6)),out);
      if(s.breakdown)make('p','Yeni bağımsız vektör oluşmadı.',out);
     }
     const last=data.steps.at(-1);
     if(last.fraction<.95)make('strong','Ritz temsili %95 inceleme hedefinin altında.',out);
     const detail=make('details',undefined,out);
     make('summary','Harmonik yanıt / statik yanıt',detail);
     make('p','Yalnız ek kuvvet çiftine ait skaler esneklik genliği. Deney sönümü C = (1/s) M. Deprem spektrumu ve eleman kuvvetleri kapsam dışı.',detail);
     last.response.forEach((v,i)=>make('p',[.5,1,2,4,8][i]+' Hz · '+v.toFixed(6),detail));
    }catch(e){out.textContent=e.message}
   };
   worker.postMessage({d,force:force100(d,panels,axis)});
  }catch(e){fail(e.message)}
 };
}

// Each sign uses its own total load basis. Never add modal envelopes.
function targets101(model,axis){
 const d=model.mesh89.d61,targets=[];
 for(const e of d.elements.filter(e=>e.type==='Kolon')){
  const nodes=model.system90.stations.filter(s=>s.element===e.key);
  const ends=e.z.map(z=>nodes.filter(n=>Math.abs(n.xyzM[2]-z/100)<1e-6));
  if(ends.some(a=>a.length!==1))throw Error('Kolon uçları eksik.');
  const [[lo],[hi]]=ends;
  if(Math.hypot(lo.xyzM[0]-hi.xyzM[0],lo.xyzM[1]-hi.xyzM[1])>1e-6)throw Error('Düşey kolon gerekli.');
  targets.push({x:lo.xyzM[0],y:lo.xyzM[1],z:lo.xyzM[2],h:hi.xyzM[2]-lo.xyzM[2],floor:e.floor,label:e.floorName,name:e.name,lo:lo.dofs[axis]-1,hi:hi.dofs[axis]-1});
 }
 for(const {e,lo,hi,end} of wallEnds92(model))
  targets.push({x:lo.xyzM[0],y:lo.xyzM[1],z:lo.xyzM[2],h:hi.xyzM[2]-lo.xyzM[2],floor:e.floor,label:e.floorName,name:e.name+' '+end,lo:lo.dofs[axis]-1,hi:hi.dofs[axis]-1});
 if(!targets.length)throw Error('Kat uçları eksik.');
 return targets;
}

function spectral101(d,force,count,setup){
 const {p,c,axis,targets}=setup;
 const r=signedRitz100(d,force,count);
 const C=r.modes.map(a=>r.modes.map(b=>spectrum63gRho(a.periodS,b.periodS)));
 const scales=r.modes.map(m=>m.gamma*p.g*spectrum63gSa(p,m.periodS,axis)/
  (reduced63hRa(p,m.periodS,c.R,c.D,c.I)*m.lambda));
 const rows=targets.map(t=>{
  const at=(v,i)=>d.T[i].reduce((s,[j,x])=>s+x*v[j],0);
  const signed=r.vectors.map((v,j)=>(at(v,t.hi)-at(v,t.lo))*scales[j]);
  return {...t,mm:1000*spectrum63gCombine(signed,C).cqc};
 });
 return {rows,count:r.modes.length,breakdown:r.breakdown,captured:r.capturedMassT,
  converged:r.modes.filter(m=>m.converged).length,realDesignAllowed:false,dynamicDesignAllowed:false};
}

function cases101(d,extra,setup){
 const results=[];
 for(const sign of [-1,1]){
  const force=Float64Array.from(extra,(v,i)=>sign*v+(d.translationAxes[i]===setup.axis?d.fullMassDiagonal[i]:0));
  const norm=force.reduce((s,f,i)=>s+(f?f*f/d.fullMassDiagonal[i]:0),0)*(1-projection97(d,force));
  if(!(norm>0&&Number.isFinite(norm)))throw Error('Yük izdüşümü belirsiz.');
  const history=[];
  for(const count of [8,16,32,42]){
   const step=spectral101(d,force,count,setup),prev=history.at(-1);
   if(step.captured>norm*(1+1e-5))throw Error('Temsil oranı geçersiz.');
   step.share=Math.min(1,step.captured/norm);
   step.change=prev?step.rows.reduce((max,v,j)=>{
    const x=prev.rows[j].mm;
    return Math.max(max,Math.abs(x-v.mm)/Math.max(1e-9,x,v.mm));
   },0):null;
   step.stable=!!prev&&prev.count<step.count&&step.share>=.95&&step.change<=.01;
   history.push(step);
   if(step.breakdown||step.count<count||step.stable&&prev?.stable)break;
  }
  results.push({sign,history,stable:history.at(-1).stable&&!!history.at(-2)?.stable});
 }
 return results;
}

function panel101(host,model,axis,panels,p,c,current,both=false){
 if(both)make('p',(c.pair||[c,c]).map((v,i)=>'XY'[i]+' · R '+v.R+' · D '+v.D).join(' / ')+' · Ortak I '+c.I,host);
 const button=make('button',both?'X ve Y kat ötelemelerini özetle':'Ritz ile kat ötelemelerini karşılaştır',host);
 const out=make('div',undefined,host);
 button.onclick=()=>{
  const active=()=>out.isConnected&&!mgr.hidden&&!out.closest('details:not([open])');
  let w,url,timer,watch;
  function stop(){
   clearInterval(watch);clearTimeout(timer);w?.terminate();
   if(url)URL.revokeObjectURL(url);
   button.disabled=false;
  }
  function fail(message){stop();out.textContent=message}
  try{
   if(!current())throw Error('Analizi yenileyin.');
   button.disabled=true;out.textContent=both?'Dört durum çözülüyor…':'İki dışmerkezlik durumu çözülüyor…';
   const src=[contact61rFactor,contact61rBack,modal63dMax,modal63dEigen,sparse63eRows,sparse63eDot,sparse63eMV,
    projection97,signedRitz100,spectrum63gRho,spectrum63gSa,reduced63hRa,spectrum63gCombine,spectral101,cases101]
    .map(f=>f.toString()).join('\n')+'\nonmessage=e=>{try{const [d,jobs]=e.data;postMessage(jobs.map(args=>cases101(d,...args)))}catch(e){postMessage({error:e.message})}}';
   url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));w=new Worker(url);
   w.onerror=e=>fail(e.message||'Ritz çözümü kesildi.');
   timer=setTimeout(()=>fail('Ritz süre sınırı aşıldı.'),60000);
   watch=setInterval(()=>{if(!active())fail('Karşılaştırma durduruldu.')},150);
   w.onmessage=({data:result})=>{
    stop();
    try{
     if(!active()||!current())throw Error('Model veya görünüm değişti.');
     if(result.error)throw Error(result.error);
     if(both)return panel103(out,compare103(result));
     const [data]=result;
     out.replaceChildren();
     make('strong','XY'[axis]+' · Ritz kat ötelemeleri',out);
     make('p','Azaltılmış spektrum · %5 sönüm · Ölçeklenmemiş CQC. Toplam yük temsili saf moment yeterliliğini göstermez. Kütle matrisi sabittir. A1 ve tasarım aktarımı kapalı.',out);
     for(const item of data){
      const last=item.history.at(-1);
      make('strong',(item.sign>0?'+%5':'−%5')+' · '+(item.stable?'İki adımda kararlı':'Kararlılık doğrulanamadı'),out);
      panel102(out,item,axis);
      for(const f of new Set(last.rows.map(t=>t.floor))){
       const rows=last.rows.filter(t=>t.floor===f).sort((a,b)=>b.mm-a.mm);
       const details=make('details',undefined,out),v=rows[0];
       make('summary',v.label+' · '+v.name+' · '+v.mm.toFixed(5)+' mm',details);
       for(const t of rows)make('p',t.name+' · '+t.mm.toFixed(5)+' mm',details);
      }
      const log=make('details',undefined,out);
      make('summary',last.count+' vektör · Toplam yük %'+(100*last.share).toFixed(3),log);
      make('p','Deney hedefi iki ardışık artışta en az %95 temsil ve her uçta en çok %1 değişim. Yakınsamamış Ritz vektörleri de dahildir.',log);
      for(const s of item.history)make('p',s.count+' vektör · Özçift denetimini geçen '+s.converged+(s.change===null?'':' · En büyük değişim %'+(100*s.change).toFixed(5)),log);
     }
    }catch(e){out.textContent=e.message}
   };
   const jobs=both?jobs103(model,p,c):[[force100(model.d,panels,axis),{p,c,axis,targets:targets101(model,axis)}]];
   w.postMessage([model.d,jobs]);
  }catch(e){fail(e.message)}
 };
}

function stories102(rows,axis){
 return [...new Set(rows.map(t=>t.floor))].sort((a,b)=>a-b).map(floor=>{
  const group=rows.filter(t=>t.floor===floor),label=group[0].label;
  try{
   const {ends,peak}=edges93(group,axis),[a,b]=ends;
   const avg=(a.mm+b.mm)/2,max=Math.max(a.mm,b.mm);
   return {floor,label,ends,avg,z:a.z,h:a.h,perM:avg/a.h,
    ratio:avg>1e-9?max/avg:null,interior:peak.mm>max+1e-9};
  }catch(e){return {floor,label,error:e.message}}
 });
}

function neighbors102(stories){
 return stories.map((s,i)=>{
  function compare(j){
   const t=stories[j];
   if(!t||s.error||t.error||Math.abs(s.floor-t.floor)!==1)return null;
   const [low,high]=i<j?[s,t]:[t,s];
   if(Math.abs(low.z+low.h-high.z)>1e-6||low.z< -1e-6&&high.z>= -1e-6||
      !(t.perM>1e-9))return null;
   return s.perM/t.perM;
  }
  return {...s,below:compare(i-1),above:compare(i+1)};
 });
}

function panel102(out,item,axis){
 const box=make('details',undefined,out);
 make('summary','Kat uçları ve komşu katlar · '+(item.sign>0?'+%5':'−%5'),box);
 if(!item.stable){
  make('p','Ritz sonuçları kararlı olmadığı için oranlar gösterilmiyor.',box);
  return;
 }
 make('p','Taşıyıcı uçlarının CQC tepeleri eşzamanlı olmayabilir. Diyafram sınırı doğrulanmadı. A1/B2 uygunluk kararı verilmez.',box);
 const fmt=x=>x===null?'—':x.toFixed(4);
 for(const s of neighbors102(stories102(item.history.at(-1).rows,axis))){
  make('strong',s.label,box);
  if(s.error){make('p',s.error,box);continue}
  make('p',s.ends.map(t=>t.name+' '+fmt(t.mm)+' mm').join(' · '),box);
  make('p','Uç maksimumu / ortalama '+fmt(s.ratio)+' · Ortalama / kat yüksekliği '+fmt(s.perM)+' ‰',box);
  make('p','Öteleme oranı / alt kat '+fmt(s.below)+' · / üst kat '+fmt(s.above),box);
  if(s.interior)make('strong','İç noktada daha büyük öteleme var.',box);
 }
 make('p','— İki komşu kot arasında süreklilik yok, sıfır kot geçiliyor, veri eksik veya payda sıfıra yakın.',box);
}

// Compare individual drift amplitudes. Never sum separate spectral peaks.
function peaks103(cases,axis){
 if(![0,1].includes(axis)||cases.length!==2||![-1,1].every(sign=>cases.some(c=>c.sign===sign)))
  throw Error('İki dışmerkezlik işareti gerekli.');
 const peaks=new Map();
 let keys;
 for(const item of cases){
  if(!item.stable)throw Error('XY'[axis]+' yönünde kararlılık doğrulanamadı.');
  const rows=item.history.at(-1).rows;
  const ids=JSON.stringify(rows.map(({floor,lo,hi,x,y,z,h})=>[floor,lo,hi,x,y,z,h]));
  if(!rows.length||keys&&ids!==keys)throw Error('Uç listeleri uyuşmuyor.');
  keys=ids;
  for(const story of stories102(rows,axis)){
   if(story.error)throw Error(story.label+' · '+story.error);
   const {peak}=edges93(rows.filter(t=>t.floor===story.floor),axis);
   const value=peak.mm/story.h;
   if(!Number.isFinite(value))throw Error('Öteleme oranı geçersiz.');
   const old=peaks.get(story.floor);
   if(!old||value>old.value)peaks.set(story.floor,{...peak,value,axis,sign:item.sign});
   else if(value===old.value){old.sign=0;old.other=peak.name}
  }
 }
 return [...peaks.values()];
}

function compare103(data){
 const x=peaks103(data[0],0),y=peaks103(data[1],1);
 if(x.length!==y.length)throw Error('Kat sayıları farklı.');
 return x.map((a,i)=>{
  const b=y[i];
  if(a.floor!==b.floor||a.z!==b.z||a.h!==b.h)throw Error('Kat kotları farklı.');
  return {label:a.label,x:a,y:b,max:Math.max(a.value,b.value)};
 }).sort((a,b)=>b.max-a.max);
}

function jobs103(model,p,c){
 return [0,1].map(axis=>{
  const {panels}=mass95(model,axis);
  return [force100(model.d,panels,axis),{p,c:c.pair?.[axis]??c,axis,targets:targets101(model,axis)}];
 });
}

function panel103(out,stories){
 out.replaceChildren();
 make('strong','X ve Y · Kat öteleme özeti',out);
 make('p','Katlar en büyük uç ötelemesi / kat yüksekliğine göre sıralı. Çubuklar en yüksek orana göre çizilir. Ölçeklenmemiş CQC tepeleri ayrı değerlendirilir. Tasarım ve uygunluk kararı verilmez.',out);
 for(const s of stories){
  make('strong',s.label+' · '+(s.max===0?'Öteleme yok':s.x.value===s.y.value?'X ve Y eşit':s.x.value>s.y.value?'X daha büyük':'Y daha büyük'),out);
  for(const t of [s.x,s.y]){
   const who=t.sign===0?t.name+' / '+t.other+' (eşit)':(t.sign>0?'+%5 ':'−%5 ')+t.name;
   make('p','XY'[t.axis]+' · '+who+' · '+t.mm.toFixed(5)+' mm · '+t.value.toFixed(5)+' ‰',out);
   const bar=make('div',undefined,out);
   bar.setAttribute('aria-hidden','true');
   bar.style.cssText='height:6px;border-radius:3px;background:'+(t.axis?'#ffbd66':'#31cfb2')+';width:'+(stories[0].max?100*t.value/stories[0].max:0)+'%';
  }
 }
}

function factors104(p,axis,x,y,I){
 const pair=[x,y??x].map(({R,D},i)=>{
  try{reduced63hRa(p,0,R,D,I)}
  catch(e){throw Error('XY'[i]+' yönü · '+e.message)}
  return {R,D,I};
 });
 return {...pair[axis],pair};
}

// Experimental cut comparison only. Keep the model and design results unchanged.
function compare105(p,c,mass,period,irregular,cut,balance){
 if(!balance?.ok||!balance.matched||cut?.realDesignAllowed!==false||
    cut.dynamicDesignAllowed!==false||!(cut.cqc>1e-8)||!Number.isFinite(balance.total)||
    Math.abs(balance.total-cut.cqc)>1e-5*cut.cqc)
  throw Error('Kesit ve yay tepkisi dengesi doğrulanamadı.');
 const v=reference87(p,c,mass,period,cut.cqc,irregular);
 return {...v,differenceKN:v.targetKN-cut.cqc};
}

function modes105(p,c,mass,period,irregular,cut,balance,correlation){
 const v=compare105(p,c,mass,period,irregular,cut,balance);
 const forces=cut.forces.map(f=>f*v.factor);
 const combined=spectrum63gCombine(forces,correlation).cqc;
 if(!Number.isFinite(combined)||Math.abs(combined-v.scaledKN)>1e-7*v.scaledKN)
  throw Error('Ölçekli mod bileşkesi doğrulanamadı.');
 return {...v,forces,combined};
}

function panel105(out,axis,cut,v){
 const kn=x=>x.toFixed(3)+' kN';
 make('strong',axis+' · Radye üstü kesme karşılaştırması · Deney',out);
 make('p','Kesit kotu '+cut.z.toFixed(3)+' m · Üst düğümler '+cut.upperT.toFixed(3)+' t · Radye kotundaki düğüm kütleleri hariç.',out);
 make('p','Model CQC '+kn(cut.cqc)+' · Hedef '+kn(v.targetKN)+' · Hedef eksi model '+kn(v.differenceKN),out);
 make('p','Önizleme katsayısı '+v.factor.toFixed(4)+' · Yeniden birleştirilen kesme '+kn(v.combined),out);
 make('small','Tasarım taban kesmesi değildir. Referansın kesitle uyumunu kontrol edin. Modele ve ötelemelere uygulanmadı.',out);
 const rows=make('details',undefined,out);
 make('summary','İşaretli modlar · Model → Önizleme',rows);
 v.forces.forEach((f,i)=>make('p',(i+1)+'. mod · '+kn(cut.forces[i])+' → '+kn(f),rows));
}

// Inertial resultant above each horizontal plane, not member end forces.
function profile106(levels,nodes,C,factor=1){
 if(!levels.length||!C.length||!Number.isFinite(factor)||factor<1)
  throw Error('Kot, mod veya ölçek eksik.');
 return levels.map(({z,label},i)=>{
  if(!Number.isFinite(z)||i&&z-levels[i-1].z<=1e-6)throw Error('Kesit kotları sıralı değil.');
  const forces=C.map(()=>0);
  let mass=0;
  for(const n of nodes){
   if(!Number.isFinite(n.z)||!Number.isFinite(n.mass)||n.mass<0||n.forces.length!==C.length)
    throw Error('Düğüm verisi eksik.');
   if(n.z-z<=1e-6)continue;
   mass+=n.mass;
   n.forces.forEach((f,k)=>forces[k]+=f);
  }
  if(!(mass>0))throw Error('Kesit üzerinde kütle yok.');
  const cqc=spectrum63gCombine(forces,C).cqc;
  const scaled=spectrum63gCombine(forces.map(f=>f*factor),C).cqc;
  return {label,z,mass,forces,cqc,scaled,realDesignAllowed:false,dynamicDesignAllowed:false};
 });
}

function cuts106(model,reply,r,axis,c,cut,factor=1){
 const d=model.mesh89.d61,floors=plans95(d);
 const levels=floors.map((f,i)=>{
  const z=i?floors[i-1].z:cut.z;
  if(f.floor!==i||!(f.z>z+1e-6))throw Error('Kat sırası veya kotu eksik.');
  return {z,label:f.label};
 });
 if(d.elements.some(e=>Number.isInteger(e.floor)&&e.floor>=floors.length))
  throw Error('Üst kat döşemesi eksik.');
 const modes=reduce87(r,axis,c).modes;
 const nodes=model.g.nodes.map(n=>{
  const j=n.dofs[axis]-1,mass=model.d.fullMassDiagonal[j];
  const forces=modes.map((q,k)=>{
   const m=reply.result.modes[k];
   return mass*m.fullVector[j]*m.participation[axis]*q.saG*r.parameters.g;
  });
  return {z:n.xyz[2],mass,forces};
 });
 const rows=profile106(levels,nodes,r.correlation,factor);
 const base=rows[0];
 if(cut.forces.length!==base.forces.length||base.forces.some((f,k)=>
   !(Math.abs(f-cut.forces[k])<=1e-7*Math.max(1,Math.abs(f))))||
   Math.abs(base.mass-cut.upperT)>1e-7*base.mass)
  throw Error('Radye üstü modal toplam uyuşmuyor.');
 return rows;
}

function panel106(host,model,reply,r,axis,c,cut,factor){
 const box=make('details',undefined,host);
 const scaled=factor!==undefined;
 make('summary','XY'[axis]+(scaled?' · Ölçekli kat kesmeleri':' · Kat kesmeleri')+' · Ön inceleme',box);
 try{
  const rows=cuts106(model,reply,r,axis,c,cut,factor);
  make('p','Kesit düzlemi hariç üst düğümlerin işaretli ataletleri her modda toplanıp CQC ile birleştirildi. Ölçeksiz denge için kat ayrıntısını açın. Tasarımda kullanmayın.',box);
  if(scaled)make('p','Tüm kesitlerde radye üstü önizleme katsayısı '+factor.toFixed(4)+' kullanıldı. Model değişmedi.',box);
  const peak=Math.max(...rows.map(t=>t.scaled));
  for(const t of rows.reverse()){
   const detail=make('details',undefined,box);
   make('summary',t.label+' · '+t.z.toFixed(3)+' m · '+t.scaled.toFixed(3)+' kN',detail);
   make('p','Üst kütle '+t.mass.toFixed(3)+' t · Ölçeksiz CQC '+t.cqc.toFixed(3)+' kN',detail);
   panel107(detail,model,reply,r,axis,c,t);
   t.forces.forEach((f,i)=>make('p',(i+1)+'. mod · '+f.toFixed(4)+(scaled?' → '+(f*factor).toFixed(4):'')+' kN',detail));
   const bar=make('div',undefined,box);
   bar.setAttribute('aria-hidden','true');
   bar.style.cssText='height:6px;border-radius:3px;background:#31cfb2;width:'+(peak?100*t.scaled/peak:0)+'%';
  }
 }catch(e){make('p','Kat kesmeleri hesaplanamadı. '+e.message,box)}
}

function section107(model,axis,z){
 const base=partition88(model,axis).z;
 if(!Number.isFinite(z)||z<base-1e-6)throw Error('Kesit kotu geçersiz.');
 const section=crossing89(model,axis,Math.abs(z-base)<=1e-6?undefined:z);
 const types=new Map(model.mesh89.d61.elements.map(e=>[e.key,e.type]));
 const top=model.g.nodes.filter(n=>n.xyz[2]>section.foot+1e-6).map(n=>n.dofs[axis]-1);
 const parts=section.parts.map(p=>({...p,type:types.get(p.id)??'Diğer'}));
 return {...section,parts,top};
}

function balance107(model,reply,r,axis,c,t){
 const {parts,top,offset,foot}=section107(model,axis,t.z);
 const modes=reduce87(r,axis,c).modes;
 if(!modes.length||modes.length!==t.forces.length||r.signature!==model.d.signature||
    reply.result.signature!==r.signature||!reply.complete)throw Error('Güncel modal çözüm gerekli.');
 const rows=modes.map((q,k)=>{
  const m=reply.result.modes[k],u=m.fullVector;
  const acc=m.participation[axis]*q.saG*r.parameters.g,disp=acc/m.lambda;
  const action=reactions90(model,m);
  const constraint=top.reduce((s,i)=>s+action[i],0)*disp;
  const extra=offset.reduce((s,i)=>s+model.d.fullMassDiagonal[i]*u[i],0)*acc;
  let column=0,wall=0,other=0;
  for(const p of parts){
   const force=p.row.reduce((s,v,j)=>s+v*u[p.dofs[j]-1],0)*disp;
   if(p.type==='Kolon')column+=force;
   else if(p.type==='Perde')wall+=force;
   else other+=force;
  }
  const demand=t.forces[k],sum=column+wall+other+constraint+extra;
  const gap=demand-sum;
  if(!Number.isFinite(gap))throw Error('Sonlu modal kuvvet gerekli.');
  return {column,wall,other,constraint,extra,demand,sum,gap,ok:Math.abs(gap)<=1e-5*Math.max(1,Math.abs(demand))};
 });
 const combine=key=>spectrum63gCombine(rows.map(v=>v[key]),r.correlation).cqc;
 return {rows,foot,ok:rows.every(v=>v.ok),column:combine('column'),wall:combine('wall'),
  sum:combine('sum'),gap:combine('gap'),realDesignAllowed:false,dynamicDesignAllowed:false};
}

function panel107(detail,model,reply,r,axis,c,t){
 const box=make('div',undefined,detail);
 detail.ontoggle=()=>{
  if(!detail.open||box.childNodes.length)return;
  try{
   const v=balance107(model,reply,r,axis,c,t);
   make('strong',v.ok?'Ölçeksiz modal denge sağlandı':'Denge hatası · Sonucu kullanmayın',box);
   const kn=f=>f.toFixed(4)+' kN';
   make('p','Eleman kesiti '+v.foot.toFixed(3)+' m · Kolon '+kn(v.column)+' · Perde '+kn(v.wall),box);
   make('p','Katkıların bileşkesi '+kn(v.sum)+' · Fark '+v.gap.toExponential(3)+' kN',box);
   make('small','Grup CQC değerleri toplanmaz. Denge her modda işaretli kuvvetlerle kontrol edilir. Bu kontrol dayanım onayı vermez.',box);
   const log=make('details',undefined,box);
   make('summary','Modal denge ayrıntıları',log);
   v.rows.forEach((a,i)=>make('p',(i+1)+'. mod · '+(a.ok?'Dengede':'Hata')+' · Atalet '+kn(a.demand)+
    ' · Kolon '+kn(a.column)+' · Perde '+kn(a.wall)+' · Diğer '+kn(a.other)+
    ' · Kısıt '+kn(a.constraint)+' · Ara kot '+kn(a.extra)+' · Fark '+a.gap.toExponential(3)+' kN',log));
  }catch(e){make('p','Denge doğrulanamadı. '+e.message,box)}
 };
}

// Local elastic nodal actions, in the member's i → j coordinate system.
function ends108(f,u){
 if(u.length!==12||!u.every(Number.isFinite))throw Error('Uç hareketleri eksik.');
 const mul=(A,x)=>A.map(row=>row.reduce((s,a,j)=>s+a*x[j],0));
 const rotate=x=>[0,3,6,9].flatMap(i=>mul(f.axes,x.slice(i,i+3)));
 const local=mul(f.Klocal,rotate(u)),global=mul(f.Kglobal,u);
 const check=rotate(global);
 if(!local.every((v,i)=>Math.abs(v-check[i])<=1e-7*Math.max(1,Math.abs(v))))
  throw Error('Yerel ve global uç kuvvetleri uyuşmuyor.');
 return local;
}

function frames117(model){
 const x=model.mesh89;
 if(model.d.name==='Etkin kesit · G+ψQ'||model.variant116||model.assembled117){
  const fs=model.assembled117;
  if(!model.variant116||model.d.name!=='Etkin kesit · G+ψQ'||!fs?.length||
     fs.length!==x.j62.trial.frameMembers.length)throw Error('Etkin çubuk kayıtları eksik.');
  return fs;
 }
 const mat=new Map(x.b61.stiffness.material.byElement.map(a=>[a.element,a]));
 const frames=frame48Build(x.d61,1,.2,'timoshenko',M,mat);
 if(frames.issues.length||frames.members.length!==x.j62.trial.frameMembers.length)throw Error('Çubuk kapsamı eksik.');
 return frames.members;
}

function frames108(model,reply,r,axis,c){
 if(!reply.complete||model.d.signature!==r.signature||reply.result.signature!==r.signature)
  throw Error('Güncel modal çözüm gerekli.');
 const x=model.mesh89,k=x.j62.trial;
 const members=frames117(model);
 const nodes=new Map(k.stations.map(n=>[n.id,n]));
 const es=new Map(x.d61.elements.map(e=>[e.key,e]));
 const modes=reduce87(r,axis,c).modes;
 if(!modes.length)
  throw Error('Çubuk kapsamı eksik.');
 return members.map(f=>{
  const e=es.get(f.element),a=nodes.get(f.from),b=nodes.get(f.to);
  if(f.dofs.join()!==[...a.dofs,...b.dofs].join())throw Error('Uç sırası uyuşmuyor.');
  const signed=modes.map((q,i)=>{
   const m=reply.result.modes[i],scale=m.participation[axis]*q.saG*r.parameters.g/m.lambda;
   const forces=ends108(f,f.dofs.map(d=>m.fullVector[d-1]*scale));
   const [N,Y,Z,T,My,Mz,n,y,z,t,my,mz]=forces,L=f.lengthM;
   const err=Math.max(...[N+n,Y+y,Z+z,T+t,My+my+Z*L,Mz+mz-Y*L].map(Math.abs));
   if(!(err<=1e-7*Math.max(1,...forces.map(Math.abs))))throw Error('Çubuk uç dengesi sağlanamadı.');
   return forces.map((v,j)=>j<6?-v:v);
  });
  const cqc=signed[0].map((_,j)=>spectrum63gCombine(signed.map(v=>v[j]),r.correlation).cqc);
  return {floor:e.floor,name:e.name,label:e.floorName,type:e.type,id:f.id,axes:f.axes,a:a.xyzM,b:b.xyzM,signed,cqc,
   realDesignAllowed:false,dynamicDesignAllowed:false};
 });
}

function panel108(host,model,reply,r,axis,c,current){
 const box=make('details',undefined,host);
 make('summary','XY'[axis]+' · Kiriş ve kolon uç kuvvetleri',box);
 const out=make('div',undefined,box);
 box.ontoggle=()=>{
  if(!box.open)return;
  if(!current()){out.textContent='Analizi yenileyin.';return}
  if(out.childNodes.length)return;
  try{
   const frames=frames108(model,reply,r,axis,c);
   make('p','Azaltılmış spektrum · Ölçek ve ek dışmerkezlik uygulanmadı. CQC genlikleri eşzamanlı değildir. Yük birleşiminde veya tasarımda kullanmayın.',out);
   make('small','Yerel kesit işareti başlangıçta düğüm kuvvetinin tersi, bitişte aynıdır. Kuvvetler kN, momentler kN·m.',out);
   const keys=['N','Vy','Vz','T','My','Mz'];
   const xyz=v=>v.map(x=>x.toFixed(3)).join(', ');
   for(const f of frames){
    const row=make('details',undefined,out);
    make('summary',[f.label,f.type,f.name,f.id].join(' · '),row);
    row.ontoggle=()=>{
     if(!row.open||row.childNodes.length>1)return;
     make('p','Başlangıç → Bitiş (m) · ('+xyz(f.a)+') → ('+xyz(f.b)+')',row);
     make('small',f.axes.map((v,i)=>'xyz'[i]+' ('+xyz(v)+')').join(' · '),row);
     const show=(el,values)=>keys.forEach((key,j)=>make('p',key+' · '+values[j].toFixed(4)+' → '+values[j+6].toFixed(4)+' '+(j<3?'kN':'kN·m'),el));
     make('strong','CQC · Başlangıç → Bitiş',row);
     show(row,f.cqc);
     f.signed.forEach((v,i)=>{
      const log=make('details',undefined,row);
      make('summary',(i+1)+'. mod · İşaretli kesit kuvvetleri',log);
      show(log,v);
     });
    };
   }
  }catch(e){out.textContent='Uç kuvvetleri hesaplanamadı. '+e.message}
 };
}

// Scalar envelopes only. Never assemble peak components into a load vector.
function envelope109(x,y){
 const {min,max,values}=reduced63hEnvelope(x,y);
 if(!values.every(Number.isFinite))throw Error('Zarf değeri sonlu değil.');
 const primary=x===y?'Eşit':x>y?'X':'Y';
 return {x,y,min,max,primary,values,realDesignAllowed:false,dynamicDesignAllowed:false};
}

function pair109(xs,ys){
 const byId=new Map(ys.map(f=>[f.id,f]));
 if(!xs.length||xs.length!==ys.length||byId.size!==ys.length)throw Error('Parça sayıları uyuşmuyor.');
 const signature=f=>JSON.stringify([f.floor,f.type,f.label,f.name,f.a,f.b,f.axes]);
 return xs.map(f=>{
  const g=byId.get(f.id);
  if(!g||signature(f)!==signature(g)||f.cqc.length!==12||g.cqc.length!==12)
   throw Error('Parça, uç sırası veya yerel eksen uyuşmuyor.');
  byId.delete(f.id);
  const {id,name,floor,label,type,a,b,axes}=f;
  return {id,name,floor,label,type,a,b,axes,ends:f.cqc.map((x,j)=>envelope109(x,g.cqc[j])),
   realDesignAllowed:false,dynamicDesignAllowed:false};
 });
}

function results109(model,reply,r,c){
 const both=[0,1].map(i=>{
  const coeff=c.pair[i],cut=cut88(model,reply,r,i,coeff);
  const balance=balance89(model,reply,r,i,coeff,cut);
  if(!balance.ok||!balance.matched)throw Error('XY'[i]+' radye kesiti dengesi doğrulanamadı.');
  if(model.variant116){
   const rows=cuts106(model,reply,r,i,coeff,cut);
   if(!rows.length||!rows.every(t=>balance107(model,reply,r,i,coeff,t).ok))
    throw Error('XY'[i]+' kat dengesi doğrulanamadı.');
  }
  return frames108(model,reply,r,i,coeff);
 });
 return pair109(...both);
}

function panel109(host,model,reply,r,c,current){
 const box=make('details',undefined,host);
 make('summary','X ve Y · Uç kuvveti zarfları',box);
 const out=make('div',undefined,box);
 box.ontoggle=()=>{
  if(!box.open)return;
  if(!current()){out.textContent='Analizi yenileyin.';return}
  if(out.childNodes.length)return;
  try{
   const frames=results109(model,reply,r,c);
   make('p','±X ±0,30Y ve ±0,30X ±Y · Azaltılmış CQC genlikleri. Her sınır tek bileşene aittir. Eşzamanlı kuvvet takımı değildir. Ölçek, ek dışmerkezlik ve düşey yükler hariç. Tasarımda kullanmayın.',out);
   make('small',c.pair.map((v,i)=>'XY'[i]+' · R '+v.R+' · D '+v.D).join(' / ')+' · I '+c.I,out);
   const name=f=>[f.label,f.type,f.name,f.id].join(' · ');
   const keys=['N','Vy','Vz','T','My','Mz'];
   const end=j=>j<6?'Başlangıç':'Bitiş';
   const unit=j=>j%6<3?' kN':' kN·m';
   const range=(v,j)=>v.min.toFixed(4)+' … '+v.max.toFixed(4)+unit(j)+' · '+(v.primary==='Eşit'?'Eşit':v.primary+' ağırlıklı');
   const top=make('details',undefined,out);
   make('summary','Bileşen bazında en büyük genlikler',top);
   keys.forEach((key,i)=>{
    let best;
    for(const f of frames)for(const j of [i,i+6]){
     const v=f.ends[j];
     if(!best||v.max>best.v.max)best={f,j,v,count:1};
     else if(v.max===best.v.max)best.count++;
    }
    const {f,j,v,count}=best;
    make('p',key+' · '+name(f)+' · '+end(j)+' · '+range(v,j)+(count>1?' · '+count+' eşit uç':' '),top);
   });
   for(const f of frames){
    const row=make('details',undefined,out);
    make('summary',name(f),row);
    row.ontoggle=()=>{
     if(!row.open||row.childNodes.length>1)return;
     make('small','Yerel eksenler · Başlangıç → Bitiş (m) · '+[f.a,f.b].map(a=>a.map(x=>x.toFixed(3)).join(', ')).join(' → '),row);
     f.ends.forEach((v,j)=>{
      const d=make('details',undefined,row);
      make('summary',end(j)+' · '+keys[j%6]+' · '+range(v,j),d);
      make('p','X '+v.x.toFixed(4)+' · Y '+v.y.toFixed(4)+unit(j),d);
      let k=0;
      for(const sx of ['−','+'])for(const sy of ['−','+']){
       make('p',sx+'X '+sy+'0,30Y = '+v.values[k++].toFixed(4)+unit(j),d);
       make('p',sx+'0,30X '+sy+'Y = '+v.values[k++].toFixed(4)+unit(j),d);
      }
     });
    };
   }
  }catch(e){out.textContent='Zarf hesaplanamadı. '+e.message}
 };
}

function gravity110(model,load={name:'G+Q',g:1,q:1}){
 if(model.variant116)throw Error('Etkin kesitte düşey yük birleştirmesi kapalı.');
 const x=model.mesh89;
 const solved=validate62lCases(x.b61,{...x.j62,trial:model.system90},x.i62,[load]);
 const s=solved.results[0];
 if(s.status!=='EXPERIMENT_SOLVED')throw Error(load.name+' çözülemedi. '+s.reason);
 const actual=s.result.contacts;
 checkContacts118(model,actual,load.name);
 return {contacts:actual,frames:recovery62mBuild(x.b61,x.d61,x.m61,solved).cases[0].frame};
}

function checkContacts118(model,actual,name){
 const expected=new Map(model.contacts90.map(t=>[t.dof,t]));
 if(!expected.size||expected.size!==actual.length||actual.some(t=>{
  const ref=expected.get(t.dof);
  return !expected.delete(t.dof)||t.state!==ref.state||t.k!==ref.k;
 }))throw Error(name+' ile modal ön yükün temel temasları farklı.');
}

function contact110(model,reply,r,c,contacts){
 const scales=c.pair.map((coef,i)=>reduce87(r,i,coef).modes.map((q,k)=>{
  const m=reply.result.modes[k];
  return m.participation[i]*q.saG*r.parameters.g/m.lambda;
 }));
 return contacts.map(t=>{
  const j=t.dof-1;
  if(model.d.translationAxes[j]!==2||!Number.isFinite(t.downM)||!['COMPRESSION','OPEN'].includes(t.state))
   throw Error('Temas verisi eksik.');
  const amp=scales.map(s=>spectrum63gCombine(s.map((a,k)=>a*reply.result.modes[k].fullVector[j]),r.correlation).cqc);
  const margin=(t.state==='COMPRESSION'?t.downM:-t.downM)-envelope109(...amp).max;
  return {dof:t.dof,margin,risk:margin<=1e-8};
 });
}

function combined110(model,reply,r,c,name){
 const load=name===undefined?undefined:load113(r.parameters.SDS,name);
 const seismic=results109(model,reply,r,c),gravity=model.variant116?gravity118(model,load):gravity110(model,load);
 if(model.variant116)checkContacts118(model,gravity.contacts,load?.name??'G+Q');
 const contacts=contact110(model,reply,r,c,gravity.contacts);
 const risk=contacts.filter(t=>t.risk).length;
 if(risk)throw Error(risk+' temel düğümünde temas değişebilir. Birleşim gösterilmedi.');
 const byId=new Map(gravity.frames.map(f=>[f.id,f]));
 if(byId.size!==gravity.frames.length||byId.size!==seismic.length)throw Error('Çubuk kapsamı farklı.');
 return seismic.map(f=>{
  const g=byId.get(f.id);
  if(!g||g.type!==f.type||JSON.stringify([g.axes,g.start80,g.end80])!==JSON.stringify([f.axes,f.a,f.b]))
   throw Error('Statik ve modal kesitler uyuşmuyor.');
  const ends=f.ends.map((v,j)=>{
   const base=g.localEndForces[j]*(j<6?-1:1);
   const z=combo63jInterval(base,v.x,v.y);
   if(![z.min,z.max].every(Number.isFinite))throw Error('Birleşim sınırı geçersiz.');
   return {...z,primary:v.primary};
  });
  return {...f,ends};
 });
}

function panel110(host,model,reply,r,c,current,name){
 const label=name?name+' durumu':'G + Q';
 const box=make('details',undefined,host);
 make('summary',label+' ve yatay deprem · Uç sınırları',box);
 const out=make('div',undefined,box);
 box.ontoggle=()=>{
  if(!box.open)return;
  if(!current()){out.textContent='Analizi yenileyin.';return}
  if(out.childNodes.length)return;
  try{
   const load=name?load113(r.parameters.SDS,name):null;
   const frames=combined110(model,reply,r,c,name);
   if(load)make('p','SDS '+r.parameters.SDS.toFixed(4)+' · '+(name==='A'?'(1 + 0,2 SDS) G + Q':'(0,9 − 0,2 SDS) G')+' = '+load.g.toFixed(4)+' G + '+load.q+' Q',out);
   make('p',label+' doğrudan çözüldü. Her bileşene ±X ±0,30Y ve ±0,30X ±Y genlik sınırları ayrı eklendi. Temas taramasında durum değişimi görülmedi.',out);
   make('small','Ön inceleme · Düşey spektrum çözümü, ek dışmerkezlik ve ölçek hariç. Sınırlar eşzamanlı değildir. Tasarımda kullanmayın.',out);
   make('p',c.pair.map((v,i)=>'XY'[i]+' · R '+v.R+' · D '+v.D).join(' / ')+' · I '+c.I,out);
   const links=new Map();
   panel111(out,frames,links,label);
   for(const f of frames){
    const row=make('details',undefined,out);
    links.set(f,row);
    make('summary',[f.label,f.type,f.name,f.id].join(' · '),row);
    row.ontoggle=()=>{
     if(!row.open||row.childNodes.length>1)return;
     f.ends.forEach((v,j)=>{
      const unit=j%6<3?' kN':' kN·m';
      if(j%6===0)make('strong',j?'Bitiş':'Başlangıç',row);
      const d=make('details',undefined,row);
      make('summary',recovery62mKeys[j%6]+' · '+v.min.toFixed(4)+' … '+v.max.toFixed(4)+unit,d);
      make('p',label+' '+v.gravity.toFixed(4)+' · X '+v.ex.toFixed(4)+' · Y '+v.ey.toFixed(4)+unit,d);
      make('small',v.primary==='Eşit'?'İki yön eşit':v.primary+' ağırlıklı',d);
     });
    };
   }
  }catch(e){out.textContent='Birleşim hesaplanamadı. '+e.message}
 };
}

function critical111(frames){
 if(!frames.length)throw Error('Çubuk bulunamadı.');
 return recovery62mKeys.flatMap((key,j)=>{
  const ends=frames.flatMap(f=>[j,j+6].map(i=>({f,i,v:f.ends[i]})));
  if(ends.some(({v})=>!Number.isFinite(v?.min)||!Number.isFinite(v.max)||v.min>v.max))
   throw Error('Geçersiz uç sınırı.');
  return ['min','max'].map(k=>{
   const pick=k==='min'?Math.min:Math.max;
   const value=ends.map(e=>e.v[k]).reduce((a,b)=>pick(a,b));
   return {key,k,value,unit:j<3?'kN':'kN·m',hits:ends.filter(e=>e.v[k]===value)};
  });
 });
}

function groups111(frames){
 const groups=[{title:'Tüm çubuklar',frames}];
 for(const type of ['Kolon','Kiriş']){
  const members=frames.filter(f=>f.type===type);
  if(members.length)groups.push({title:type,frames:members});
 }
 return groups.map(g=>({title:g.title,limits:critical111(g.frames)}));
}

function panel111(out,frames,links,label){
 const top=make('details',undefined,out);
 make('summary','Kritik uçlar · '+label+' ve yatay deprem',top);
 make('small','Sınırlar yuvarlamadan önce karşılaştırılır. Uç adını seçerek kesit ayrıntısını açın. Her bileşen ayrı değerlendirilir.',top);
 const floors=floors112(frames);
 chart112(top,floors);
 const scope=select112(top,"Kritik uç katı",["Tüm katlar",...floors.map(g=>g.label+" · sıra "+(g.floor+1))]);
 const list=make("div",undefined,top);
 scope.onchange=()=>{
  list.replaceChildren();
  list112(list,scope.selectedIndex?floors[scope.selectedIndex-1].frames:frames,links);
 };
 scope.onchange();
}

function list112(top,frames,links){
 for(const group of groups111(frames)){
  const section=make('details',undefined,top);
  make('summary',group.title,section);
  for(const {key,k,value,unit,hits} of group.limits){
   const row=make('details',undefined,section);
   make('summary',key+(k==='min'?' alt ':' üst ')+value.toFixed(4)+' '+unit+' · '+hits.length+' uç',row);
   row.ontoggle=()=>{
    if(!row.open||row.childNodes.length>1)return;
    for(const {f,i} of hits){
     const button=make('button',[f.label,f.type,f.name,f.id,i<6?'Başlangıç':'Bitiş'].join(' · '),row);
     button.type='button';
     button.onclick=()=>{
      const member=links.get(f);
      const reveal=()=>{
       const d=member.querySelectorAll('details')[i];
       if(!d)return;
       d.open=true;
       d.querySelector('summary').focus({preventScroll:true});
       d.scrollIntoView({block:'center'});
      };
      if(member.childNodes.length>1){member.open=true;reveal()}
      else{member.addEventListener('toggle',reveal,{once:true});member.open=true}
     };
    }
   };
  }
 }
}

function floors112(frames){
 const floors=new Map();
 for(const f of frames){
  if(!Number.isInteger(f.floor)||f.floor<0)throw Error('Kat kimliği eksik.');
  if(!floors.has(f.floor))floors.set(f.floor,{floor:f.floor,label:f.label,frames:[]});
  const group=floors.get(f.floor);
  if(group.label!==f.label)throw Error('Kat adları tutarsız.');
  group.frames.push(f);
 }
 return [...floors.values()].sort((a,b)=>a.floor-b.floor);
}

function ranges112(floors,j,type){
 if(!Number.isInteger(j)||j<0||j>=6)throw Error('Bileşen eksik.');
 return floors.map(({floor,label,frames})=>{
  const selected=type?frames.filter(f=>f.type===type):frames;
  if(!selected.length)return {floor,label,missing:true};
  const limits=critical111(selected);
  return {floor,label,low:limits[2*j].value,high:limits[2*j+1].value};
 });
}

function select112(host,label,options){
 const s=make('select',undefined,make('label',label+' ',host));
 s.setAttribute('aria-label',label);
 options.forEach(t=>s.add(new Option(t,t)));
 for(const event of ['input','change'])s.addEventListener(event,e=>e.stopPropagation());
 return s;
}

function chart112(host,floors){
 const box=make('details',undefined,host);
 make('summary','Katları karşılaştır',box);
 const type=select112(box,'Grafikteki eleman',['Tüm elemanlar','Kolonlar','Kirişler']);
 const component=select112(box,'Grafikteki bileşen',recovery62mKeys);
 const out=make('div',undefined,box);
 function draw(){
  out.replaceChildren();
  const j=component.selectedIndex,unit=j<3?' kN':' kN·m';
  const rows=ranges112(floors,j,[null,'Kolon','Kiriş'][type.selectedIndex]);
  const scale=rows.reduce((s,t)=>t.missing?s:Math.max(s,Math.abs(t.low),Math.abs(t.high)),0)||1;
  make('small','Orta çizgi sıfırdır. Her katın alt ve üst sınırları aynı ölçekte gösterilir.',out);
  for(const t of rows.reverse()){
   const title=t.label+' · sıra '+(t.floor+1);
   make('p',title+(t.missing?' · Bu türde eleman yok':' · '+t.low.toFixed(4)+' … '+t.high.toFixed(4)+unit),out);
   if(t.missing)continue;
   const bar=make('div',undefined,out);
   bar.style.cssText='position:relative;height:12px;background:#4564;border-radius:4px';
   bar.setAttribute('aria-hidden','true');
   make('div',undefined,bar).style.cssText='position:absolute;top:2px;height:8px;background:#31cfb2;min-width:1px;left:'+
    (50+50*t.low/scale)+'%;width:'+(50*(t.high-t.low)/scale)+'%';
   make('div',undefined,bar).style.cssText='position:absolute;left:50%;height:100%;width:1px;background:currentColor';
  }
 }
 box.ontoggle=()=>{if(box.open)draw()};
 component.onchange=type.onchange=draw;
}

function load113(sds,name){
 const load=combo63jCases(sds).find(t=>t.name===name);
 if(!load)throw Error('Yük durumu bilinmiyor.');
 return load;
}

function parse114(text){
 const seen=new Set(),mapped=new Set();
 return text.trim().split(/\r?\n/).map((line,i)=>{
  const cells=line.trim().split(/\s+/);
  const [id,ref,t,x,y]=cells.map(s=>Number(s.replace(',','.')));
  if(cells.length!==5||cells.some(s=>!/^\d+([.,]\d+)?$/.test(s))||
     ![id,ref].every(n=>Number.isSafeInteger(n)&&n>0)||seen.has(id)||mapped.has(ref)||
     !(t>0&&Number.isFinite(t))||x>1||y>1)throw Error((i+1)+'. satırda biçim, değer veya tekrarlı mod hatası.');
  seen.add(id);mapped.add(ref);
  return {id,ref,t,x,y};
 });
}

function compare114(model,reply,text){
 const r=reply.result;
 if(!reply.complete||!model.d.signature||r.signature!==model.d.signature)
  throw Error('Güncel ve tamamlanmış otomatik çözüm gerekli.');
 return parse114(text).map(v=>{
  const m=r.modes.find(m=>m.mode===v.id);
  if(!m||!(m.periodS>0)||![0,1].every(i=>Number.isFinite(m.effectiveRatio[i])&&m.effectiveRatio[i]>=0&&m.effectiveRatio[i]<=1))
   throw Error(v.id+'. MiniCad modu veya katılımı eksik.');
  const delta=100*(m.periodS-v.t)/v.t;
  if(!Number.isFinite(delta))throw Error('Periyot farkı hesaplanamadı.');
  return {...v,period:m.periodS,delta,dx:100*(m.effectiveRatio[0]-v.x),dy:100*(m.effectiveRatio[1]-v.y),
   realDesignAllowed:false,dynamicDesignAllowed:false};
 });
}

function panel114(host,model,reply,current){
 const box=make('details',undefined,host);
 make('summary','ideCAD raporuyla modal karşılaştırma',box);
 make('p','Tek rapor ve tek analiz durumu kullanın. MiniCad brüt kesit, radye dahil kütle ve G + ψQ temasını kullanır. Yakın modlar sıra değiştirebilir.',box);
 make('p','Her satıra boşlukla ayırarak MiniCad mod no, rapor mod no, rapor periyodu (s), Ux ve Uy yazın. Modal Kütle Katılım Oranları tablosundaki 0–1 arası tek mod oranlarını kullanın. Top Ux ve Top Uy toplamdır.',box);
 const ref=make('input',undefined,make('label','Rapor, sayfa ve analiz durumu ',box));
 const lines=make('textarea',undefined,box);
 lines.rows=5;lines.style.width='100%';lines.placeholder='MiniCad   Rapor   T(s)   Ux   Uy';
 lines.setAttribute('aria-label','Eşleştirilen modlar');
 const label=make('label',undefined,box),ok=make('input',undefined,label);
 ok.type='checkbox';
 label.append(' Geometri, rijitlik, kütle, mesnet, diyafram, eksen ve mod şekli eşleşmesini kontrol ettim.');
 const run=make('button','Mod farklarını hesapla',box),out=make('div',undefined,box);
 run.type='button';
 box.oninput=box.onchange=e=>{out.replaceChildren();if(e.target!==ok)ok.checked=false};
 run.onclick=()=>{
  out.replaceChildren();
  try{
   if(!current())throw Error('Model değişti. Analizi yenileyin.');
   if(!ref.value.trim()||!ok.checked)throw Error('Rapor kaynağını ve model eşleşmesini doğrulayın.');
   const data=compare114(model,reply,lines.value);
   make('strong',ref.value.trim(),out);
   make('p','MiniCad eksi rapor · Periyot farkı rapora göre yüzde, kütle payı farkları yüzde puandır. Eşleşme kullanıcı beyanıdır. Uygunluk kararı verilmez.',out);
   for(const t of data){
    make('strong','MiniCad '+t.id+' ↔ Rapor '+t.ref,out);
    make('p','T '+t.period.toFixed(5)+' / '+t.t+' s · Fark %'+t.delta.toFixed(3),out);
    make('p','Ux farkı '+t.dx.toFixed(3)+' · Uy farkı '+t.dy.toFixed(3)+' yüzde puan',out);
   }
  }catch(e){out.textContent=e.message}
 };
}

function scope115(model){
 const levels=plans95(model.mesh89.d61),x=mass95(model,0),y=mass95(model,1);
 const rows=x.panels.map((p,i)=>{
  const q=y.panels[i],z=levels[i].z;
  if(p.floor!==i||q?.floor!==i||!Number.isFinite(z)||!(p.mass>0)||
    !(Math.abs(p.mass-q.mass)<=1e-7*p.mass))throw Error('Kat veya yön kütleleri uyuşmuyor.');
  return {id:i+1,label:p.label,z,mass:p.mass};
 });
 return {rows,raft:x.excluded,base:x.base,total:x.total};
}

function compare115(scope,skip,datum,text){
 function number(s){
  const n=Number(s.replace(',','.'));
  if(!/^-?\d+([.,]\d+)?$/.test(s)||!Number.isFinite(n))throw Error('Sayısal girişleri kontrol edin.');
  return n;
 }
 const origin=number(datum.trim()),ref=new Map();
 if(!Number.isInteger(skip)||skip<0||skip>=scope.rows.length||
    skip&&Math.abs(origin-scope.rows[skip-1].z)>0.0050001)
  throw Error('Başlangıç kotu son hariç katın üst kotuyla eşleşmeli.');
 for(const line of text.trim().split(/\r?\n/)){
  const cells=line.trim().split(/\s+/).map(number);
  const [id,h,w]=cells;
  if(cells.length!==3||!Number.isInteger(id)||id<=skip||id>scope.rows.length||
     ref.has(id)||h<=0||w<=0)throw Error('Kat sırası, yükseklik veya ağırlık geçersiz.');
  ref.set(id,{h,w});
 }
 const rows=scope.rows.slice(skip).map(t=>{
  const a=ref.get(t.id);
  if(!a||Math.abs(t.z-origin-a.h)>0.0050001)throw Error(t.label+' için rapor satırı eksik veya kot farkı 5 mm üzerinde.');
  return {...t,...a,diff:t.mass-a.w};
 });
 const mass=rows.reduce((s,t)=>s+t.mass,0),report=rows.reduce((s,t)=>s+t.w,0);
 const delta=100*(mass-report)/report;
 if(!Number.isFinite(delta)||!Number.isFinite(report))throw Error('Toplam geçersiz.');
 return {rows,mass,report,delta,excluded:scope.rows.slice(0,skip).reduce((s,t)=>s+t.mass,0),realDesignAllowed:false};
}

function panel115(host,model,reply,current){
 const box=make('details',undefined,host);
 make('summary','ideCAD · Kat kütlesi ön kontrolü',box);
 const body=make('div',undefined,box);
 box.ontoggle=()=>{
  if(!box.open||body.childNodes.length)return;
  try{
   const scope=scope115(model),fmt=x=>x.toFixed(4);
   make('p','MiniCad G + ψQ · Toplam '+fmt(scope.total)+' t · Radye '+fmt(scope.raft)+' t · Taban payı '+fmt(scope.base)+' t',body);
   make('small','Radye ve taban payı karşılaştırma dışında. Kolon ve perde kütleleri kot oranında dağıtılır. Seçim modal çözümü değiştirmez.',body);
   for(const t of scope.rows)make('p',t.id+' · '+t.label+' · üst kot '+fmt(t.z)+' m · '+fmt(t.mass)+' t',body);
   const skip=select112(body,'Alttan hariç kat sayısı',scope.rows.map((_,i)=>String(i)));
   const datum=make('input',undefined,make('label','Rapor sıfırının model kotu (m) ',body));
   make('p','Kat Genel Bilgileri tablosundan her dahil kat için MiniCad sıra no, Hi (m), wi (tf) girin. Boşlukla ayırın. Standart yerçekiminde 1 tf ağırlık 1 t kütleye karşılık gelir.',body);
   const lines=make('textarea',undefined,body);
   lines.rows=4;lines.style.width='100%';lines.setAttribute('aria-label','Kat ağırlığı satırları');
   const run=make('button','Kat kütlelerini karşılaştır',body),out=make('div',undefined,body);
   run.type='button';
   body.oninput=body.onchange=()=>out.replaceChildren();
   skip.onchange=()=>{out.replaceChildren();datum.value='';lines.value=''};
   run.onclick=()=>{
    out.replaceChildren();
    try{
     if(!current()||!reply.complete||model.d.signature!==reply.result.signature)throw Error('Analizi yenileyin.');
     const v=compare115(scope,skip.selectedIndex,datum.value,lines.value);
     make('strong','MiniCad '+fmt(v.mass)+' t · Rapor '+fmt(v.report)+' t · Fark %'+v.delta.toFixed(3),out);
     make('p','Hariç katlar '+fmt(v.excluded)+' t · MiniCad eksi rapor',out);
     for(const t of v.rows)make('p',t.id+' · '+t.label+' · '+fmt(t.diff)+' t',out);
     make('small','Yük, kat ve diyafram kabullerini ayrıca doğrulayın. Kütle benzerliği model eşdeğerliği sağlamaz.',out);
    }catch(e){out.textContent=e.message}
   };
  }catch(e){body.textContent=e.message}
 };
}

// Effective gravity recovery uses the same matrices as the modal preload.
function gravity118(model,load={name:'G+Q',g:1,q:1}){
 if(!model.variant116||model.d.realDesignAllowed!==false)throw Error('Etkin kesit çözümü gerekli.');
 const x=model.mesh89,v=x.b61,k=model.system90;
 if(project59eSignature(x.d61,x.m61)!==v.signature)throw Error('Model değişti.');
 const solved=validate62lCases(v,{...x.j62,trial:k},x.i62,[load]);
 const s=solved.results[0];
 if(s.status!=='EXPERIMENT_SOLVED')throw Error(load.name+' çözülemedi. '+s.reason);
 const {contacts,displacements:u}=s.result;
 const mat=new Map(v.stiffness.material.byElement.map(m=>[m.element,m]));
 const nodes=new Map(k.stations.map(n=>[n.id,n]));
 const elements=new Map(x.d61.elements.map(e=>[e.key,e]));
 for(const key of ['force','moment']){
  const scale=Math.max(1,...[s.load,s.springs,s.constraints].flatMap(t=>t[key].map(Math.abs)));
  if(!s.balance[key].every(x=>Number.isFinite(x)&&Math.abs(x)<=1e-6*scale))throw Error('Düşey çözüm dengesi sağlanamadı.');
 }
 const frames=frames117(model).map(f=>{
  const e=elements.get(f.element),a=nodes.get(f.from),b=nodes.get(f.to);
  if(!e||f.dofs.join()!==[...a.dofs,...b.dofs].join())throw Error('Çubuk uçları uyuşmuyor.');
  const q=[0,0,-load.g*mat.get(f.element).gammaKNm3*f.section.areaM2];
  for(const line of v.loads.records){
   if(line.kind!=='line'||line.element!==f.element)continue;
   if(!['G','Q'].includes(line.case))throw Error('Çizgi yükü durumu tanımsız.');
   const factor=line.case==='G'?load.g:load.q;
   for(let j=0;j<3;j++)q[j]+=factor*line.q[j];
  }
  const ul=f.dofs.map(d=>u[d-1]);
  const r=recovery62mFrame(f,a.xyzM,b.xyzM,ul,q);
  const elastic=ends108(f,ul);
  if(!r.localEndForces.every(Number.isFinite)||!elastic.every(Number.isFinite))throw Error('Uç kuvveti sonlu değil.');
  const joint120=e.type==='Kiriş'?{
   reaction:b.dofs.map(d=>s.result.constraintReaction[d-1]),
   point:v.loads.records.filter(t=>t.kind==='point'&&t.nodeType==='frame'&&t.node===b.id)
    .reduce((sum,t)=>sum-(t.case==='G'?load.g:load.q)*t.q[2],0)
  }:null;
  return {...r,joint120,id:f.id,from:f.from,to:f.to,element:f.element,name:e.name,label:e.floorName,type:e.type,start80:a.xyzM,end80:b.xyzM};
 });
 return {frames,contacts,reaction197:s.result.constraintReaction,actions140:[s.load,s.springs,s.constraints],vertical137:{load:s.load.force[2],springs:s.springs.force[2],constraints:s.constraints.force[2]},signature:model.d.signature,realDesignAllowed:false,supports121:()=>supports121(model,frames,s.result.constraintReaction,load)};
}

function panel118(host,model,current){
 const box=make('details',undefined,host);
 make('summary','Etkin kesit · Düşey yük uç kuvvetleri',box);
 make('p','G sabit yükleri ve öz ağırlığı, Q hareketli yükleri içerir. Her seçim ayrı çözülür. Yerel işaretler başlangıçta düğüm kuvvetinin tersi, bitişte aynıdır. Tasarımda kullanmayın.',box);
 const choice=make('select',undefined,box);
 choice.setAttribute('aria-label','Etkin düşey yük durumu');
 const loads=[{name:'G',g:1,q:0},{name:'G+Q',g:1,q:1}];
 for(const l of loads)choice.add(new Option(l.name,l.name));
 const run=make('button','Düşey kuvvetleri hesapla',box),out=make('div',undefined,box);
 choice.onchange=()=>out.replaceChildren();
 run.onclick=()=>{
  out.replaceChildren();
  try{
   if(!current())throw Error('Model değişti. Analizi yenileyin.');
   const load=loads[choice.selectedIndex],res=gravity118(model,load);
   make('strong',load.name+' · '+res.frames.length+' çubuk · Başlangıç → Bitiş',out);
   const soil=foundation133(model,load.name,res,current);
   review131(out,()=>soilReport133(soil.contacts(),soil.totals(),soil.balances()),'soil',area=>{
    const balances=soil.balances();
    table172(area,balances);
    panel175(area,balances,current);
    panel175(area,balances,current,balances[0].mass177);
    const levels=balances[0].levels178;
    if(levels){
     const view=make("details",undefined,area);
     const snapshot180=JSON.stringify(M);
     make("summary","Düğüm kotlarına göre kütle",view);
     make("p",levels.info,view);
     for(const row of levels.rows){
      const group=make("details",undefined,view);
      const line=make("summary",row.text,group);
      line.style.cssText="min-height:44px;overflow-wrap:anywhere";
      for(const part of row.parts){
       const item=make("button",part.text,group);
       item.style.cssText="width:100%;text-align:left;white-space:normal;min-height:44px;margin:4px 0";
       item.dataset.z180=String(row.z);
       item.dataset.part179=String(part.id);
       bind165(item,part,part,current,snapshot180,row);
       item.style.overflowWrap="anywhere";
      }
      line.dataset.level178=String(row.z);
     }
    }
    table173(area,balances,M.floors);
    table173(area,balances.map(b=>b.raft174),M.floors,true);
    table162(area,balances);
    table171(area,balances,M.floors);
    table163(area,balances[0].types,M.floors,current);
    const totals=soil.totals();
    const summary=make('div',summary137(totals,soil.contacts()).join('\n'),area);
    summary.dataset.balance='137';
    summary.style.cssText='padding:12px;background:#102434;white-space:pre-line;line-height:1.55;font-size:14px;color:'+(totals.every(t=>t.ok&&t.moment140?.ok)?'#cbf8ef':'#ffad88');
    soilMap134(area,soil.contacts(),model.mesh89.d61.foundations,current,totals);
   });
   panel161(out,model,res,load.name,current);
   panel156(out,res.frames,model,current,soil);
   panel121(out,res,load.name,current,soil.pair);
   panel120(out,res.frames,load.name,current);
   try{checkContacts118(model,res.contacts,load.name)}
   catch(err){make('p',err.message+' Yalnız düşey sonuç gösteriliyor.',out)}
   for(const f of res.frames){
    const row=make('details',undefined,out);
    make('summary',[f.label,f.type,f.name,f.id].join(' · '),row);
    row.ontoggle=()=>{
     if(!row.open||row.childNodes.length>1)return;
     const xyz=v=>v.map(x=>x.toFixed(3)).join(', ');
     make('small','Uçlar (m) · ('+xyz(f.start80)+') → ('+xyz(f.end80)+')',row);
     make('p',f.axes.map((v,i)=>'xyz'[i]+' ('+xyz(v)+')').join(' · '),row);
     recovery62mKeys.forEach((key,j)=>make('p',key+' · '+(-f.localEndForces[j]).toFixed(4)+' → '+f.localEndForces[j+6].toFixed(4)+(j<3?' kN':' kN·m'),row));
     row.dataset.frame144=f.type;
     if(['Kiriş','Kolon'].includes(f.type)){
      const locate=make('button','Uçları kalıp planında göster',row);
      locate.onclick=()=>{
       try{if(locate.isConnected)focus145(f,model,locate,current,load.name,soil)}
       catch(e){msg(e.message)}
      };
     }
     review131(row,()=>report144(f,soil.ends(f)),'ends');
     if(f.type==='Kiriş')panel119(row,f,load.name,current,model,res.frames,soil);
    };
   }
  }catch(err){out.textContent=err.message}
 };
}

// Uniform line load per analysis segment. The solver includes interior
// zero-shear stations in extrema. Recover all six actions at that same x.
function critical119(f){
 const L=f.lengthM,F=f.localEndForces;
 if(!Number.isFinite(L)||L<=0||F?.length!==12||!F.every(Number.isFinite)||
    f.localUniform?.length!==3||!f.localUniform.every(Number.isFinite)||
    cut80(f,L).some((v,i)=>Math.abs(v-F[i+6])>1e-7*Math.max(1,...F.map(Math.abs))))
  throw Error('Kritik kesit için dengeli uç kuvvetleri gerekli.');
 const result={};
 for(const key of ['My','Mz','Vy','Vz']){
  const k=metrics80.indexOf(key);
  result[key]={};
  for(const side of ['min','max']){
   const p=f.extrema?.[key]?.[side];
   if(!Number.isFinite(p?.x)||!Number.isFinite(p.value))throw Error('Kesit konumu eksik.');
   const values=cut80(f,p.x);
   if(Math.abs(values[k]-p.value)>1e-8*Math.max(1,Math.abs(p.value)))
    throw Error('Kritik kesit değeri uyuşmuyor.');
   result[key][side]={x:p.x,values};
  }
 }
 return result;
}

function section119(f,x){
 const values=cut80(f,x),R=f.axes;
 if(!Number.isFinite(x)||R?.length!==3||R.some(a=>a.length!==3||!a.every(Number.isFinite))||
    ![f.start80,f.end80].every(a=>a?.length===3&&a.every(Number.isFinite)))
  throw Error('Kesit ekseni veya konumu geçersiz.');
 const xyz=f.start80.map((v,i)=>v+x*R[0][i]);
 const end=f.start80.map((v,i)=>v+f.lengthM*R[0][i]);
 if(end.some((v,i)=>Math.abs(v-f.end80[i])>1e-7)||
    R.some((a,i)=>R.some((b,j)=>Math.abs(c62nDot(a,b)-Number(i===j))>1e-8))||
    c62nDot(c62nCross(R[0],R[1]),R[2])<1-1e-8)
  throw Error('Kesit eksenleri uçlarla uyuşmuyor.');
 const global=[0,3].flatMap(j=>[0,1,2].map(i=>R.reduce((s,a,k)=>s+a[i]*values[j+k],0)));
 return {xyz,values,global,realDesignAllowed:false};
}

function panel119(row,f,load,current,model,frames,soil){
 const box=make('details',undefined,row);
 make('summary','Kritik kesitler ve diyagram · '+load,box);
 box.ontoggle=()=>{
  if(!box.open||box.childNodes.length>1)return;
  try{
   if(!current())throw Error('Analizi yenileyin.');
   const critical=critical119(f);
   make('p','x bu parçanın başlangıcından ölçülür. En küçük veya en büyük değere dokunun. Tablodaki kesit sütunu aynı noktadaki işaretli kuvvetleri gösterir.',box);
   make('small','N, Vy, Vz (kN) · T, My, Mz (kN·m). Eşit uç değerlerinde bir konum gösterilir.',box);
   const select=select112(box,'Kesit diyagramı',Object.keys(critical));
   if(model&&frames)panel147(box,select,frames.filter(t=>t.element===f.element),model,current,load,soil);
   const chart=make('div',undefined,box),info=make('div',undefined,box);
   chart.style.overflowX='auto';
   for(const evt of ['input','change'])chart.addEventListener(evt,e=>e.stopPropagation());
   const fmt=v=>v.toFixed(4),vec=a=>a.map(fmt).join(' / ');
   function draw(){
    chart.replaceChildren();info.replaceChildren();
    if(!current()){info.textContent='Analizi yenileyin.';return}
    const k=metrics80.indexOf(select.value);
    chart80(chart,f,k,fmt,x=>{
     info.replaceChildren();
     if(!current()){chart.replaceChildren();info.textContent='Analizi yenileyin.';return}
     const s=section119(f,x);
     make('p','X / Y / Z (m) · '+vec(s.xyz),info);
     make('small','Global bileşenler · Aynı kesit merkezi ve aynı kesit yüzü',info);
     make('p','Fx / Fy / Fz (kN) · '+vec(s.global.slice(0,3)),info);
     make('p','Mx / My / Mz (kN·m) · '+vec(s.global.slice(3)),info);
    });
   }
   select.onchange=draw;
   draw();
  }catch(err){box.replaceChildren(box.firstChild);make('p',err.message,box)}
 };
}

// Only connect stations from a single analytical beam in the same result.
function chain120(frames){
 const first=frames[0],next=new Map(),ends=new Set();
 if(!first?.element||new Set(frames.map(f=>f.id)).size!==frames.length)
  throw Error('Kiriş parçaları eksik veya tekrarlı.');
 for(const f of frames){
  if(f.type!=='Kiriş'||f.element!==first.element||f.from==null||f.to==null||
     next.has(f.from)||ends.has(f.to))throw Error('Kiriş bağlantısı belirsiz.');
  next.set(f.from,f);ends.add(f.to);
 }
 const roots=frames.filter(f=>!ends.has(f.from));
 if(roots.length!==1)throw Error('Tek bir kiriş başlangıcı gerekli.');
 const parts=[],joints=[];
 let length=0,prev;
 for(let f=roots[0];f;f=next.get(f.to)){
  const critical=critical119(f),start=section119(f,0),end=section119(f,f.lengthM);
  if(prev){
   if(prev.xyz.some((v,j)=>Math.abs(v-start.xyz[j])>1e-7)||
      f.axes.some((a,i)=>a.some((v,j)=>Math.abs(v-first.axes[i][j])>1e-8)))
    throw Error('Kiriş parça konumu veya eksenleri uyumsuz.');
   joints.push({x:length,left:prev,right:start});
  }
  parts.push({f,offset:length,critical});
  length+=f.lengthM;
  prev=end;
 }
 if(parts.length!==frames.length)throw Error('Bağlantısız kiriş parçası.');
 return {length,parts,joints,realDesignAllowed:false};
}

function joint120(chain,i){
 const {left,right,x}=chain.joints[i],{reaction,point}=chain.parts[i].f.joint120;
 const jump=right.global.map((v,j)=>v-left.global[j]);
 const residual=jump.map((v,j)=>v+reaction[j]-(j===2?point:0));
 const ok=residual.every((r,j)=>Math.abs(r)<=1e-6*Math.max(1,Math.abs(jump[j]),Math.abs(reaction[j])));
 return {x,left,right,point,reaction,jump,residual,ok};
}

function range120(chain,key){
 const rows=chain.parts.flatMap(({f,offset,critical})=>['min','max'].map(side=>{
  const {x,values}=critical[key][side];
  return {f,x,distance:offset+x,value:values[metrics80.indexOf(key)]};
 }));
 rows.sort((a,b)=>a.value-b.value);
 return [rows[0],rows.at(-1)];
}

function panel120(host,frames,load,current){
 const groups=new Map();
 for(const f of frames)if(f.type==='Kiriş'){
  if(!groups.has(f.element))groups.set(f.element,[]);
  groups.get(f.element).push(f);
 }
 for(const parts of groups.values()){
  if(parts.length<2)continue;
  const box=make('details',undefined,host);
  make('summary','Bütün kiriş · '+parts[0].label+' · '+parts[0].name+' · '+load,box);
  box.ontoggle=()=>{
   if(!box.open||box.childNodes.length>1)return;
   try{
    if(!current())throw Error('Analizi yenileyin.');
    const c=chain120(parts),fmt=x=>x.toFixed(4);
    make('p',parts.length+' parça · '+fmt(c.length)+' m · Mesafe ilk parçanın başlangıcından ölçülür.',box);
    const select=select112(box,'Bütün kiriş diyagramı',['My','Mz','Vy','Vz']);
    const graph=make('div',undefined,box);
    const joints=c.joints.map((_,i)=>joint120(c,i));
    for(const j of joints){
     const row=make('details',undefined,box);
     make('summary','Ara düğüm · '+fmt(j.x)+' m · P '+fmt(j.point)+' kN',row);
     make('p','Global eksenler · P aşağı doğru pozitif. Fark = sağ − sol. Fark ile bağlantı tepkisinin toplamı düşeyde P ile karşılaştırılır.',row);
     make('strong',j.ok?'Düğüm dengesi sağlandı.':'Ek düğüm etkisi veya denge farkı var. Sonucu kullanmayın.',row);
     ['Fx','Fy','Fz','Mx','My','Mz'].forEach((key,i)=>{
      make('p',key+' ('+(i<3?'kN':'kN·m')+') · '+fmt(j.left.global[i])+' → '+fmt(j.right.global[i]),row);
      make('small','Fark '+fmt(j.jump[i])+' · Tepki '+fmt(j.reaction[i])+' · Kalan '+fmt(j.residual[i]),row);
     });
    }
    function draw(){
     graph.replaceChildren();
     if(!current()){graph.textContent='Analizi yenileyin.';return}
     if(joints.some(j=>!j.ok)){graph.textContent='Düğüm dengesi doğrulanamadı. Ara düğümü inceleyin.';return}
     const key=select.value,k=metrics80.indexOf(key),unit=k<3?'kN':'kN·m';
     const bounds=range120(c,key),lo=Math.min(0,bounds[0].value),hi=Math.max(0,bounds[1].value);
     const X=x=>12+276*x/c.length,Y=v=>12+96*(hi-v)/(hi-lo||1);
     const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
     svg.setAttribute('viewBox','0 0 300 120');
     svg.setAttribute('aria-label','Bütün kiriş '+key);
     svg.style.cssText='width:100%;background:#0b1b29;border-radius:8px;touch-action:pan-y';
     graph.append(svg);
     function line(d,color){
      const p=document.createElementNS(svg.namespaceURI,'path');
      for(const [a,v] of Object.entries({d,stroke:color,'stroke-width':2,fill:'none'}))p.setAttribute(a,v);
      svg.append(p);return p;
     }
     line('M12 '+Y(0)+'H288','#718799');
     for(const j of joints)line('M'+X(j.x)+' 6V114','#395375');
     for(const {offset,f} of c.parts){
      const L=f.lengthM,a=cut80(f,0)[k],b=cut80(f,L)[k],m=cut80(f,L/2)[k];
      line('M'+X(offset)+' '+Y(a)+' Q'+X(offset+L/2)+' '+Y(2*m-(a+b)/2)+' '+X(offset+L)+' '+Y(b),'#53efd2');
     }
     for(const j of joints)line('M'+X(j.x)+' '+Y(j.left.values[k])+'V'+Y(j.right.values[k]),'#ff9975');
     const mark=line('M12 6V114','#ffd17a'),read=make('p',undefined,graph);
     function show(f,x,d){
      if(!current()){graph.textContent='Analizi yenileyin.';return}
      mark.setAttribute('d','M'+X(d)+' 6V114');
      read.textContent=f.id+' · x = '+fmt(d)+' m · '+key+' = '+fmt(cut80(f,x)[k])+' '+unit;
     }
     svg.onclick=e=>{
      const px=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x;
      const d=c.length*Math.max(0,Math.min(1,(px-12)/276));
      const {offset,f}=c.parts.find(p=>d<=p.offset+p.f.lengthM)||c.parts.at(-1);
      show(f,Math.min(f.lengthM,d-offset),d);
     };
     bounds.forEach(({f,x,distance,value},i)=>{
      make('button',(i?'En büyük ':'En küçük ')+fmt(value)+' '+unit+' · '+fmt(distance)+' m',graph).onclick=()=>show(f,x,distance);
     });
     for(const j of joints)make('p',fmt(j.x)+' m · Sol '+fmt(j.left.values[k])+' → Sağ '+fmt(j.right.values[k])+' '+unit,graph);
     const peak=Math.abs(bounds[0].value)>Math.abs(bounds[1].value)?bounds[0]:bounds[1];
     show(peak.f,peak.x,peak.distance);
    }
    select.onchange=draw;draw();
   }catch(e){make('p',e.message,box)}
  };
 }
}

function sum121(actions){
 const total=[0,0,0,0,0,0];
 for(const a of actions){
  if(!Array.isArray(a)||a.length!==6||!a.every(Number.isFinite))throw Error('Altı sonlu düğüm bileşeni gerekli.');
  for(let j=0;j<6;j++)total[j]+=a[j];
 }
 if(!total.every(Number.isFinite))throw Error('Düğüm toplamı geçersiz.');
 return total;
}

// Frame-side actions at the beam centreline, never inferred from plan proximity.
function supports121(model,frames,reaction,load){
 const k=model.system90,byDof=new Map(),nodes=new Map(),groups=new Map();
 const columns=new Map(frames.filter(f=>f.type==='Kolon').map(f=>[f.element,f]));
 for(const n of k.stations){
  nodes.set(n.id,n);
  n.dofs.forEach((d,i)=>byDof.set(d,{n,i}));
 }
 for(const f of frames.filter(f=>f.type==='Kiriş')){
  for(const end of [false,true]){
   const n=nodes.get(end?f.to:f.from),sec=section119(f,end?f.lengthM:0);
   if(!n?.geometricNode)throw Error('Geometrik düğüm eksik.');
   let row=groups.get(n.geometricNode);
   if(!row){
    row={id:n.geometricNode,xyz:n.xyzM,ends:[],stations:new Set(),links:new Map(),other:[],loads:[]};
    groups.set(row.id,row);
   }
   if(row.xyz.some((v,i)=>Math.abs(v-sec.xyz[i])>1e-7))throw Error('Düğüm koordinatları uyuşmuyor.');
   row.stations.add(n.id);
   row.ends.push({id:f.id,element:f.element,label:f.label,name:f.name,end,dir:f.axes[0].map(v=>end?-v:v),
    action:sec.global.map(v=>end?-v:v)});
  }
 }
 const {lambda}=transfer62vRecover(transfer62vFactor(k.dofCount,k.constraints),reaction);
 k.constraints.forEach((c,j)=>{
  const terms=c.terms.map(t=>{
   const loc=byDof.get(t.dof);
   if(!loc)return null;
   const action=[0,0,0,0,0,0];
   action[loc.i]=t.coef*lambda[j];
   return {n:loc.n,action};
  });
  const beamTerms=terms.filter(t=>t&&groups.get(t.n.geometricNode)?.stations.has(t.n.id));
  if(!beamTerms.length)return;
  const columnTerms=terms.filter(t=>t&&columns.has(t.n.element));
  const ids=new Set(columnTerms.map(t=>t.n.element));
  if(!ids.size||columnTerms.length+beamTerms.length!==terms.length){
   for(const t of beamTerms)groups.get(t.n.geometricNode).other.push(t.action);
   return;
  }
  const row=groups.get(beamTerms[0].n.geometricNode);
  if(ids.size!==1||beamTerms.some(t=>t.n.geometricNode!==row.id))
   throw Error('Kolon bağlantısı tek bir düğüme ayrıştırılamadı.');
  const id=columnTerms[0].n.element;
  if(!row.links.has(id))row.links.set(id,{beam:[],stations:new Map()});
  const link=row.links.get(id);
  link.beam.push(...beamTerms.map(t=>t.action));
  for(const {n,action} of columnTerms){
   const prior=link.stations.get(n.id);
   link.stations.set(n.id,{id:n.id,xyz:n.xyzM,action:prior?sum121([prior.action,action]):action});
  }
 });
 for(const p of model.mesh89.b61.loads.records){
  if(p.kind!=='point'||p.nodeType!=='frame')continue;
  const row=groups.get(nodes.get(p.node)?.geometricNode);
  if(row?.stations.has(p.node))row.loads.push([...p.q.map(v=>v*(p.case==='G'?load.g:load.q)),0,0,0]);
 }
 const result=[];
 for(const row of groups.values()){
  if(!row.links.size)continue;
  const supports=[...row.links].map(([id,link])=>{
   const action=sum121(link.beam);
   const transfer=transfer122(row.xyz,action,[...link.stations.values()]);
   return {id,name:columns.get(id).name,action,transfer};
  });
  const other=sum121(row.other),point=sum121(row.loads);
  const actions=[...row.ends,...supports].map(e=>e.action).concat([other,point]);
  const balance=sum121(actions);
  const ok=supports.every(s=>s.transfer.ok)&&balance.every((v,i)=>Math.abs(v)<=1e-6*Math.max(1,...actions.map(a=>Math.abs(a[i]))));
  const middle=row.ends.some(a=>row.ends.some(b=>a.id!==b.id&&c62nDot(a.dir,b.dir)<-1+1e-8));
  result.push({id:row.id,xyz:row.xyz,ends:row.ends,supports,other,point,balance,ok,middle,realDesignAllowed:false});
 }
 return result;
}

function panel121(host,res,load,current,pair){
 const box=make('details',undefined,host);
 make('summary','Kiriş mesnetleri ve düğüm dengesi · '+load,box);
 box.ontoggle=()=>{
  if(!box.open||box.childNodes.length>1)return;
  try{
   if(!current())throw Error('Analizi yenileyin.');
   const rows=res.supports121().sort((a,b)=>Number(b.middle)-Number(a.middle));
   if(!rows.length)throw Error('Doğrudan kolon bağlantısı bulunan kiriş düğümü yok.');
   const count=rows.filter(r=>r.middle).length;
   panel123(box,res.frames,rows,load,current);
   panel124(box,res.frames,rows,load,current,pair);
   make('strong',count+' ara mesnet · '+rows.length+' bağlantı',box);
   make('p','Aynı düğümde karşılıklı iki kiriş kolu varsa ara mesnet olarak gösterilir. Global +Z yukarıdır. Etkiler kiriş eksenindeki düğüme aittir. Kolon bağlantı etkisi temel tepkisi değildir.',box);
   make('small','Birleşim dayanımı ve donatı kontrolü kapsam dışıdır.',box);
   for(const r of rows){
    const row=make('details',undefined,box);
    const names=r.supports.map(s=>s.name).join(' / ');
    const fz=sum121(r.supports.map(s=>s.action))[2];
    make('summary',(r.middle?'Ara mesnet':'Bağlantı')+' · '+r.ends[0].label+' · '+names+' · '+(r.ok?'Fz '+fz.toFixed(3)+' kN':'Denge sağlanamadı'),row);
    make('p',r.id+' · X / Y / Z (m) · '+r.xyz.map(v=>v.toFixed(3)).join(' / '),row);
    make('strong',r.ok?'Altı bileşende denge sağlandı.':'Denge sağlanamadı. Sonuçları kullanmayın.',row);
    const values=(title,v)=>{
     make('p',title,row);
     const fmt=x=>Math.abs(x)<1e-4&&x!==0?x.toExponential(2):x.toFixed(4);
     make('small','Fx / Fy / Fz (kN) · '+v.slice(0,3).map(fmt).join(' / '),row);
     make('div','Mx / My / Mz (kN·m) · '+v.slice(3).map(fmt).join(' / '),row);
    };
    for(const e of r.ends)values(e.name+' · '+e.id+(e.end?' · Bitiş':' · Başlangıç'),e.action);
    for(const s of r.supports){
     values('Kolon bağlantısı · '+s.name,s.action);
     panel122(row,s);
    }
    values('Diğer bağlantılar ve döşeme',r.other);
    values('Düğüm yükü',r.point);
    values('Denge kalanı',r.balance);
   }
  }catch(e){make('p','Mesnetler incelenemedi. '+e.message,box)}
 };
}

// Bring column-side constraint actions to the beam station, in global axes.
function transfer122(origin,beam,stations){
 const xyz=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
 if(!xyz(origin)||!stations?.length)throw Error('Aktarım noktası eksik.');
 const rows=stations.map(({id,xyz:p,action})=>{
  if(!xyz(p))throw Error('Kolon istasyonu geçersiz.');
  const a=sum121([action]),arm=p.map((v,i)=>v-origin[i]);
  const added=c62nCross(arm,a.slice(0,3));
  const moved=sum121([a,[0,0,0,...added]]);
  return {id,xyz:p,action:a,arm,added,moved};
 });
 const total=sum121(rows.map(t=>t.moved));
 const added=sum121(rows.map(t=>[0,0,0,...t.added])).slice(3);
 const balance=sum121([beam,total]);
 const ok=balance.every((v,i)=>Math.abs(v)<=1e-6*Math.max(1,Math.abs(beam[i]),Math.abs(total[i])));
 return {rows,total,added,balance,ok,realDesignAllowed:false};
}

function panel122(host,s){
 const t=s.transfer,box=make('details',undefined,host);
 make('summary','Moment aktarımı · '+s.name+' · '+(t.ok?'Dengede':'Denge hatası'),box);
 box.ontoggle=()=>{
  if(!box.open||box.childNodes.length>1)return;
  const fmt=a=>a.map(x=>x.toFixed(4)).join(' / ');
  const vector=(label,a)=>{
   make('strong',label,box);
   make('p','Fx / Fy / Fz (kN) · '+fmt(a.slice(0,3)),box);
   make('p','Mx / My / Mz (kN·m) · '+fmt(a.slice(3)),box);
  };
  make('p','Global X / Y / Z sırası. Kol, kiriş düğümünden kolon istasyonuna uzanır. Ek moment = kol × kuvvet.',box);
  make('small','Yalnız bu bağlantının etkileri gösterilir. Kolonun toplam kesit kuvvetleri ve birleşim dayanımı kapsam dışıdır.',box);
  for(const a of t.rows){
   vector('Kolon istasyonu · '+a.id,a.action);
   make('p','Kol (m) · '+fmt(a.arm),box);
   make('p','Ek moment (kN·m) · '+fmt(a.added),box);
  }
  make('strong','Toplam ek moment (kN·m) · '+fmt(t.added),box);
  vector('Kiriş düğümüne taşınan kolon etkisi',t.total);
  vector('Kiriş tarafındaki karşı etki',s.action);
  make('p','Kuvvet kalanı (kN) · '+t.balance.slice(0,3).map(x=>x.toExponential(2)).join(' / '),box);
  make('p','Moment kalanı (kN·m) · '+t.balance.slice(3).map(x=>x.toExponential(2)).join(' / '),box);
  if(!t.ok)make('strong','Aktarım dengesi sağlanamadı. Sonucu kullanmayın.',box);
 };
}

// Transport each connection separately so equal and opposite errors cannot cancel.
function common123(origin,links,singleAllowed=false){
 if(!Array.isArray(links)||links.length<(singleAllowed?1:2))throw Error("Bağlantı sayısı yetersiz.");
 const zero=[0,0,0,0,0,0];
 const moved=stations=>transfer122(origin,zero,stations).total;
 const rows=links.map(({xyz,action,stations})=>{
  const local=transfer122(xyz,action,stations);
  const beam=moved([{xyz,action}]),column=moved(stations),via=moved([{xyz,action:local.total}]);
  return {beam,column,via,ok:local.ok&&close(column,via)&&close(column,beam.map(x=>-x))};
 });
 function close(a,b){
  return a.every((v,i)=>Math.abs(v-b[i])<=1e-6*Math.max(1,Math.abs(v),Math.abs(b[i])));
 }
 const total=key=>sum121(rows.map(r=>r[key]));
 const beam=total('beam'),column=total('column'),via=total('via');
 const balance=sum121([beam,column]);
 const ok=rows.every(r=>r.ok)&&close(column,via)&&close(column,beam.map(x=>-x));
 return {origin,beam,column,via,balance,rows,ok,realDesignAllowed:false};
}

// Group within one gravity result by analysis element key, never by column label.
function levels123(frames,rows,allLevels=false){
 const tops=new Map(),groups=new Map();
 for(const f of frames)if(f.type==='Kolon'){
  for(const p of [f.start80,f.end80]){
   const top=tops.get(f.element);
   if(!top||p[2]>top[2])tops.set(f.element,p);
  }
 }
 for(const r of rows)for(const s of r.supports){
  if(!groups.has(s.id))groups.set(s.id,[]);
  groups.get(s.id).push({r,s});
 }
 const result=[];
 for(const [id,list] of groups){
  list.sort((a,b)=>a.r.xyz[2]-b.r.xyz[2]);
  if(!allLevels&&list.at(-1).r.xyz[2]-list[0].r.xyz[2]<=1e-7)continue;
  const origin=tops.get(id);
  const unique=new Set(list.map(t=>t.r.id));
  if(!origin||unique.size!==list.length)throw Error('Kolon referansı veya bağlantı kimliği belirsiz.');
  const links=list.map(({r,s})=>({xyz:r.xyz,action:s.action,stations:s.transfer.rows,
   node:r.id,beams:[...new Set(r.ends.map(e=>e.name))]}));
  const valid=list.every(({r,s})=>r.ok&&s.transfer.ok&&r.supports.length===1);
  const item={id,name:list[0].s.name,label:list[0].r.ends[0].label,links,origin};
  if(!valid){result.push({...item,ok:false,realDesignAllowed:false});continue}
  result.push({...item,...common123(origin,links,allLevels)});
 }
 return result;
}

function panel123(host,frames,rows,load,current){
 const list=levels123(frames,rows);
 if(!list.length)return;
 const box=make('details',undefined,host);
 make('summary','Farklı kotlardan kolon aktarımı · '+load+' · '+list.length+' kolon',box);
 make('p','Ortak nokta kolonun üst eksen ucudur. Yalnız bu yük durumundaki kiriş bağlantılarının etkileri toplanır. Kolon kesit tasarımında kullanmayın.',box);
 const fmt=v=>v.map(x=>x.toFixed(4)).join(' / ');
 for(const g of list){
  const row=make('details',undefined,box);
  make('summary',g.label+' · '+g.name+' · '+g.links.length+' düğüm · '+(g.ok?'Dengede':'Kontrol gerekli'),row);
  row.ontoggle=()=>{
   if(!row.open||row.childNodes.length>1)return;
   if(!current()){make('p','Analizi yenileyin.',row);return}
   make('p','Ortak nokta X / Y / Z (m) · '+fmt(g.origin),row);
   if(!g.ok){
    make('p','Bağlantı ayrılamadı veya denge doğrulanamadı. Toplam gösterilmiyor.',row);
    return;
   }
   const show=(el,label,v)=>{
    make('strong',label,el);
    make('p','Fx / Fy / Fz (kN) · '+fmt(v.slice(0,3)),el);
    make('p','Mx / My / Mz (kN·m) · '+fmt(v.slice(3)),el);
   };
   g.links.forEach((l,i)=>{
    const d=make('details',undefined,row);
    make('summary',l.node+' · '+l.beams.join(', ')+' · z = '+l.xyz[2].toFixed(4)+' m',d);
    show(d,'Kiriş düğümündeki karşı etki',l.action);
    show(d,'Ortak noktadaki kolon katkısı',g.rows[i].column);
   });
   show(row,'Kolona aktarılan toplam',g.column);
   show(row,'Kiriş tarafındaki toplam',g.beam);
   const error=(label,v)=>make('p',label+' · '+v.map(x=>x.toExponential(2)).join(' / '),row);
   make('small','Mutlak en büyük farklar · Kuvvet (kN) / moment (kN·m)',row);
   const peak=a=>[0,3].map(i=>Math.max(...a.slice(i,i+3).map(Math.abs)));
   error('Doğrudan ve kiriş düğümü üzerinden aktarım',peak(g.column.map((v,i)=>v-g.via[i])));
   error('Denge kalanı',peak(g.balance));
  };
 }
}

// Resolve each beam-end action about the column head before ranking by element.
function rank124(origin,ends){
 if(!ends.length)throw Error('Kiriş ucu yok.');
 const byId=new Map();
 for(const e of ends){
  if(e.element==null)throw Error('Kiriş kimliği eksik.');
  const t=transfer122(origin,[0,0,0,0,0,0],[e]).rows[0];
  if(!byId.has(e.element))byId.set(e.element,{element:e.element,name:e.name,parts:[]});
  byId.get(e.element).parts.push(t);
 }
 const beams=[...byId.values()].map(b=>({
  ...b,directMoment:sum121(b.parts.map(p=>p.action)).slice(3),
  moved:sum121(b.parts.map(p=>p.moved)),
  added:sum121(b.parts.map(p=>[0,0,0,...p.added])).slice(3)
 }));
 return ['Mx','My','Mz'].map((axis,i)=>{
  const rows=beams.map(b=>({element:b.element,name:b.name,parts:b.parts,axis,direct:b.directMoment[i],added:b.added[i],value:b.moved[3+i]}))
   .sort((a,b)=>Math.abs(b.value)-Math.abs(a.value));
  const peak=Math.abs(rows[0].value),tol=1e-9*Math.max(1,peak);
  const leaders=peak<=tol?[]:rows.filter(r=>peak-Math.abs(r.value)<=tol).map(r=>r.element);
  const positive=rows.reduce((v,r)=>v+Math.max(r.value,0),0);
  const negative=rows.reduce((v,r)=>v+Math.min(r.value,0),0);
  return {axis,rows,positive,negative,net:positive+negative,leaders,realDesignAllowed:false};
 });
}

function contributions124(frames,rows){
 const nodes=new Map(rows.map(r=>[r.id,r]));
 return levels123(frames,rows,true).map(g=>{
  const item={id:g.id,name:g.name,label:g.label,origin:g.origin,realDesignAllowed:false,ok:false};
  if(!g.ok)return item;
  const source=g.links.map(l=>nodes.get(l.node));
  const ends=source.flatMap(r=>r.ends.map(e=>({...e,xyz:r.xyz})));
  const axes=rank124(g.origin,ends);
  const transport=key=>transfer122(g.origin,[0,0,0,0,0,0],source.map(r=>({xyz:r.xyz,action:r[key]}))).total;
  const other=transport('other'),point=transport('point');
  for(const [i,a] of axes.entries()){
   a.other=other[i+3];a.point=point[i+3];a.total=g.column[i+3];
   const recovered=a.net+a.other+a.point;
   if(!Number.isFinite(recovered)||Math.abs(recovered-a.total)>1e-6*Math.max(1,Math.abs(recovered),Math.abs(a.total)))return item;
  }
  return {...item,axes,ok:true};
 });
}

function panel124(host,frames,rows,load,current,pair){
 const box=make('details',undefined,host);
 make('summary','Kirişlerin moment katkıları · '+load,box);
 box.ontoggle=()=>{
  if(!box.open||box.childNodes.length>1)return;
  try{
   if(!current())throw Error('Analizi yenileyin.');
   const groups=contributions124(frames,rows);
   make('p','Kolon üst eksen ucunda global momentler (kN·m). Kirişler mutlak katkıya göre sıralanır. İşaretler toplamda korunur. Bu sonuç bir donatı veya dayanım kontrolü değildir.',box);
   const fmt=momentText127;
   for(const g of groups){
    const row=make('details',undefined,box);
    make('summary',g.label+' · '+g.name+(g.ok?'':' · Kontrol gerekli'),row);
    row.ontoggle=()=>{
     if(!row.open||row.childNodes.length>1)return;
     if(!current()){make('p','Analizi yenileyin.',row);return}
     if(!g.ok){make('p','Denge veya bağlantı ayrımı doğrulanamadı. Sıralama gösterilmiyor.',row);return}
     make('small','X / Y / Z (m) · '+g.origin.map(fmt).join(' / '),row);
     const axis=select112(row,'Moment ekseni',['Mx','My','Mz']),out=make('div',undefined,row);
     function draw(){
      out.replaceChildren();
      if(!current()){make('p','Analizi yenileyin.',out);return}
      const a=g.axes[axis.selectedIndex],peak=Math.abs(a.rows[0].value);
      const label=r=>a.rows.some(o=>o!==r&&o.name===r.name)?r.name+' ('+r.element+')':r.name;
      const top=a.rows.filter(r=>a.leaders.includes(r.element));
      preview125(out,g,a,current,load,axis,pair);
      make('strong',top.length?'En büyük mutlak katkı · '+top.map(label).join(', '):'Belirgin kiriş katkısı yok.',out);
      make('p','Pozitif '+fmt(a.positive)+' · Negatif '+fmt(a.negative)+' · Net '+fmt(a.net),out);
      for(const r of a.rows){
       make('strong',label(r)+' · '+fmt(r.value)+' kN·m',out);
       const bar=make('div',undefined,out),v=make('div',undefined,bar);
       bar.setAttribute('aria-hidden','true');
       bar.style.cssText='height:9px;margin:6px 0;background:linear-gradient(to right,#24374a 49.7%,#abc 49.7% 50.3%,#24374a 50.3%)';
       const w=top.length?50*Math.abs(r.value)/peak:0;
       v.style.cssText='height:100%;background:'+(r.value<0?'#ff9975':'#53efd2')+';width:'+w+'%;margin-left:'+(r.value<0?50-w:50)+'%';
       make('small','Uç momenti '+fmt(r.direct)+' · Kuvvet kolundan '+fmt(r.added),out);
      }
      make('p','Döşeme ve diğer bağlantılar '+fmt(a.other)+' · Düğüm yükleri '+fmt(a.point),out);
      make('strong','Kolona aktarılan '+a.axis+' · '+fmt(a.total)+' kN·m',out);
     }
     axis.onchange=draw;draw();
    };
   }
  }catch(e){make('p',e.message,box)}
 };
}

// Resolve analysis keys against the current project, never against display names.
function plan125(columnKey,beamKeys,current){
 if(!current())throw Error('Model değişti. Analizi yenileyin.');
 if(!Array.isArray(beamKeys)||new Set(beamKeys).size!==beamKeys.length)throw Error('Kiriş listesi geçersiz.');
 const source=new Map(amBuild().elements.map(e=>[e.key,e]));
 const columnRef=source.get(columnKey);
 function resolve(key,type){
  const ref=source.get(key),e=M.floors[ref?.floor]?.e[ref?.sourceIndex];
  if(!e||ref.floor!==columnRef?.floor||ref.type!==type||e.type!==type||e.id!==ref.id)
   throw Error('Eleman ve kat eşleşmedi. Analizi yenileyin.');
  return e;
 }
 const column=resolve(columnKey,'Kolon');
 return {floor:columnRef.floor,column,beams:beamKeys.map(key=>resolve(key,'Kiriş'))};
}

function preview125(out,g,a,current,load="",axis,pair){
 const host=make('div',undefined,out);
 try{
  const plan=plan125(g.id,a.rows.map(r=>r.element),current);
  const floor=M.floors[plan.floor],frame=joinDrawingFrame(M,floor);
  const shapes=floor.e.filter(e=>['Kolon','Kiriş','Perde'].includes(e.type)).map(e=>({e,p:joinPlanShape(e,frame)}));
  const [xmin,ymin,xmax,ymax]=bounds2(shapes.flatMap(s=>s.p)),xs=[xmin,xmax],ys=[ymin,ymax];
  const scale=Math.min(272/Math.max(1,xs[1]-xs[0]),180/Math.max(1,ys[1]-ys[0]));
  const x=v=>150+scale*(v-(xs[0]+xs[1])/2),y=v=>104+scale*(v-(ys[0]+ys[1])/2);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 300 208');
  svg.setAttribute('aria-label','Moment planı · '+floor.name+' · '+a.axis);
  svg.style.cssText='width:100%;background:#0b1b29;border-radius:10px';
  host.append(svg);
  const note=make('p',undefined,host);
  const pick=select112(host,'Planda vurgula',['En büyük katkılar',...a.rows.map((r,i)=>(i+1)+'. '+r.name)]);
  const selected=()=>pick.selectedIndex?[a.rows[pick.selectedIndex-1].element]:a.leaders;
  const review=make("div",undefined,host);
  const draw=()=>{
   if(!current()){host.textContent='Analizi yenileyin.';return}
   svg.replaceChildren();
   const keys=selected(),marked=plan.beams.filter((e,i)=>keys.includes(a.rows[i].element));
   review.replaceChildren();
   if(axis&&keys.length)review131(review,()=>{
    if(!axis.isConnected||axis.value!==a.axis||selected().join()!==keys.join())throw Error("Seçim değişti.");
    return connection131(g,a,load,keys,current);
   });
   if(pair&&keys.length)review131(review,()=>{
    if(!axis.isConnected||axis.value!==a.axis||JSON.stringify(selected())!==JSON.stringify(keys))throw Error('Seçim değişti.');
    const rows=pair(g,a,keys);
    const lines=['MiniCad · Düşey yük karşılaştırması','Ön inceleme · Tasarım birleşimi değildir.',
     M.title+' · '+floor.name+' · '+plan.column.name+' · '+g.id+' · '+a.axis,
     'Etkin kesit · kN·m · Fark = (G+Q) − G'];
    for(const {key,beam,G,GQ,diff} of rows){
     lines.push('',beam.name+' · '+key,'Bileşen | G | G+Q | Fark');
     for(const [id,title] of [['direct','Uç momenti'],['added','Kuvvet kolu'],['value','Toplam']])
      lines.push([title,...[G,GQ,diff].map(r=>momentText127(r[id]))].join(' | '));
    }
    lines.push('Fark yuvarlamadan önce hesaplanır. İki ayrı çözümün farkıdır.');
    return lines.join('\n');
   },true);
   const order=e=>e===plan.column?3:marked.includes(e)?2:plan.beams.includes(e)?1:0;
   for(const {e,p} of shapes.sort((s,t)=>order(s.e)-order(t.e))){
    const level=order(e),poly=document.createElementNS(svg.namespaceURI,'polygon');
    poly.setAttribute('points',p.map(([u,v])=>x(u)+','+y(v)).join(' '));
    poly.setAttribute('fill',['#314758','#567d96','#42e6c1','#ffc55c'][level]);
    poly.setAttribute('stroke',level>1?'#fff':'#7995a7');
    poly.setAttribute('stroke-width',level>1?'1.3':'.5');
    poly.dataset.role=['context','beam','highlight','column'][level];
    poly.dataset.id=e.id;
    if(level===1||level===2)poly.onclick=()=>{pick.selectedIndex=plan.beams.indexOf(e)+1;draw()};
    svg.append(poly);
   }
   note.textContent=floor.name+' · Sarı '+plan.column.name+' · '+(marked.length?'Turkuaz '+marked.map(e=>e.name).join(', '):'Belirgin kiriş yok');
  };
  pick.onchange=draw;draw();
  make("button","Kalıp planında göster",host).onclick=()=>{try{focus125(plan125(g.id,selected(),current),{g,a,load,current,host,axis,pick,keys:selected()})}catch(err){note.textContent=err.message}};
 }catch(e){host.textContent=e.message}
}

var focusState125;
function focus125(plan,context){
 const {g,a,load,current,host,axis}=context;
 const plans=g.axes.map(x=>plan125(g.id,x.leaders,current));
 const initial=tags127(plan,a,context.keys);
 const all=g.axes.map(x=>plan125(g.id,x.rows.map(r=>r.element),current));
 const {box,scroll}=openPlan145(plan);
 const caption=make("strong",context.load+" · "+context.a.axis+" · "+F().name+" · "+plan.column.name,box);caption.style.display="block";
 const state=focusState125={plan,box,model:M,snapshot:JSON.stringify(M)};
 const legend=make("div",undefined,box);legend.style.color="#79f5d8";
 const updateTags=tags=>{
  state.tags=[];
  legend.replaceChildren();
  if(!tags.length)legend.textContent='Belirgin katkı yok. İncelemek için kiriş seçin.';
  for(const tag of tags){
   const group=make('div',undefined,legend);

   try{
    const [direct,added,total]=parts129(tag.row);
    const terms=cross130(tag.row.axis,tag.row.parts,tag.row.added);
    state.tags.push({...tag,direct,added});
    make('strong',tag.text,group);
    const detail=make('small','Uç momenti '+direct+' · Kuvvet kolundan '+added+' · Toplam '+total+' kN·m',group);
    detail.dataset.parts=tag.beam.id;
    explain130(group,tag.row,g.origin,terms);
    detail.style.cssText='display:block;color:#d4e6ee;font-variant-numeric:tabular-nums;white-space:normal';
   }catch(err){group.textContent=err.message}
  }
 };
 updateTags(initial);
 const direction=select112(box,'Planda moment ekseni',g.axes.map(x=>x.axis));
 direction.selectedIndex=g.axes.indexOf(a);
 const beamPick=select112(box,'Kiriş katkısı',[]);
 const choices=x=>beamPick.replaceChildren(new Option('En büyük katkılar',''),...x.rows.map((r,i)=>new Option((i+1)+'. '+r.name,r.element)));
 choices(a);beamPick.selectedIndex=context.pick.selectedIndex;
 const component=select112(box,'Plan etiketi',['Toplam katkı','Uç momenti','Kuvvet kolundan']);
 component.onchange=()=>{
  if(state!==focusState125)return;
  if(!host.isConnected)return close(true);
  state.component=component.selectedIndex;
  render();
 };
 beamPick.onchange=()=>{
  if(state!==focusState125)return;
  if(!host.isConnected)return close(true);
  const i=direction.selectedIndex,j=beamPick.selectedIndex-1,x=g.axes[i];
  state.plan=j<0?plans[i]:{...plans[i],beams:[all[i].beams[j]]};
  updateTags(tags127(state.plan,x,j<0?x.leaders:[x.rows[j].element]));
  msg(state.tags.map(t=>t.text).join(' · ')||'Belirgin kiriş katkısı yok.');
  render();
 };
 direction.onchange=()=>{
  if(state!==focusState125)return;
  if(!host.isConnected)return close(true);
  const i=direction.selectedIndex,x=g.axes[i];
  choices(x);state.plan=plans[i];
  updateTags(tags127(state.plan,x,x.leaders));
  caption.textContent=load+' · '+x.axis+' · '+F().name+' · '+plan.column.name;
  msg(state.plan.beams.length?'En büyük mutlak katkı · '+state.plan.beams.map(e=>e.name).join(', '):'Belirgin kiriş katkısı yok.');
  render();
 };
 const close=back=>{
  if(state!==focusState125)return;
  const valid=M===state.model&&JSON.stringify(M)===state.snapshot;
  focusState125=null;box.remove();
  if(back){
   mgr.hidden=false;
   let fresh=false;
   try{fresh=valid&&host.isConnected&&axis.isConnected&&current()}catch{}
   if(!fresh){
    mgr.hidden=true;
    render();msg('Sonuç güncel değil. Analizi yenileyin.');return;
   }
   if(axis.value!==direction.value){axis.selectedIndex=direction.selectedIndex;axis.onchange()}
   const backPick=axis.closest('details').querySelector('[aria-label="Planda vurgula"]');
   if(backPick){backPick.selectedIndex=beamPick.selectedIndex;backPick.onchange()}
   mgr.scrollTop=scroll}
  render();
 };
 make('button','Sonuca dön',box).onclick=()=>close(true);
 make('button','Vurguyu kaldır',box).onclick=()=>close(false);
 msg(F().name+' · Sarı '+plan.column.name+' · Turkuaz '+plan.beams.map(e=>e.name).join(', '));
 render();
}
function drawFocus125(items){
 const s=focusState125;
 if(!s)return;
 const {plan,box}=s;
 if((s.ends&&!s.host.isConnected)||!box.isConnected||!mgr.hidden||view!=='form'||tool!=='Seç'||selected!=null||fi!==plan.floor||M!==s.model||JSON.stringify(M)!==s.snapshot){
  box.remove();focusState125=null;return;
 }
 ctx.save();
 if(s.center175){mark175(s);ctx.restore();return}
 if(s.ends){
  drawEnds145(s);ctx.restore();return;
 }
 for(const obj of [...plan.beams,plan.column]){
  if(s.member165)s.visible165=!!items.find(i=>i.e===obj)?.p?.length;
  const p=items.find(i=>i.e===obj)?.p;
  if(!p?.length)continue;
  ctx.beginPath();ctx.moveTo(...p[0]);
  for(const point of p.slice(1))ctx.lineTo(...point);
  ctx.closePath();ctx.lineWidth=3;
  ctx.strokeStyle=obj===plan.column?'#ffc55c':'#42e6c1';
  ctx.fillStyle=ctx.strokeStyle+'80';ctx.fill();ctx.stroke();
 }
 const points=[];
 ctx.font='bold 12px sans-serif';
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(const tag of s.tags){
  const {beam,direct,added}=tag;
  const text=s.component?beam.name+(s.component===1?' Uç '+direct:' Kol '+added)+' kN·m':tag.text;
  const p=items.find(i=>i.e===beam)?.p;
  if(!p?.length)continue;
  const [l,t,r,b]=bounds2(p),cx=(l+r)/2,cy=(t+b)/2;
  const half=ctx.measureText(text).width/2+7;
  points.push({cx,cy,half,text,beam});
 }
 s.labels=layout128(points,W,H);
 for(const {cx,cy,end,x,y,half,text} of s.labels){
  ctx.strokeStyle='#79f5d8';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(end,y);ctx.stroke();
  ctx.fillStyle='#79f5d8';ctx.beginPath();ctx.arc(cx,cy,3,0,2*Math.PI);ctx.fill();
  ctx.fillStyle='#102431';ctx.fillRect(x-half,y-11,2*half,22);
  ctx.strokeRect(x-half,y-11,2*half,22);
  ctx.fillStyle='#fff';ctx.fillText(text,x,y);
 }
 ctx.restore();
}

function momentText127(v){
 if(!Number.isFinite(v))throw Error('Moment değeri geçersiz.');
 return Math.abs(v)<1e-9?'0':Math.abs(v)<1e-4?v.toExponential(2):v.toFixed(4);
}
function tags127(plan,axis,keys){
 return plan.beams.map((beam,i)=>{
  const row=axis.rows.find(r=>r.element===keys[i]);
  if(!row)throw Error('Kiriş katkısı bulunamadı.');
  const value=momentText127(row.value);
  return {beam,row,text:beam.name+' '+(row.value>0&&value!=='0'?'+':'')+value+' kN·m'};
 });
}

// CSS pixels. Reserve each leader's bounding box as well as its label.
function layout128(points,w,h){
 const used=[];
 const visible=points.filter(p=>p.cx>=0&&p.cx<=w&&p.cy>=0&&p.cy<=h&&2*p.half+12<=w);
 const overlaps=(a,b)=>a.l<b.r+3&&a.r+3>b.l&&a.t<b.b+3&&a.b+3>b.t;
 for(const p of visible){
  const {cx,cy,half}=p;
  const x=Math.max(half+6,Math.min(w-half-6,cx));
  for(const dy of [-30,30,-58,58,0]){
   const y=cy+dy;
   if(y<18||y>h-18)continue;
   const rect={l:x-half,r:x+half,t:y-11,b:y+11};
   const end=Math.max(rect.l+3,Math.min(rect.r-3,cx));
   const line={l:Math.min(cx,end),r:Math.max(cx,end),t:Math.min(cy,y),b:Math.max(cy,y)};
   if(visible.some(q=>q!==p&&Math.abs(q.cx-x)<half+6&&Math.abs(q.cy-y)<17))continue;
   if(used.some(u=>overlaps(rect,u.rect)||overlaps(line,u.rect)||overlaps(rect,u.line)||overlaps(line,u.line)))continue;
   used.push({...p,x,y,end,rect,line});break;
  }
 }
 return used;
}

function parts129({direct,added,value}){
 const values=[direct,added,value];
 const delta=direct+added-value;
 if(!values.every(Number.isFinite)||!Number.isFinite(delta)||
    Math.abs(delta)>1e-9*Math.max(1,...values.map(Math.abs)))
  throw Error('Moment bileşenleri doğrulanamadı.');
 return values.map(v=>{
  const text=momentText127(v);
  return v>0&&text!=='0'?'+'+text:text;
 });
}

function cross130(axis,parts,expected){
 const i=['Mx','My','Mz'].indexOf(axis),j=(i+1)%3,k=(i+2)%3;
 if(i<0||!Array.isArray(parts)||!parts.length||!Number.isFinite(expected))
  throw Error('Kuvvet kolu verisi eksik.');
 const terms=parts.map(({arm,action})=>{
  if(!Array.isArray(arm)||arm.length!==3||!Array.isArray(action)||action.length!==6||
     ![...arm,...action].every(Number.isFinite))throw Error('Geçersiz kuvvet veya konum.');
  const first=arm[j]*action[k],second=arm[k]*action[j];
  return {j,k,arm,action,first,second,value:first-second};
 });
 const total=terms.reduce((sum,t)=>sum+t.value,0);
 if(!Number.isFinite(total)||Math.abs(total-expected)>1e-9*Math.max(1,Math.abs(total),Math.abs(expected)))
  throw Error('Kuvvet kolu momenti doğrulanamadı.');
 return terms;
}

function explain130(group,row,origin,terms){
 const box=make('details',undefined,group);
 box.dataset.cross=row.axis;
 box.style.cssText='white-space:normal;max-width:min(330px,90vw);max-height:22vh;overflow-y:auto;font-size:13px;line-height:1.5;overflow-wrap:anywhere';
 make('summary',row.axis+' · Kuvvet kolu hesabı',box);
 const fmt=v=>String(Number(v.toPrecision(7)));
 const xyz=p=>p.slice(0,3).map(fmt).join(' / ');
 make('div','Global X / Y / Z · Kolon üst referansı (m) '+xyz(origin),box);
 const {j,k}=terms[0],a='xyz'[j],b='xyz'[k];
 make('strong','r × F · r'+a+' × F'+b+' − r'+b+' × F'+a,box);
 terms.forEach(({arm,action,first,second,value},i)=>{
  const line=make('div',undefined,box);
  line.dataset.term=i;
  make('div','Uç '+(i+1)+' · Konum (m) '+xyz(row.parts[i].xyz),line);
  make('div','r (m) '+xyz(arm)+' · F (kN) '+xyz(action),line);
  const mul=(u,v)=>'('+fmt(arm[u])+') × ('+fmt(action[v])+')';
  make('div',mul(j,k)+' − '+mul(k,j),line);
  make('div','('+fmt(first)+') − ('+fmt(second)+') ≈ '+fmt(value)+' kN·m',line);
 });
 make('strong','Kuvvet kolu toplamı '+momentText127(row.added)+' kN·m',box);
 make('div','r, kolon üst referansından kiriş ucuna uzanır. Toplam yuvarlama öncesi hesaplanır.',box);
}

function connection131(g,a,load,keys,current){
 if(!g.ok||!g.axes.includes(a)||!keys.length||!['G','G+Q'].includes(load))
  throw Error('Güncel bir kiriş katkısı seçin.');
 const plan=plan125(g.id,keys,current),floor=M.floors[plan.floor];
 const vector=v=>v.slice(0,3).map(x=>Number(x.toPrecision(9))).join(' / ');
 const lines=['MiniCad · Bağlantı inceleme raporu','Ön inceleme · Kesin tasarım ve uygunluk onayı içermez.',
  'Proje · '+M.title,'Kat · '+floor.name+' (model sırası '+(plan.floor+1)+')',
  'Kolon · '+plan.column.name+' · '+g.id+' · '+plan.column.id,
  'Etkin kesit · Düşey yük '+load+' · Global '+a.axis,
  'Kolon üst referansı X / Y / Z (m) · '+vector(g.origin)];
 for(const [i,key] of keys.entries()){
  const row=a.rows.find(r=>r.element===key);
  if(!row||row.axis!==a.axis)throw Error('Kiriş veya eksen eşleşmedi.');
  const [direct,added,total]=parts129(row);
  const terms=cross130(a.axis,row.parts,row.added);
  lines.push('', 'Kiriş · '+plan.beams[i].name+' · '+key+' · '+plan.beams[i].id);
  terms.forEach(({arm,action,j,k,first,second,value},n)=>{
   const p=row.parts[n].xyz;
   if(!p||arm.some((v,d)=>v!==p[d]-g.origin[d]))throw Error('Konum doğrulanamadı.');
   const b='xyz'[j],c='xyz'[k];
   lines.push('Uç '+(n+1)+' · X / Y / Z (m) · '+vector(p),
    'r = uç − referans (m) · '+vector(arm),'F (kN) · '+vector(action),
    'r × F · r'+b+' F'+c+' − r'+c+' F'+b+' = ('+momentText127(first)+') − ('+momentText127(second)+') ≈ '+momentText127(value)+' kN·m');
  });
  lines.push('Uç momenti '+direct+' · Kuvvet kolundan '+added+' · Toplam '+total+' kN·m');
 }
 lines.push('Toplamlar yuvarlamadan önce hesaplanır. Yalnız seçilen kiriş katkıları gösterilir.');
 return lines.join('\n');
}

function review131(host,read,compare=false,visual){
 const open=make('button',compare==='beam152'?'Kiriş kritik değerleri':compare==='both151'?'İki kritik kesit raporu':compare==='section149'?'Aynı kesitte G ve G+Q':compare==='critical'?'Kritik kesit raporu':compare==='ends'?'Uç kuvvetlerini karşılaştır':compare==='soil'?'Temel teması · G ve G+Q':compare?'G ve G+Q karşılaştır':'Bağlantı inceleme raporu',host);
 const area=make('section',undefined,host);
 const clear=()=>{area.replaceChildren();open.setAttribute('aria-expanded','false')};
 clear();
 open.onclick=()=>{
  if(area.childNodes.length){clear();return}
  if(!open.isConnected)return;
  try{
   const result=read();
   const isBeam=compare==='beam152';
   const text=isBeam?result.text:result;
   visual?.(area);
   const pre=isBeam?table152(area,result):make('pre',text,area);
   pre.dataset.connection='131';
   if(!isBeam)pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.55 system-ui;padding:10px;background:#122435;color:#ebffff';
   open.setAttribute('aria-expanded','true');
   const save=make('button','Raporu indir (.txt)',area);
   if(compare==="soil")area.prepend(save);
   save.onclick=()=>{
    if(!save.isConnected)return;
    try{
     if(mgr.hidden||(isBeam?read().text:read())!==text)throw Error('Analizi yenileyin.');
     const link=make('a',undefined,area);
     const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
     link.href=url;link.download=compare==='beam152'?'MiniCad-kiris-ozeti.txt':compare==='both151'?'MiniCad-iki-kritik-kesit.txt':compare==='section149'?'MiniCad-kesit-G-GQ.txt':compare==='critical'?'MiniCad-kritik-kesit.txt':compare==='ends'?'MiniCad-uc-kuvvetleri.txt':compare==='soil'?'MiniCad-temel-temas.txt':compare?'MiniCad-G-GQ.txt':'MiniCad-baglanti-inceleme.txt';
     link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    }catch(e){clear();msg(e.message)}
   };
   const snapshot=JSON.stringify(M);
   const watch=setInterval(()=>{
    if(!pre.isConnected){clearInterval(watch);return}
    try{
     const linked=(isBeam&&focusState125?.host&&pre.contains(focusState125.host))||(compare==="soil"&&(focusState125?.member165||focusState125?.center175||focusState125?.ends185)&&(area.contains(focusState125.host)||(host.dataset.batch181==="ready"&&host.contains(focusState125.host))));
     if((mgr.hidden&&!linked)||JSON.stringify(M)!==snapshot)clear();
    }catch{clear()}
   },500);
  }catch(e){make('p',e.message,area)}
 };
 return clear;
}

function delta132(g,q){
 if(!g.element||g.element!==q.element||g.axis!==q.axis||!['Mx','My','Mz'].includes(g.axis))
  throw Error('Kiriş veya eksen eşleşmedi.');
 for(const {direct,added,value} of [g,q]){
  if(![direct,added,value,direct+added].every(Number.isFinite)||
   Math.abs(direct+added-value)>1e-9*Math.max(1,Math.abs(value),Math.abs(direct),Math.abs(added)))
   throw Error('Moment bileşenleri doğrulanamadı.');
 }
 const delta={direct:q.direct-g.direct,added:q.added-g.added,value:q.value-g.value};
 if(!Object.values(delta).every(Number.isFinite))throw Error('Geçersiz fark.');
 return delta;
}

function pair132(model,load,current,otherSolve){
 let other;
 return (g,a,keys)=>{
  if(!current()||!g.ok||!g.axes.includes(a)||!['G','G+Q'].includes(load))
   throw Error('Çözümü yenileyin.');
  if(!other){
   const q=load==='G'?1:0;
   const second=otherSolve?otherSolve():gravity118(model,{name:q?'G+Q':'G',g:1,q});
   other=contributions124(second.frames,second.supports121());
  }
  const matches=other.filter(x=>x.id===g.id);
  const peer=matches[0];
  if(matches.length!==1||!peer.ok||peer.label!==g.label||peer.origin.some((v,i)=>v!==g.origin[i]))
   throw Error('Kolon referansları eşleşmedi.');
  const plan=plan125(g.id,keys,current);
  const b=peer.axes.find(x=>x.axis===a.axis);
  const pick=(x,key)=>{
   const rows=x?.rows.filter(r=>r.element===key);
   if(rows?.length!==1)throw Error('Bağlantı eşleşmedi.');
   const r=rows[0];
   cross130(r.axis,r.parts,r.added);
   return r;
  };
  return keys.map((key,i)=>{
   const first=pick(a,key),second=pick(b,key);
   const [G,GQ]=load==='G'?[first,second]:[second,first];
   const coords=r=>JSON.stringify(r.parts.map(p=>JSON.stringify(p.xyz)).sort());
   if(coords(G)!==coords(GQ))throw Error('Kiriş uçları eşleşmedi.');
   return {key,beam:plan.beams[i],G,GQ,diff:delta132(G,GQ)};
  });
 };
}

function contact133(G,GQ){
 function index(rows){
  if(!Array.isArray(rows)||!rows.length)throw Error('Zemin teması eksik.');
  const map=new Map();
  for(const r of rows){
   const {dof,k,downM,state,reactionKN}=r;
   const expected=k*Math.max(0,downM);
   if(!Number.isSafeInteger(dof)||dof<1||map.has(dof)||!(k>0)||
    ![k,downM,reactionKN,expected].every(Number.isFinite)||reactionKN<0||
    state!==(downM>0?'COMPRESSION':'OPEN')||
    Math.abs(reactionKN-expected)>1e-9*Math.max(1,expected))
    throw Error('Zemin yayı veya tepkisi doğrulanamadı.');
   map.set(dof,r);
  }
  return map;
 }
 const left=index(G),right=index(GQ);
 if(left.size!==right.size)throw Error('Temas sayısı farklı.');
 return [...left].map(([dof,g])=>{
  const q=right.get(dof);
  if(!q||['k','element','area','x','y'].some(key=>g[key]!==q[key]))
   throw Error('Temel veya yay eşleşmedi.');
  const change=g.state===q.state?'same':q.state==='OPEN'?'opened':'closed';
  return {dof,g,q,change,deltaKN:q.reactionKN-g.reactionKN};
 });
}

function foundation133(model,load,res,current){
 let cached;
 const other=()=>{
  if(!current()||!['G','G+Q'].includes(load)||res.signature!==model.d.signature)
   throw Error('Düşey çözümü yenileyin.');
  const q=load==='G'?1:0;
  return cached??=gravity118(model,{name:q?'G+Q':'G',g:1,q});
 };
 const contacts=()=>{
  const second=other();
  const [g,q]=load==='G'?[res,second]:[second,res];
  const rows=contact133(g.contacts,q.contacts);
  const refs=new Map(model.mesh89.i62.vertical.map(r=>[r.dof,r]));
  if(rows.length!==refs.size)throw Error('Eksik temel yayı.');
  for(const row of rows){
   const ref=refs.get(row.dof);
   if(!ref||!ref.element||![ref.x,ref.y,ref.area].every(Number.isFinite)||ref.area<=0||
      ['element','x','y','area','k'].some(key=>ref[key]!==row.g[key]))
    throw Error('Temel geometrisi değişti.');
  }
  return rows;
 };
 const totals=()=>{
  const second=other();
  return (load==="G"?[res,second]:[second,res]).map(r=>audit140(model,r));
 };
 const balances=()=>{
  const second=other();
  const ordered=load==="G"?[res,second]:[second,res];
  return ordered.map((r,i)=>{
   const b=balance161(model,r,i?"G+Q":"G");
   b.transfer197=transfer197(model,r,b.name);
   try{
    const k=model.system90;
    const {lambda}=transfer62vRecover(transfer62vFactor(k.dofCount,k.constraints),r.reaction197);
    b.forces207=forces207(k,r.reaction197,lambda);
    try{b.crossings=crossings209(k,b.types,lambda)}catch(e){b.crossError=e.message}
    b.columns198=column198(k,r,lambda);
    try{
     const indirect=column198(k,r,lambda,true);
     b.upper205=sources199(k,r,lambda,indirect);
     project203(M,b.upper205);
    }catch(e){b.upper205=[];b.error205=e.message}
    try{b.sources199=sources199(k,r,lambda,b.columns198);project203(M,b.sources199)}catch(e){b.error199=e.message}
   }catch(e){b.error198=e.message}
   try{b.mass177=report177(model,b.types,M.floors)}catch(e){b.mass177={rows:[],info:"Kütle denetimi başarısız · "+e.message}}
   if(i===0&&b.mass177.rows.length){
    try{b.levels178=levels178(model,b.types,b.mass177.sum,M.floors)}
    catch(e){b.levels178={rows:[],info:"Kot denetimi başarısız · "+e.message}}
   }
   const t=audit140(model,r);
   if(!t.moment140||!t.center)return b;
   const origin=[t.center.x,t.center.y,t.moment140.z];
   b.raft174={name:b.name,origin,moments:moments173(model,b.types,b.name,r.actions140,origin)};
   return b;
  });
 };
 return {contacts,totals,balances,peaks:p=>peaks150(res,other(),load,p),section:p=>pair149(res,other(),load,p),ends:f=>pair144(res,other(),load,f),pair:pair132(model,load,current,other)};
}

function soilReport133(rows,totals,balances){
 const opened=rows.filter(r=>r.change==='opened'),closed=rows.filter(r=>r.change==='closed');
 const lines=['MiniCad · Temel–zemin teması · '+M.title,
  'Etkin kesit · G → G+Q · Ön inceleme',
  rows.length+' yay · Açılan '+opened.length+' · Basınca geçen '+closed.length+' · Değişmeyen '+(rows.length-opened.length-closed.length),
  'Aşağı yön pozitif. Sıfır yer değiştirme açık kabul edilir. Taşıma gücü kontrolü değildir.',
  'Yay basıncı = tepki / yay alanı. En yüksek basınç G → G+Q (kPa) · '+
    ['g','q'].map(key=>Number(rows.reduce((v,r)=>Math.max(v,pressure135(r[key])),0).toPrecision(7))).join(' → '),
  'Temel · düşey serbestlik · X/Y (m) · G → G+Q (mm) · tepki (kN) · fark (kN) · alan (m²) · G → G+Q (kPa)'];
 const fmt=v=>String(Number(v.toPrecision(7)));
 const heading=lines.pop();
 lines.push('',...summary137(totals,rows));
 if(balances.length!==2||balances.some((b,i)=>b.name!==(i?"G+Q":"G")||
    ["load","force","constraints"].some(k=>b.t[k]!==totals[i][k])))
  throw Error("Kat yükleri ve temel çözümü uyuşmuyor.");
 lines.push("","Kat yükleri ve düşey denge",...balances.map(b=>balanceText162(b,M.floors)),"");
 lines.push(...summary172(balances).lines,"");
 lines.push("Düşey bileşkeler · Global X = −My/Fz, Y = Mx/Fz · Düğüm momentleri dahil · Mz ayrı burulma momentidir.");
 for(const b of balances)lines.push(...centers175(b,M.floors).map(r=>r.text));
 lines.push(...pairs176(balances,M.floors).map(p=>p.text));
 const mass=balances[0].mass177;
 if(mass)lines.push(mass.info,...mass.rows.map(r=>r.text));
 const levels=balances[0].levels178;
 if(levels){
  lines.push(levels.info);
  for(const row of levels.rows){
   lines.push(row.text);
   for(const p of row.parts)lines.push(p.text);
  }
 }
 for(const b of balances){
  lines.push(...report173(b,M.floors),"");
  if(b.raft174)lines.push(...report173(b.raft174,M.floors),"");
  else lines.push(b.name+" · Radye merkezi veya yay kotu doğrulanamadı.");
 }
 lines.push("Kat bazında düşey yük bileşenleri · kN · +Z yukarı","Kat | Kaynak | G | Q | G+Q");
 for(const {label,data} of rows171(balances,M.floors))for(const row of data)lines.push([label,...row].join(" | "));
 lines.push("");
 lines.push(...report163(balances,M.floors));
 const byId=new Map(rows.map(r=>[r.dof,r]));
 for(const key of ['g','q']){
  const {max,ids}=peak136(rows,key);
  lines.push('',(key==='g'?'G':'G+Q')+' maksimumu · '+fmt(max)+' kPa · '+ids.length+' nokta');
  if(!ids.length)lines.push('Pozitif basınç yok.');
  for(const id of ids){
   const r=byId.get(id)[key];
   lines.push('Tepe · '+r.element+' · '+id+' · X/Y (m) '+fmt(r.x)+' / '+fmt(r.y)+' · '+fmt(pressure135(r))+' kPa');
  }
 }
 lines.push('Eşitlik toleransı maksimumun 1e-9 katıdır.','',heading);
 for(const [title,group] of [['Açılan',opened],['Basınca geçen',closed],['Basınçta kalan',rows.filter(t=>t.change==='same'&&t.g.state==='COMPRESSION')],['Açık kalan',rows.filter(t=>t.change==='same'&&t.g.state==='OPEN')]]){
  lines.push('',title+' · '+group.length);
  for(const {dof,g,q,deltaKN} of group){
   lines.push(g.element+' · '+dof+' · '+fmt(g.x)+' / '+fmt(g.y)+' · '+fmt(g.downM*1000)+' → '+fmt(q.downM*1000)+' · '+fmt(g.reactionKN)+' → '+fmt(q.reactionKN)+' · '+fmt(deltaKN)+' · '+fmt(g.area)+' · '+fmt(pressure135(g))+' → '+fmt(pressure135(q)));
  }
 }
 return lines.join('\n');
}

function map134(rows,outline=[]){
 const points=rows.map(r=>[r.g.x,r.g.y]).concat(outline);
 if(!rows.length||points.some(([x,y])=>!Number.isFinite(x)||!Number.isFinite(y)))throw Error('Temas koordinatı eksik.');
 let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity;
 for(const [x,y] of points){l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);t=Math.max(t,y)}
 const scale=Math.min(320/(r-l||1e-6),220/(t-b||1e-6));
 const project=([x,y])=>[180+(x-(l+r)/2)*scale,130-(y-(b+t)/2)*scale];
 const result=rows.map(row=>{
  const [x,y]=project([row.g.x,row.g.y]);
  const kind=row.change==='same'?(row.g.state==='OPEN'?'open':'compressed'):row.change;
  return {dof:row.dof,x,y,kind,row};
 });
 Object.defineProperty(result,'outline',{value:outline.map(project)});
 Object.defineProperty(result,'project',{value:project});
 return result;
}

function soilMap134(host,rows,foundations,current,totals){
 const colors={opened:['#ff836f','Açılan'],closed:['#ffda76','Basınca geçen'],compressed:['#43dac2','Basınçta kalan'],open:['#a7b6cf','Açık kalan']};
 const keys=new Set(rows.map(r=>r.g.element));
 const rings=foundations.filter(f=>keys.has(f.element)).map(f=>f.ring.map(([x,y])=>[x/100,y/100]));
 const points=map134(rows,rings.flat());
 const box=make('section',undefined,host);
 make('strong','Temel temas planı · G → G+Q',box);
 const mode=select112(box,'Temel görünümü',['Temas değişimi','G basıncı','G+Q basıncı']);
 const scaleBox=make('div',undefined,box);
 const legend=make('div',undefined,box);
 legend.style.cssText='display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;margin:10px 0';
 for(const [kind,[color,title]] of Object.entries(colors)){
  make('span','● '+title+' '+points.filter(p=>p.kind===kind).length,legend).style.color=color;
 }
 const el=(parent,name,attrs)=>{
  const node=document.createElementNS('http://www.w3.org/2000/svg',name);
  for(const [key,v] of Object.entries(attrs))node.setAttribute(key,v);
  parent.append(node);return node;
 };
 const svg=el(box,'svg',{viewBox:'0 0 360 260','aria-label':'Temel temas planı'});
 svg.style.cssText='display:block;width:100%;max-height:440px;background:#0b1927;border-radius:10px';
 let offset=0;
 for(const ring of rings){
  el(svg,'polygon',{points:points.outline.slice(offset,offset+ring.length).join(' '),fill:'#203849',stroke:'#8ca1b6'});
  offset+=ring.length;
 }
 for(const p of points){
  p.dot=el(svg,'circle',{cx:p.x,cy:p.y,r:5,fill:colors[p.kind][0],stroke:'#081726','data-kind':p.kind,'data-dof':p.dof});
 }
 const changed=filter142(points,'changed');
 const filter=select112(box,'Temas grubu',[]);
 for(const [key,label] of [['all','Tümü'],['changed','Yalnız değişen yaylar'],...Object.entries(colors).map(([k,c])=>[k,c[1]])]){
  filter.add(new Option(label+' ('+filter142(points,key).length+')',key));
 }
 filter.style.cssText='min-height:44px;max-width:100%';
 const toggle=make('button','Yalnız değişenler ('+changed.length+')',box);
 const subtotal=make('div',undefined,box);
 subtotal.dataset.subtotal='142';
 subtotal.setAttribute('aria-live','polite');
 subtotal.style.cssText='padding:10px;background:#132939;white-space:pre-line;line-height:1.55;font-size:14px';
 let comparison;
 try{if(totals)comparison=compare141(rows,totals)}catch{/* Ayrıntı denge özetinde. */}
 const saveGroup=make('button','Seçili grubu indir (.txt)',box);
 saveGroup.type='button';
 const model143=JSON.stringify(M);
 saveGroup.onclick=()=>{
  if(!saveGroup.isConnected||!comparison||!visible.length)return;
  if(!current()||JSON.stringify(M)!==model143){
   host.textContent='Model değişti. Tekrar çözün.';return
  }
  try{
   compare141(rows,totals);
   const expected=filter142(points,filter.value);
   if(expected.length!==visible.length||expected.some((p,i)=>p!==visible[i]))
    throw Error('Seçim değişti. Grubu yeniden seçin.');
   const text=selection143(visible,totals,filter.selectedOptions[0].text,colors);
   const link=make('a',undefined,box);
   const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
   link.href=url;link.download='MiniCad-temas-'+filter.value+'.txt';
   link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }catch(e){subtotal.textContent=e.message;saveGroup.disabled=true}
 };
 const peaks=make('div',undefined,box);
 const select=select112(box,'Temas düğümü',[]);
 const detail=make('div',undefined,box);
 detail.setAttribute('aria-live','polite');
 detail.style.cssText='white-space:pre-line;font-size:14px;padding:10px;line-height:1.6;background:#132939';
 const halo=el(svg,'circle',{r:9,fill:'none',stroke:'#fff','stroke-width':2,'pointer-events':'none'});
 let visible=points;
 const fmt=v=>Number(v.toPrecision(6));
 function show(p){
  if(!current()){host.textContent='Model değişti. Tekrar çözün.';return}
  halo.style.display=p?'':'none';
  if(!p){detail.textContent=visible===changed?'Temas durumu değişen düğüm yok.':'Bu grupta yay yok.';return}
  const {g,q,deltaKN}=p.row;
  select.value=String(p.dof);
  halo.setAttribute('cx',p.x);halo.setAttribute('cy',p.y);
  const values=r=>fmt(r.downM*1000)+' mm · '+fmt(r.reactionKN)+' kN · '+fmt(pressure135(r))+' kPa';
  detail.textContent=['Yay alanı '+fmt(g.area)+' m²','Düşey serbestlik '+p.dof+' · '+colors[p.kind][1],
    'X / Y (m) · '+fmt(g.x)+' / '+fmt(g.y),
    'G · '+values(g),'G+Q · '+values(q),'Tepki farkı · '+fmt(deltaKN)+' kN'].join('\n');
 }
 function refresh(){
  toggle.setAttribute('aria-pressed',String(visible===changed));
  toggle.textContent=visible===changed?'Tümünü göster':'Yalnız değişenler ('+changed.length+')';
  saveGroup.disabled=!comparison||!visible.length;
  subtotal.textContent=comparison?subtotal142(visible,totals[0].center):'Seçim toplamı doğrulanamadı.';
  const shown=new Set(visible);
  for(const p of points)p.dot.style.display=shown.has(p)?'':'none';
  select.replaceChildren(...visible.map(p=>new Option(p.dof+' · '+colors[p.kind][1],p.dof)));
  select.disabled=!visible.length;
  show(visible===points&&changed.length?changed[0]:visible[0]);
  markPeaks();
 }
 const marks=el(svg,'g',{'pointer-events':'none'});
 if(totals)drawCenters138(box,svg,el,points,totals,current);
 const peakSets=[null,peak136(rows,'g'),peak136(rows,'q')];
 function markPeaks(){
  marks.replaceChildren();peaks.replaceChildren();
  const peak=peakSets[mode.selectedIndex];
  if(!peak)return;
  if(!peak.ids.length){make('small','Pozitif basınç yok.',peaks);return}
  const byId=new Map(visible.map(p=>[p.dof,p]));
  const shown=peak.ids.map(id=>byId.get(id)).filter(Boolean);
  for(const {x,y,dof} of shown){
   el(marks,'rect',{x:x-12,y:y-12,width:24,height:24,rx:4,fill:'none',stroke:'#ffe077','stroke-width':2,'data-peak':dof});
  }
  const hidden=peak.ids.length-shown.length;
  make('div','Maksimum · '+fmt(peak.max)+' kPa · '+peak.ids.length+' nokta'+(hidden?' · '+hidden+' nokta filtre dışında':''),peaks);
  if(!shown.length)return;
  const next=make('button',shown.length===1?'Maksimuma git':'Sonraki maksimum',peaks);
  next.onclick=()=>{
   const i=shown.findIndex(p=>String(p.dof)===select.value);
   show(shown[(i+1)%shown.length]);
  };
 }
 const max=rows.reduce((v,r)=>Math.max(v,pressure135(r.g),pressure135(r.q)),0);
 const palette=['#3555aa','#2aabda','#42d8ad','#ffe06a','#ff8058'];
 mode.onchange=()=>{
  if(!current()){host.textContent='Model değişti. Tekrar çözün.';return}
  const key=['','g','q'][mode.selectedIndex];
  legend.style.display=key?'none':'flex';
  scaleBox.replaceChildren();
  for(const p of points){
   const v=key?pressure135(p.row[key]):0;
   const color=v===0?'#a7b6cf':palette[Math.min(4,Math.floor(v/max*5))];
   p.dot.setAttribute('fill',key?color:colors[p.kind][0]);
   if(key)p.dot.dataset.kpa=v;else delete p.dot.dataset.kpa;
  }
  markPeaks();
  if(!key)return;
  make('small','Ortak ölçek · kPa · Gri noktalar 0 kPa',scaleBox);
  if(max>0){
   const bar=make('div',undefined,scaleBox);
   bar.style.cssText='display:flex;justify-content:space-between;font-size:11px;margin:6px 0;border-top:8px solid;border-image:linear-gradient(to right,'+
    palette.map((c,i)=>c+' '+i*20+'% '+(i+1)*20+'%').join(',')+') 1';
   for(let i=0;i<=5;i++)make('span',String(+((i/5)*max).toPrecision(3)),bar);
  }

 };
 select.onchange=()=>show(visible[select.selectedIndex]);
 filter.onchange=()=>{
  if(!current()){host.textContent='Model değişti. Tekrar çözün.';return}
  visible=filter.value==='changed'?changed:filter142(points,filter.value);
  refresh();
 };
 toggle.onclick=()=>{filter.value=visible===changed?'all':'changed';filter.onchange()};
 svg.onclick=e=>{
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  let best=null,d=18;
  for(const p of visible){
   const dist=Math.hypot(pt.x-p.x,pt.y-p.y);
   if(dist<d){best=p;d=dist}
  }
  if(best)show(best);
 };
 refresh();
}

function pressure135({area,reactionKN,pressureKPa,state}){
 const p=reactionKN/area;
 if(![area,reactionKN,pressureKPa,p].every(Number.isFinite)||area<=0||reactionKN<0||
    pressureKPa<0||state!==(reactionKN>0?'COMPRESSION':'OPEN')||
    Math.abs(p-pressureKPa)>1e-9*Math.max(1,p))
  throw Error('Yay alanı veya taban basıncı doğrulanamadı.');
 return p;
}

function peak136(rows,key){
 if(!['g','q'].includes(key)||!rows.length)throw Error('Basınç yükü eksik.');
 const values=new Map();
 let max=0;
 for(const row of rows){
  if(!Number.isSafeInteger(row.dof)||row.dof<=0||values.has(row.dof))throw Error('Yay kimliği geçersiz.');
  const p=pressure135(row[key]);
  values.set(row.dof,p);
  max=Math.max(max,p);
 }
 const ids=[];
 for(const [id,p] of values)if(max>0&&max-p<=max*1e-9)ids.push(id);
 return {max,ids:ids.sort((a,b)=>a-b)};
}

function balance137(contacts,{load,springs,constraints}){
 if(!contacts.length||![load,springs,constraints].every(Number.isFinite))
  throw Error('Düşey denge girdileri eksik.');
 const seen=new Set();
 let area=0,active=0,force=0,mx=0,my=0;
 for(const c of contacts){
  pressure135(c);
  if(!Number.isSafeInteger(c.dof)||c.dof<1||seen.has(c.dof)||![c.x,c.y].every(Number.isFinite))
   throw Error('Yay konumu veya kimliği geçersiz.');
  seen.add(c.dof);
  area+=c.area;
  if(c.state==='COMPRESSION')active+=c.area;
  force+=c.reactionKN;
  mx+=c.y*c.reactionKN;
  my-=c.x*c.reactionKN;
 }
 const residual=load+force+constraints,delta=force-springs;
 const tol=1e-6*Math.max(1,Math.abs(load),force,Math.abs(constraints));
 const x=force?-my/force:null,y=force?mx/force:null;
 if(![area,active,force,residual,delta,mx,my,...(force?[x,y]:[])].every(Number.isFinite))
  throw Error('Düşey toplam geçersiz.');
 return {load,constraints,springs,area,active,force,x,y,residual,delta,tol,
  ok:Math.abs(residual)<=tol&&Math.abs(delta)<=tol,realDesignAllowed:false};
}

function summary137(totals,rows){
 if(totals?.length!==2)throw Error('İki yük durumu gerekli.');
 const f=x=>String(Number(x.toPrecision(7)));
 const lines=['Düşey denge · +Z yukarı · Tüm temel yayları',
  'Temas alanı, basınçtaki yayların temsil alanları toplamıdır.'];
 totals.forEach((t,i)=>{
  lines.push('',(i?'G+Q':'G')+' · '+(t.ok?'Denge tolerans içinde':'DENGE HATASI'),
   'Temas / toplam · '+f(t.active)+' / '+f(t.area)+' m² (%'+f(100*t.active/t.area)+')',
   'Zemin tepkisi · '+f(t.force)+' kN',
   'Bileşke X/Y (m) · '+(t.force?f(t.x)+' / '+f(t.y):'Sıfır tepkide tanımsız'),
   'Yük '+f(t.load)+' kN · Kısıt tepkisi '+f(t.constraints)+' kN',
   'ΣFz · '+f(t.residual)+' kN · Yay toplamı − çözücü '+f(t.delta)+' kN',
   'Sayısal tolerans · '+f(t.tol)+' kN');
 });
 lines.push(shift138(totals),...describe139(totals),...describe140(totals));if(rows)lines.push(...describe141(rows,totals));return lines;
}

function centers138(totals,project){
 if(totals?.length!==2)throw Error('İki yük durumu gerekli.');
 return totals.map(({ok,force,x,y},i)=>{
  if(ok!==true||force<=0||![force,x,y].every(Number.isFinite))return null;
  const [px,py]=project([x,y]);
  if(![px,py].every(Number.isFinite))return null;
  return {px,py,load:i?'G+Q':'G'};
 });
}

function drawCenters138(box,svg,el,points,totals,current){
 const centers=centers138(totals,points.project);
 const layer=el(svg,'g',{'pointer-events':'none'});
 const controls=make('div',undefined,box);
 const center=totals[0].center;
 const origin=center&&points.project([center.x,center.y]);
 if(origin){
  const [cx,cy]=origin;
  el(layer,'circle',{cx,cy,r:11,fill:'none',stroke:'#8ceaff','stroke-width':2,'data-center':'139'});
 }
 make('small','Bileşke konumları · Tüm yaylar · +Z yukarı',controls);
 const fmt=v=>String(Number(v.toPrecision(7)));
 centers.forEach((p,i)=>{
  const t=totals[i],name=i?'G+Q':'G';
  if(!p){
   make('div',name+' · '+(t.ok&&t.force===0?'Sıfır tepki':'Denge veya konum doğrulanamadı'),controls);
   return;
  }
  const color=i?'#ff9edc':'#fff';
  const marker=el(layer,'g',{'data-resultant':name,transform:'translate('+p.px+' '+p.py+')'});
  if(origin&&Number.isFinite(t.e)&&t.e>1e-8)
   el(marker,'line',{x1:origin[0]-p.px,y1:origin[1]-p.py,x2:0,y2:0,stroke:color,'stroke-width':1.6,'stroke-dasharray':'4 3'});
  for(const [stroke,width] of [['#071322',5],[color,2.5]]){
   el(marker,'path',{d:i?'M-6 0H6 M0 -6V6':'M0 -15L15 0 0 15 -15 0Z',fill:'none',stroke,'stroke-width':width});
  }
  const button=make('button',(i?'＋ ':'◇ ')+name+' · '+fmt(t.force)+' kN',controls);
  button.style.color=color;
  button.setAttribute('aria-pressed','true');
  button.onclick=()=>{
   if(!current()){box.textContent='Model değişti. Tekrar çözün.';return}
   const hide=button.getAttribute('aria-pressed')==='true';
   button.setAttribute('aria-pressed',String(!hide));
   marker.style.display=hide?'none':'';
   button.style.opacity=hide?'0.6':'1';
  };
  make('small',' X/Y (m) · '+fmt(t.x)+' / '+fmt(t.y),controls).style.display='block';
 });
 make("div",shift138(totals),controls).dataset.shift="138";
 const info=make('div',describe139(totals).join('\n'),controls);
 info.style.cssText='white-space:pre-line;color:#8ceaff';info.dataset.ecc='139';
}

function shift138(totals){
 if(!totals.every(t=>t.ok&&t.force>0&&[t.x,t.y].every(Number.isFinite)))
  return 'Bileşke konum farkı hesaplanamadı.';
 const [g,q]=totals,dx=q.x-g.x,dy=q.y-g.y;
 const f=v=>v.toFixed(5)==='-0.00000'?'0.00000':v.toFixed(5);
 return 'Bileşke konum farkı G → G+Q (m) · ΔX '+f(dx)+' · ΔY '+f(dy)+' · Uzaklık '+f(Math.hypot(dx,dy));
}

function area139(ring){
 if(!Array.isArray(ring)||ring.length<3||ring.some(p=>!Array.isArray(p)||!Number.isFinite(p[0])||!Number.isFinite(p[1])))
  throw Error('Radye sınırı eksik.');
 const [ox,oy]=ring[0];
 let twice=0,sx=0,sy=0;
 for(let i=1;i<ring.length-1;i++){
  const a=ring[i][0]-ox,b=ring[i][1]-oy,c=ring[i+1][0]-ox,d=ring[i+1][1]-oy;
  const w=a*d-b*c;
  twice+=w;sx+=(a+c)*w;sy+=(b+d)*w;
 }
 const area=Math.abs(twice)/2,x=ox+sx/(3*twice),y=oy+sy/(3*twice);
 if(area<=1e-10||![area,x,y].every(Number.isFinite))throw Error('Radye alanı geçersiz.');
 return {area,x,y};
}

function ecc139(foundations,contacts,t){
 const ids=new Set(contacts.map(c=>c.element));
 const refs=foundations.filter(f=>ids.has(f.element));
 if(ids.size!==1||refs.length!==1||refs[0].holes?.length||refs[0].openings?.length)
  return {...t,reason139:'Tek ve boşluksuz radye gerekli.'};
 const raft=refs[0],center=area139(raft.ring.map(([x,y])=>[x/100,y/100]));
 if(Math.abs(center.area-t.area)>1e-6*Math.max(1,center.area))
  return {...t,reason139:'Radye ve yay alanları uyuşmuyor.'};
 const result={...t,center,raft:raft.element};
 if(!t.ok||!(t.force>0)||![t.x,t.y].every(Number.isFinite))
  return {...result,reason139:'Dengeli ve pozitif tepki gerekli.'};
 const ex=t.x-center.x,ey=t.y-center.y;
 return {...result,ex,ey,e:Math.hypot(ex,ey)};
}

function describe139(totals){
 const f=v=>v.toFixed(5).replace(/^-0\.00000$/,'0.00000');
 const c=totals[0].center;
 const lines=c?['○ Radye alan merkezi · '+totals[0].raft+' · X/Y (m) '+f(c.x)+' / '+f(c.y),
  'Dışmerkezlik = bileşke konumu − alan merkezi']:['Radye alan merkezi hesaplanamadı.'];
 totals.forEach((t,i)=>lines.push((i?'G+Q':'G')+' · '+(Number.isFinite(t.e)?
  'ex '+f(t.ex)+' m · ey '+f(t.ey)+' m · e '+f(t.e)+' m':t.reason139||'Dışmerkezlik hesaplanamadı.')));
 return lines;
}

function mom140(t,contacts){
 const {x,y}=t.center;
 if(!contacts.length||![x,y,t.force,t.ex,t.ey].every(Number.isFinite))throw Error('Moment girdisi eksik.');
 const mx=t.ey*t.force,my=-t.ex*t.force;
 let sumX=0,sumY=0,force=0,scale=1;
 for(const c of contacts){
  if(![c.x,c.y,c.reactionKN].every(Number.isFinite)||c.reactionKN<0)throw Error('Yay momenti geçersiz.');
  const a=(c.y-y)*c.reactionKN,b=-(c.x-x)*c.reactionKN;
  sumX+=a;sumY+=b;force+=c.reactionKN;scale+=Math.abs(a)+Math.abs(b);
 }
 if(![mx,my,sumX,sumY,force,scale].every(Number.isFinite))throw Error('Moment toplamı geçersiz.');
 const tol=1e-9*scale;
 const ok=t.ok===true&&t.force>0&&Math.abs(force-t.force)<=1e-9*Math.max(1,force)&&
  Math.abs(sumX-mx)<=tol&&Math.abs(sumY-my)<=tol;
 return {mx,my,sumX,sumY,tol,ok};
}

function audit140(model,r){
 const t=ecc139(model.mesh89.d61.foundations,r.contacts,balance137(r.contacts,r.vertical137));
 if(!Number.isFinite(t.e))return t;
 const m=mom140(t,r.contacts),{x,y}=t.center;
 const nodes=new Map(model.system90.shellNodes.map(n=>[n.dofs[2],n.xyzM]));
 const z=nodes.get(r.contacts[0].dof)?.[2];
 if(!Number.isFinite(z)||r.contacts.some(c=>{
  const p=nodes.get(c.dof);
  return !p||Math.hypot(p[0]-c.x,p[1]-c.y,p[2]-z)>1e-8;
 }))return {...t,momentError:'Yay kotu veya konumu doğrulanamadı.'};
 const axes=[0,1].map(i=>{
  const [load,springs,constraints]=r.actions140.map(({force:f,moment:v})=>
   i===0?v[0]-y*f[2]+z*f[1]:v[1]+x*f[2]-z*f[0]);
  const residual=load+springs+constraints;
  const tol=1e-6*Math.max(1,Math.abs(load),Math.abs(springs),Math.abs(constraints));
  if(![load,springs,constraints,residual,tol].every(Number.isFinite))throw Error('Moment dengesi geçersiz.');
  return {load,springs,constraints,residual,tol,ok:Math.abs(residual)<=tol};
 });
 return {...t,moment140:{...m,z,axes,ok:m.ok&&axes.every(a=>a.ok),realDesignAllowed:false}};
}

function describe140(totals){
 const f=v=>String(Number(v.toPrecision(7)));
 const lines=['','Radye alan merkezinde momentler (kN·m)',
  'Düşey zemin tepkisi R · Mx = ey × R · My = −ex × R'];
 totals.forEach((t,i)=>{
  const m=t.moment140,label=i?'G+Q':'G';
  if(!m){lines.push(label+' · Kontrol yapılamadı · '+(t.momentError||t.reason139||'Veri eksik'));return}
  lines.push('',label+' · Referans Z = '+f(m.z)+' m · '+(m.ok?'Moment dengesi sağlandı':'MOMENT DENGESİ HATASI'));
  m.axes.forEach((a,j)=>{
   const v=j?m.my:m.mx,sum=j?m.sumY:m.sumX;
   lines.push((j?'My':'Mx')+' · Bileşke '+f(v)+' · Yay toplamı '+f(sum),
    'Fark '+f(v-sum)+' · Tolerans '+f(m.tol),
    'Yük '+f(a.load)+' · Tüm yaylar '+f(a.springs)+' · Kısıt '+f(a.constraints),
    'Genel kalıntı '+f(a.residual)+' · Tolerans '+f(a.tol));
  });
 });
 return lines;
}

function group141(rows,{x,y}){
 if(!rows.length||![x,y].every(Number.isFinite))throw Error('Temas referansı eksik.');
 const groups=Object.fromEntries(['opened','closed','compressed','open'].map(k=>[k,{count:0,area:0,force:0,mx:0,my:0}]));
 const ids=new Set();
 for(const {dof,g,q} of rows){
  if(!Number.isSafeInteger(dof)||dof<=0||ids.has(dof)||!['x','y','area'].every(k=>Number.isFinite(g[k])&&g[k]===q[k])||
   !(g.area>0)||[g,q].some(c=>!Number.isFinite(c.reactionKN)||c.reactionKN<0||c.state!==(c.reactionKN>0?'COMPRESSION':'OPEN')))
   throw Error('Yay kimliği, konumu veya tepkisi uyuşmuyor.');
  ids.add(dof);
  const before=g.state==='COMPRESSION',after=q.state==='COMPRESSION';
  const item=groups[before?(after?'compressed':'opened'):(after?'closed':'open')];
  const delta=q.reactionKN-g.reactionKN;
  item.count++;
  item.area+=(Number(after)-Number(before))*g.area;
  item.force+=delta;
  item.mx+=(g.y-y)*delta;
  item.my-=(g.x-x)*delta;
  if(!Object.values(item).every(Number.isFinite))throw Error('Temas toplamı geçersiz.');
 }
 return groups;
}

function compare141(rows,totals){
 const [a,b]=totals;
 if(totals.length!==2||!totals.every(t=>t.ok&&t.moment140?.ok&&t.center)||
    !a.raft||a.raft!==b.raft||a.center.x!==b.center.x||a.center.y!==b.center.y||
    a.moment140.z!==b.moment140.z||rows.some(r=>r.g.element!==a.raft||r.q.element!==a.raft))
  throw Error('Ortak radye referansı veya denge doğrulanamadı.');
 const groups=group141(rows,a.center);
 const diff={area:b.active-a.active,force:b.force-a.force,mx:b.moment140.mx-a.moment140.mx,my:b.moment140.my-a.moment140.my};
 const errors={};
 for(const k of Object.keys(diff)){
  const values=Object.values(groups).map(t=>t[k]);
  const scale=k==='area'?a.area:k==='force'?a.force+b.force:0;
  const tol=k==='mx'||k==='my'?a.moment140.tol+b.moment140.tol:1e-9*Math.max(1,scale);
  const err=values.reduce((s,v)=>s+v,0)-diff[k];
  if(!Number.isFinite(err)||!Number.isFinite(tol)||Math.abs(err)>tol)
   throw Error('Temas grupları ile çözüm farkı uyuşmuyor.');
  errors[k]=err;
 }
 return {groups,diff,errors,realDesignAllowed:false};
}

function describe141(rows,totals){
 const title='Temas ve moment farkları · (G+Q) − G';
 try{
  const {groups,diff}=compare141(rows,totals);
  const fmt=v=>(Math.abs(v)<0.0005?0:v).toFixed(3);
  const line=(name,t)=>[name,t.count??rows.length,...[t.area,t.force,t.mx,t.my].map(fmt)].join(' | ');
  return [title,'Durum | Yay | ΔA (m²) | ΔR (kN) | ΔMx (kN·m) | ΔMy (kN·m)',
   line('Açılan',groups.opened),line('Basınca geçen',groups.closed),
   line('Basınçta kalan',groups.compressed),line('Açık kalan',groups.open),line('Toplam fark',diff),
   'Düşey yayların ortak merkeze göre işaretli değişimi. Bağımsız Q çözümü değildir.'];
 }catch(e){return [title,'Karşılaştırma yapılamadı. '+e.message];}
}

function filter142(points,key){
 if(key==='all')return points;
 if(key==='changed')return points.filter(p=>p.kind==='opened'||p.kind==='closed');
 if(!['opened','closed','compressed','open'].includes(key))throw Error('Geçersiz temas grubu.');
 return points.filter(p=>p.kind===key);
}

function subtotal142(visible,center){
 if(!visible.length)return '0 yay · Seçilen grupta veri yok.';
 const groups=Object.values(group141(visible.map(p=>p.row),center));
 const sum=k=>{
  const v=groups.reduce((s,g)=>s+g[k],0);
  return (Math.abs(v)<0.0005?0:v).toFixed(3);
 };
 return ['Seçim · '+visible.length+' yay · (G+Q) − G',
  'ΔA '+sum('area')+' m² · ΔR '+sum('force')+' kN',
  'ΔMx '+sum('mx')+' kN·m',
  'ΔMy '+sum('my')+' kN·m'].join('\n');
}

function rows143(visible,center){
 const ids=new Set();
 if(!visible.length)throw Error('Seçim boş.');
 return visible.map(({dof,kind,row})=>{
  const item=group141([row],center)[kind];
  if(dof!==row.dof||ids.has(dof)||item?.count!==1)throw Error('Yay seçimi tutarsız.');
  ids.add(dof);
  const {area,force,mx,my}=item;
  return {dof,area,force,mx,my};
 });
}

function selection143(visible,totals,label,colors){
 const {center,raft}=totals[0];
 const values=rows143(visible,center);
 const lines=['MiniCad · '+M.title+' · '+raft,'Temel teması · '+label,
  'Etkin kesit · Ön inceleme · Taşıma gücü kontrolü değildir.',
  'Merkez X/Y (m) '+center.x+' / '+center.y,
  subtotal142(visible,center),
  'Düşey serbestlik\tDurum\tX (m)\tY (m)\tG (kN)\tG+Q (kN)\tΔA (m²)\tΔR (kN)\tΔMx (kN·m)\tΔMy (kN·m)'];
 values.forEach(({dof,area,force,mx,my},i)=>{
  const {kind,row:{g,q}}=visible[i];
  lines.push([dof,colors[kind][1],g.x,g.y,g.reactionKN,q.reactionKN,area,force,mx,my].join('\t'));
 });
 return lines.join('\n');
}

function ends144(g,q){
 const vector=v=>v?.length===3&&Array.from(v).every(Number.isFinite);
 if(!g||!q||g.id==null||['id','type','label','name'].some(k=>g[k]!==q[k])||
    [g,q].some(f=>!vector(f.start80)||!vector(f.end80)||f.axes?.length!==3||
     !Array.from(f.axes).every(vector)||f.localEndForces?.length!==12||
     !Array.from(f.localEndForces).every(Number.isFinite))||
    ['start80','end80','axes'].some(k=>JSON.stringify(g[k])!==JSON.stringify(q[k])))
  throw Error('Eleman, uçlar veya yerel eksenler eşleşmedi.');
 return Array.from(g.localEndForces,(v,i)=>{
  const sign=i<6?-1:1,a=sign*v,b=sign*q.localEndForces[i];
  if(!Number.isFinite(b-a))throw Error('Uç farkı geçersiz.');
  return {g:a||0,q:b||0,delta:(b-a)||0};
 });
}

function pair144(res,other,load,f){
 const match=other.frames.filter(x=>x.id===f.id);
 if(!['G','G+Q'].includes(load)||res.signature!==other.signature||
    res.frames.filter(x=>x.id===f.id).length!==1||!res.frames.includes(f)||match.length!==1||
    ['from','to','element'].some(k=>match[0][k]!==f[k]))
  throw Error('Çubuk ve düğüm kimlikleri uyuşmuyor.');
 return load==='G'?ends144(f,match[0]):ends144(match[0],f);
}

function report144(f,values){
 const lines=['MiniCad · '+M.title,[f.label,f.type,f.name,f.element,f.id].join(' · '),
  'Etkin kesit · Yerel eksenler · Ön inceleme',
  'Δ = (G+Q) − G. Bağımsız Q çözümü veya tasarım zarfı değildir.',
  'Başlangıçta düğüm kuvvetinin tersi, bitişte aynı işaret kullanılır.'];
 const fmt=x=>(Math.abs(x)<0.00005?0:x).toFixed(4);
 f.axes.forEach((v,i)=>lines.push('xyz'[i]+' ('+v.map(fmt).join(', ')+')'));
 for(const [i,end] of ['Başlangıç','Bitiş'].entries()){
  lines.push('',end+' · '+(i?f.to:f.from)+' · XYZ (m) '+(i?f.end80:f.start80).join(', '));
  lines.push('Bileşen | G | G+Q | Δ');
  recovery62mKeys.forEach((key,j)=>{
   const {g,q,delta}=values[6*i+j];
   lines.push([key+(j<3?' (kN)':' (kN·m)'),fmt(g),fmt(q),fmt(delta)].join(' | '));
  });
 }
 return lines.join('\n');
}

function nodes145(f,stations){
 if(f.from===f.to)throw Error('Uç kimlikleri aynı.');
 return [f.from,f.to].map((id,i)=>{
  const a=stations.filter(s=>s.id===id);
  const v=i?f.end80:f.start80;
  if(id==null||a.length!==1||a[0].xyzM?.length!==3||v?.length!==3||
     !Array.from(v).every((x,j)=>Number.isFinite(x)&&x===a[0].xyzM[j]))
   throw Error('Analiz düğümü eşleşmedi.');
  return [v[0]*100,v[1]*100];
 });
}

function openPlan145(plan){
 const scroll=mgr.scrollTop;
 clearGesture();clearReviewFocus();pointers.clear();
 fi=plan.floor;tool='Seç';view='form';
 selected=pending=axisSel=outlineDraft=obDraft=null;slabDraft=[];
 document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===view));
 $('sceneControls').hidden=true;mgr.hidden=true;$('report').hidden=true;
 setup();fit();
 const box=make('div',undefined,$('panel'));
 return {box,scroll};
}

function focus145(f,model,host,current,load,soil,peak,initial){
 if(!current())throw Error('Model değişti. Yeniden çözün.');
 const stations=model.system90.stations;
 const ends=nodes145(f,stations);
 const refs=amBuild().elements.filter(e=>e.key===f.element);
 const ref=refs[0],obj=M.floors[ref?.floor]?.e[ref?.sourceIndex];
 if(refs.length!==1||!obj||obj.id!==ref.id||obj.type!==f.type||
    stations.some(n=>(n.id===f.from||n.id===f.to)&&n.element!==f.element))
  throw Error('Çubuk kat veya düğümle eşleşmedi.');
 let values,warning;
 if(!peak)try{values=soil.ends(f)}catch(e){warning=e.message}
 if(peak?.both)for(const p of peak.both){
  nodes145(p.f,stations);
  if(p.f.element!==f.element||stations.some(n=>(n.id===p.f.from||n.id===p.f.to)&&n.element!==f.element))
   throw Error('Kritik kesit düğümü eşleşmedi.');
 }
 const plan={floor:ref.floor};
 const {box,scroll}=openPlan145(plan);
 const state=focusState125={plan,box,model:M,snapshot:JSON.stringify(M),ends,host,ends185:!!initial?.span190};
 const caption146=make('strong',[F().name,f.name,f.id,load].join(' · '),box);
 if(peak?.both){
  state.both150=peak.both;
  box.dataset.dual150='true';
  make('style','#tools,#propertyTitle,#panel > :not([data-dual150]){display:none!important} #panel [data-dual150]{max-height:32vh;overflow:auto;width:100%}',box);
  caption146.textContent=[F().name,f.name,peak.side==='min'?'En küçük':'En büyük',peak.key].join(' · ');
  for(const [i,p] of peak.both.entries()){
   const row=p.pair.values[metrics80.indexOf(p.key)];
   const detail=make('div',p.name+' · '+p.f.id+' · Kiriş başlangıcından '+p.distance.toFixed(4)+' m\n'+
    'G '+row.g.toFixed(4)+' · G+Q '+row.q.toFixed(4)+' '+p.unit,box);
   detail.dataset.location150=p.name;
   detail.style.cssText='white-space:pre-line;font-size:13px;line-height:1.45;color:'+(i?'#ffd477':'#66ffe0');
  }
 }else if(peak){
  state.peak147=peak;
  const summary=make('div',peak.text,box);
  if(initial?.span190)make("small","Global XYZ (m) · "+peak.xyz.map(v=>v.toFixed(4)).join(" · "),box).dataset.xyz190="";
  summary.style.cssText='white-space:pre-line;color:#ffdf78';
 }else{
 const pick=select112(box,'Gösterilen uç',['İki uç','Başlangıç','Bitiş']);
 const component=select112(box,'Yerel uç bileşeni',['Sadece A/B',...recovery62mKeys]);
 const source=select112(box,'Plandaki yük',['G','G+Q','Δ = (G+Q) − G']);
 source.selectedIndex=load==='G'?0:1;
 source.disabled=true;
 if(!values){component.disabled=true;make('div','Karşılaştırma yok. '+warning,box)}
 const result=make('div',undefined,box);
 result.setAttribute('aria-live','polite');
 result.style.cssText='white-space:pre-line;font-size:13px;font-variant-numeric:tabular-nums';
 pick.onchange=component.onchange=source.onchange=()=>{
  if(state!==focusState125)return;
  state.pick=pick.selectedIndex;
  source.disabled=!values||component.selectedIndex===0;
  caption146.textContent=[F().name,f.name,f.id,source.disabled?load:source.value].join(' · ');
  state.values146=source.disabled?null:values146(values,component.selectedIndex-1,['g','q','delta'][source.selectedIndex]);
  result.textContent=state.values146?state.values146.filter((_,i)=>!state.pick||state.pick===i+1).join('\n'):'';
  render();
 };
 if(initial){
  pick.selectedIndex=initial.pick;
  component.selectedIndex=initial.component;
  component.onchange();
 }
 for(const [i,v] of [f.start80,f.end80].entries()){
  const label=make('div',(i?'B · Bitiş · '+f.to:'A · Başlangıç · '+f.from)+' · Z '+v[2].toFixed(3)+' m',box);
  label.style.color=i?'#ffd477':'#66ffe0';
 }
 }
 const close=back=>{
  if(focusState125!==state)return;
  focusState125=null;box.remove();
  if(state.both150||peak?.detail154)resize();
  if(back){
   mgr.hidden=false;
   if(host.isConnected&&M===state.model&&JSON.stringify(M)===state.snapshot&&current()){mgr.scrollTop=scroll;state.restore153?.()}
   else{mgr.hidden=true;msg('Sonuç güncel değil. Analizi yenileyin.')}
  }
  render();
 };
 make('button','Sonuca dön',box).onclick=()=>close(true);
 make('button','Vurguyu kaldır',box).onclick=()=>close(false);
 if(peak?.detail154)panel154(box,peak,state,current);
 if(peak?.both||peak?.detail154)resize();
 frame160(state);
 msg(peak?.both?'Turkuaz G · Sarı G+Q':peak?'Sarı işaret · Kritik kesit':'A başlangıç · B bitiş');
 render();
}

function drawEnds145(s){
 if(s.both150)return draw150(s.both150);
 const points=s.ends.map(xy);
 const colors=['#66ffe0','#ffd477'];
 line(points[0],points[1],'#fff',3,[6,4]);
 ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 if(s.peak147){
  const {xyz,label,distance}=s.peak147;
  const [x,y]=xy([xyz[0]*100,xyz[1]*100]);
  if(x<0||x>W||y<0||y>H)return;
  const text=label+' · '+distance.toFixed(4)+' m';
  ctx.font='bold 12px sans-serif';
  const half=Math.min(W/2-4,ctx.measureText(text).width/2+9);
  const tx=Math.max(half+4,Math.min(W-half-4,x)),ty=y>46?y-30:y+30;
  line([x,y],[tx,ty],'#ffe077',2);
  ctx.fillStyle='#ffe077';ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#102431';ctx.stroke();
  ctx.fillRect(tx-half,ty-12,half*2,24);
  ctx.fillStyle='#102431';ctx.fillText(text,tx,ty,Math.max(1,half*2-10));
  return;
 }
 points.forEach(([x,y],i)=>{
  if(s.pick&&s.pick!==i+1)return;
  const dx=i?20:-20,dy=i?21:-21;
  const tx=Math.max(13,Math.min(W-13,x+dx)),ty=Math.max(13,Math.min(H-13,y+dy));
  const c=colors[i];
  if(!s.values146)line([x,y],[tx,ty],c,2);
  ctx.strokeStyle=c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,i?9:5,0,2*Math.PI);ctx.stroke();
  if(s.values146)return;
  ctx.fillStyle='#102431';ctx.fillRect(tx-11,ty-11,22,22);ctx.strokeRect(tx-11,ty-11,22,22);
  ctx.fillStyle=c;ctx.fillText(i?'B':'A',tx,ty);
 });
 if(s.values146){
  ctx.font='bold 12px sans-serif';
  const labels=layout146(points,s.values146.map(t=>ctx.measureText(t).width),W,H,s.pick);
  for(const b of labels)line([b.cx,b.cy],[b.x,b.y],colors[b.i],1.5);
  for(const {i,x,y,half} of labels){
   ctx.fillStyle='#102431';ctx.fillRect(x-half,y-11,half*2,22);
   ctx.lineWidth=1.5;ctx.strokeStyle=colors[i];ctx.strokeRect(x-half,y-11,half*2,22);
   ctx.fillStyle=colors[i];ctx.fillText(s.values146[i],x,y,half*2-10);
  }
 }
}

function values146(values,j,key){
 if(values?.length!==12||!Number.isInteger(j)||j<0||j>=6||!['g','q','delta'].includes(key))
  throw Error('Uç kuvveti seçimi geçersiz.');
 return ['A','B'].map((name,i)=>{
  const v=values[6*i+j]?.[key];
  if(!Number.isFinite(v))throw Error('Uç kuvveti eksik.');
  return name+' · '+recovery62mKeys[j]+' '+(Math.abs(v)<0.00005?0:v).toFixed(4)+(j<3?' kN':' kN·m');
 });
}

// Canvas coordinates in CSS pixels. Keep both labels apart at shared nodes.
function layout146(points,widths,w,h,pick){
 const boxes=[];
 for(const [i,[cx,cy]] of points.entries()){
  if((pick&&pick!==i+1)||cx<0||cx>w||cy<0||cy>h||w<60||h<30)continue;
  const half=Math.min(w/2-4,widths[i]/2+8);
  const x=Math.max(half+4,Math.min(w-half-4,cx));
  const sign=i?1:-1;
  for(const dy of [sign*32,-sign*32,sign*62,-sign*62,sign*92,-sign*92]){
   const y=cy+dy;
   if(y<14||y>h-14||boxes.some(b=>Math.abs(b.y-y)<27&&Math.abs(b.x-x)<half+b.half+4))continue;
   if(points.some(([a,b])=>Math.abs(a-x)<half+10&&Math.abs(b-y)<23))continue;
   boxes.push({i,cx,cy,x,y,half});break;
  }
 }
 return boxes;
}

function peak147(chain,key,side){
 if(!['My','Mz','Vy','Vz'].includes(key)||!['min','max'].includes(side)||
    !chain.parts.length||chain.joints.some((_,i)=>!joint120(chain,i).ok))
  throw Error('Kiriş seçimi veya ara düğüm dengesi geçersiz.');
 const k=metrics80.indexOf(key);
 let best;
 for(const {f,offset,critical} of chain.parts){
  const {x,values}=critical[key][side],value=values[k];
  if(![offset,x,value,f.lengthM].every(Number.isFinite)||x<0||x>f.lengthM)
   throw Error('Kritik kesit parça dışında.');
  if(!best||(side==='min'?value<best.value:value>best.value))
   best={f,x,distance:offset+x,value};
 }
 const s=section119(best.f,best.x);
 if(s.values[k]!==best.value)throw Error('Kesit değeri eşleşmedi.');
 return {...best,xyz:s.xyz};
}

function panel147(box,select,frames,model,current,load,soil){
 const area=make('div',undefined,box);
 area.style.cssText='background:#132939;padding:10px;white-space:pre-line;line-height:1.55';
 make('strong','Bütün kiriş · '+load,area);
 const side=select112(area,'Kritik değer',['En büyük','En küçük']);
 const summary=make('div',undefined,area);
 summary.dataset.peak147='summary';
 const locate=make('button','Kritik kesiti planda göster',area);
 locate.onclick=()=>{
  if(!locate.isConnected)return;
  try{
   const peak=read();
   focus145(peak.f,model,locate,current,load,null,peak);
  }catch(e){summary.textContent=e.message;both.disabled=locate.disabled=true}
 };
 function read(){
  if(!current())throw Error('Analizi yenileyin.');
  const key=select.value;
  const peak=peak147(chain120(frames),key,side.selectedIndex?'min':'max');
  const unit=key.startsWith('M')?'kN·m':'kN';
  const label=key+' '+peak.value.toFixed(4)+' '+unit;
  const text=[side.value+' · '+label,'Kiriş başlangıcından '+peak.distance.toFixed(4)+' m',
    peak.f.id+' · Parça başlangıcından '+peak.x.toFixed(4)+' m'].join('\n');
  return {...peak,label,text,key,side:side.selectedIndex?'min':'max'};
 }
 const snapshot=JSON.stringify(M);
 const both=make('button','G ve G+Q konumlarını birlikte göster',area);
 const status=make('small',undefined,area);
 both.onclick=()=>{
  if(!both.isConnected)return;
  try{
   if(JSON.stringify(M)!==snapshot)throw Error('Model değişti. Analizi yenileyin.');
   const peak=read();
   peak.both=soil.peaks(peak);
   focus145(peak.f,model,both,current,load,null,peak);
  }catch(e){status.textContent=e.message}
 };
 const clearBeam=review131(area,()=>{
  clearBoth();clearPair();clearReport();
  if(!current()||JSON.stringify(M)!==snapshot)throw Error('Model değişti. Analizi yenileyin.');
  return beam156(frames[0],soil,current,snapshot,model);
 },'beam152');
 const clearBoth=review131(area,()=>{
  clearBeam();clearPair();clearReport();
  if(JSON.stringify(M)!==snapshot)throw Error('Model değişti. Analizi yenileyin.');
  return report151(soil.peaks(read()));
 },'both151');
 const clearPair=review131(area,()=>{
  clearBeam();clearBoth();clearReport();
  if(JSON.stringify(M)!==snapshot)throw Error('Model değişti. Analizi yenileyin.');
  const peak=read();
  return report149(peak,load,soil.section(peak));
 },'section149');
 const clearReport=review131(area,()=>{
  clearBeam();clearBoth();clearPair();
  if(JSON.stringify(M)!==snapshot)throw Error('Model değişti. Analizi yenileyin.');
  return report148(read(),load);
 },'critical');
 function update(){
  clearBeam();clearBoth();clearPair();clearReport();status.textContent='';
  try{summary.textContent=read().text;both.disabled=locate.disabled=false}
  catch(e){summary.textContent=e.message;both.disabled=locate.disabled=true}
 }
 select.addEventListener('change',update);
 side.onchange=update;
 update();
}

function components148(s){
 for(const [a,n] of [[s.values,6],[s.global,6],[s.xyz,3]]){
  if(a?.length!==n||!Array.from(a).every(Number.isFinite))throw Error('Kritik kesit verisi eksik.');
 }
 const globalKeys=['Fx','Fy','Fz','Mx','My','Mz'];
 return metrics80.map((key,i)=>[key,s.values[i].toFixed(4),globalKeys[i],
  s.global[i].toFixed(4),i<3?'kN':'kN·m'].join(' | '));
}

function report148(peak,load){
 const {f,x,distance,key,side,value}=peak;
 if(!['G','G+Q'].includes(load)||!['My','Mz','Vy','Vz'].includes(key)||
    !['min','max'].includes(side)||!Number.isFinite(distance)||distance<x)
  throw Error('Kesit seçimi geçersiz.');
 const s=section119(f,x);
 if(s.values[metrics80.indexOf(key)]!==value)throw Error('Kritik değer değişti.');
 const vec=v=>v.map(n=>n.toFixed(4)).join(' / ');
 return ['MiniCad · '+M.title+' · Kritik kesit · Ön inceleme',
  [f.label,f.name,f.element,f.id,f.from+' → '+f.to].join(' · '),
  'Etkin kesit · '+load+' · Bütün kiriş',peak.text,
  'X / Y / Z (m) · '+vec(s.xyz),
  'Yerel eksenlerin global yönleri',
  ...f.axes.map((a,i)=>'xyz'[i]+' · '+vec(a)),
  'Aynı kesit merkezi ve yüzü · İşaretli değerler',
  'Yerel | Değer | Global | Değer | Birim',...components148(s),
  'Parçalarda düzgün yayılı yük. Eşit uç değerlerinde bir konum gösterilir.',
  'Tasarım zarfı veya uygunluk raporu değildir.'].join('\n');
}

function delta149(g,q){
 if(g.xyz?.length!==3||q.xyz?.length!==3||
    !Array.from(g.xyz).every((x,i)=>Number.isFinite(x)&&x===q.xyz[i]))
  throw Error('Kesit koordinatları eşleşmedi.');
 function compare(k){
  if(g[k]?.length!==6||q[k]?.length!==6)throw Error('Altı kesit bileşeni gerekli.');
  return Array.from(g[k],(a,i)=>{
   const b=q[k][i],delta=b-a;
   if(![a,b,delta].every(Number.isFinite))throw Error('Kesit farkı geçersiz.');
   return {g:a,q:b,delta};
  });
 }
 return {values:compare('values'),global:compare('global'),realDesignAllowed:false};
}

function pair149(res,other,load,peak){
 const {f,x,distance}=peak;
 pair144(res,other,load,f);
 const chain=r=>chain120(r.frames.filter(t=>t.element===f.element));
 const a=chain(res),b=chain(other);
 if(a.parts.length!==b.parts.length||a.parts.some(({f:t,offset},i)=>{
  const u=b.parts[i].f;
  return offset!==b.parts[i].offset||['id','from','to','lengthM'].some(k=>t[k]!==u[k]);
 })||[a,b].some(c=>c.joints.some((_,i)=>!joint120(c,i).ok)))
  throw Error('Kiriş parçaları veya düğüm dengesi uyuşmuyor.');
 const i=a.parts.findIndex(p=>p.f===f);
 if(i<0||a.parts[i].offset+x!==distance)throw Error('Kiriş mesafesi uyuşmuyor.');
 const first=section119(f,x),second=section119(b.parts[i].f,x);
 return load==='G'?delta149(first,second):delta149(second,first);
}

function report149(peak,load,pair){
 const lines=[report148(peak,load),'','Aynı kesitte G ve G+Q · Konumu belirleyen yük '+load,
  'Δ = (G+Q) − G. Bağımsız Q çözümü değildir. Fark yuvarlama öncesi hesaplanır.'];
 const fmt=v=>(Math.abs(v)<0.00005?0:v).toFixed(4);
 for(const [title,rows,keys] of [['Yerel',pair.values,metrics80],['Global',pair.global,['Fx','Fy','Fz','Mx','My','Mz']]]){
  lines.push(title+' | G | G+Q | Δ | Birim');
  rows.forEach(({g,q,delta},i)=>lines.push([keys[i],fmt(g),fmt(q),fmt(delta),i<3?'kN':'kN·m'].join(' | ')));
 }
 return lines.join('\n');
}

function peaks150(res,other,load,selection){
 const {key,side}=selection;
 const [g,q]=load==='G'?[res,other]:[other,res];
 if(!['G','G+Q'].includes(load))throw Error('Yük seçimi geçersiz.');
 return [[g,q,'G','g'],[q,g,'G+Q','q']].map(([a,b,name,col])=>{
  const chain=chain120(a.frames.filter(t=>t.element===selection.f.element));
  const peak=peak147(chain,key,side);
  const pair=pair149(a,b,name,peak);
  const row=pair.values[metrics80.indexOf(key)];
  if(row[col]!==peak.value)throw Error('Kesit ve karşılaştırma farklı.');
  const unit=key.startsWith('M')?'kN·m':'kN';
  const label=name+' · '+key+' '+peak.value.toFixed(4)+' '+unit;
  return {...peak,name,key,side,label,pair,unit};
 });
}

function draw150(peaks){
 const points=peaks.map(p=>xy([100*p.xyz[0],100*p.xyz[1]]));
 const colors=['#66ffe0','#ffd477'];
 ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 const labels=layout146(points,peaks.map(p=>ctx.measureText(p.label).width+16),W,H,0);
 for(const b of labels)line([b.cx,b.cy],[b.x,b.y],colors[b.i],2);
 points.forEach(([x,y],i)=>{
  ctx.beginPath();ctx.arc(x,y,i?10:5,0,2*Math.PI);
  ctx.lineWidth=3;ctx.strokeStyle=colors[i];ctx.stroke();
 });
 for(const {x,y,i,half} of labels){
  ctx.fillStyle='#102431';ctx.fillRect(x-half,y-11,2*half,22);
  ctx.lineWidth=1.5;ctx.strokeStyle=colors[i];ctx.strokeRect(x-half,y-11,2*half,22);
  ctx.fillStyle=colors[i];ctx.fillText(peaks[i].label,x,y,2*half-10);
 }
}

function same151(peaks){
 const [a,b]=peaks;
 if(peaks.length!==2||a.name!=='G'||b.name!=='G+Q'||a.key!==b.key||a.side!==b.side||
    !['My','Mz','Vy','Vz'].includes(a.key)||!['min','max'].includes(a.side)||
    a.f.element==null||a.f.element!==b.f.element||
    peaks.some(p=>p.f.id==null||![p.distance,p.x].every(Number.isFinite)||p.x<0||p.distance<p.x))
  throw Error('Kritik kesitler aynı kiriş ve seçimle eşleşmedi.');
 return a.f.id===b.f.id&&a.distance===b.distance&&a.x===b.x;
}

function report151(peaks){
 const same=same151(peaks),[g,q]=peaks;
 const side=g.side==='min'?'En küçük':'En büyük';
 const note=same?'İki yükte aynı parça ve kesit.':
  g.distance===q.distance?'Aynı kiriş mesafesinde farklı parça kesitleri.':'İki yükte farklı kritik konumlar.';
 const lines=['MiniCad · İki kritik kesit · Ön inceleme',
  [M.title,g.f.label,g.f.name,g.f.element].join(' · '),side+' · '+g.key+' · '+g.unit,
  'Mesafe kiriş başlangıcından ölçülür.',note,
  'Konumu belirleyen yük | Parça | Mesafe (m) | G | G+Q | Δ'];
 const sections=[];
 for(const p of peaks){
  const row=p.pair.values[metrics80.indexOf(p.key)];
  if(row[p.name==='G'?'g':'q']!==p.value)throw Error('Kritik değer uyuşmuyor.');
  const fmt=v=>(Math.abs(v)<0.00005?0:v).toFixed(4);
  lines.push([p.name,p.f.id,p.distance.toFixed(4),fmt(row.g),fmt(row.q),fmt(row.delta)].join(' | '));
  const text=[side+' · '+p.key+' '+p.value.toFixed(4)+' '+p.unit,
   'Kiriş başlangıcından '+p.distance.toFixed(4)+' m',
   p.f.id+' · Parça başlangıcından '+p.x.toFixed(4)+' m'].join('\n');
  sections.push('Kritik konum · '+p.name+'\n'+report149({...p,text},p.name,p.pair));
 }
 return [lines.join('\n'),...sections].join('\n\n');
}

function rows152(f,peaks){
 const rows=[];
 for(const key of ['My','Mz','Vy','Vz']){
  const unit=key.startsWith('M')?'kN·m':'kN';
  const low=rows.length;
  for(const side of ['min','max']){
   const pair=peaks({f,key,side});
   same151(pair);
   for(const [i,p] of pair.entries()){
    if(p.key!==key||p.side!==side||p.f.element!==f.element||p.unit!==unit||
       !Number.isFinite(p.value)||(side==='max'&&p.value<rows[low+i].value))
     throw Error('Kiriş sınırları tutarsız.');
    rows.push(p);
   }
  }
 }
 return rows;
}

function summary152(f,peaks){
 const rows=rows152(f,peaks);
 const header=['Yerel','Sınır','Yük','Değer','Birim','Mesafe (m)','Parça','x (m)'];
 const data=rows.map(p=>row153(p).cells);
 const title=['MiniCad · Kiriş kritik değerleri',[M.title,f.label,f.name,f.element].join(' · '),
  'Etkin kesit · Mesafe kiriş başlangıcından, x parça başlangıcından ölçülür.'];
 const note='Her sınır kendi konumunda hesaplanır. Eşit değerlerde bir konum gösterilir. Tasarım zarfı değildir.';
 const text=[...title,...[header,...data].map(r=>r.join(' | ')),note].join('\n');
 return {title,header,data,note,text,rows};
}

function table152(area,{title,header,data,note,locate}){
 const box=make('div',undefined,area);
 box.style.cssText='white-space:normal;overflow-wrap:anywhere;max-width:100%;min-width:0';
 for(const t of title)make('div',t,box);
 make('small','Kesiti kalıp planında görmek için satıra dokunun.',box);
 const wrap=make('div',undefined,box);
 wrap.style.cssText='overflow-x:auto;max-width:100%;margin:8px 0';
 const table=make('table',undefined,wrap);
 table.setAttribute('aria-label','Kiriş kritik değerleri');
 table.style.cssText='white-space:nowrap;font-size:13px;font-variant-numeric:tabular-nums;border-collapse:collapse;width:100%';
 make('style','table[aria-label="Kiriş kritik değerleri"] tr[aria-current] td{background:#24545a!important;box-shadow:inset 0 -2px #79f5d8}',box);
 const head=make('thead',undefined,table),body=make('tbody',undefined,table);
 [header,...data].forEach((row,i)=>{
  const tr=make('tr',undefined,i?body:head);
  if(i){
   tr.style.cursor='pointer';
   tr.onclick=()=>{
    try{
     const left=wrap.scrollLeft;
     locate(i-1,Array.from(tr.cells,c=>c.textContent),tr);
     for(const other of body.rows)other.removeAttribute('aria-current');
     tr.setAttribute('aria-current','true');
     focusState125.restore153=()=>{
      wrap.scrollLeft=left;
      tr.querySelector('button').focus({preventScroll:true});
     };
    }
    catch(e){box.textContent=e.message}
   };
  }
  const bg=i?Math.floor((i-1)/4)%2?'#18364a':'#102839':'#20485a';
  row.forEach((v,j)=>{
   const cell=make(i?'td':'th',v,tr);
   cell.style.cssText='background:'+bg+';padding:7px 6px;text-align:right;color:'+(i&&j===2?(v==='G'?'#66ffe0':'#ffd477'):'#ebffff');
   if(i&&!j){
    cell.textContent='';
    const jump=make('button',v,cell);
    jump.type='button';
    jump.setAttribute('aria-label',row.slice(0,5).join(' ')+' kesitini planda göster');
    jump.style.cssText='padding:4px;min-width:44px;min-height:44px;color:#79f5d8';
    cell.style.padding='2px';
   }
   if(!j){cell.style.position='sticky';cell.style.left='0'}
  });
 });
 make('small',note,box);
 return box;
}

function row153(p,row){
 if(!p||p.xyz?.length!==3||!Array.from(p.xyz).every(Number.isFinite)||
    ![p.distance,p.x,p.value].every(Number.isFinite)||!['min','max'].includes(p.side)||
    !['G','G+Q'].includes(p.name)||p.x<0||p.distance<p.x)
  throw Error('Kesit konumu geçersiz.');
 const cells=[p.key,p.side==='min'?'Min':'Maks',p.name,
  (Math.abs(p.value)<0.00005?0:p.value).toFixed(4),p.unit,p.distance.toFixed(4),String(p.f.id),p.x.toFixed(4)];
 if(row&&(row.length!==8||cells.some((v,i)=>v!==row[i])))throw Error('Satır ve kesit uyuşmuyor.');
 const label=p.key+' '+cells[3]+' '+p.unit;
 return {...p,cells,label,text:cells[1]+' · '+label+'\nKiriş başlangıcından '+cells[5]+' m\n'+cells[6]+' · Parça başlangıcından '+cells[7]+' m'};
}

function matrix154(pair,global){
 const keys=global?['Fx','Fy','Fz','Mx','My','Mz']:metrics80;
 const rows=global?pair.global:pair.values;
 if(rows?.length!==6)throw Error('Altı kesit bileşeni gerekli.');
 const fmt=v=>(Math.abs(v)<0.00005?0:v).toFixed(4);
 return keys.map((key,i)=>{
  const {g,q,delta}=rows[i];
  if(![g,q,delta].every(Number.isFinite)||delta!==q-g)throw Error('Kesit farkı tutarsız.');
  return [key,fmt(g),fmt(q),fmt(delta),i<3?'kN':'kN·m'];
 });
}

function section154(p){
 const s=section119(p.f,p.x);
 const ref=p.name==='G'?'g':p.name==='G+Q'?'q':null;
 if(!ref||s.xyz.some((v,i)=>v!==p.xyz[i])||s.values[metrics80.indexOf(p.key)]!==p.value||
    ['values','global'].some(k=>s[k].some((v,i)=>v!==p.pair[k][i][ref])))
  throw Error('Kesit ve referans yük uyuşmuyor.');
 return [matrix154(p.pair,false),matrix154(p.pair,true)];
}

function panel154(box,peak,state,current){
 box.dataset.section154='true';
 const local=peak.detail154[0];
 const component=select112(box,'Aynı kesitte yerel bileşen',local.map(r=>r[0]));
 component.value=peak.key;
 const comparison=make('div',undefined,box);
 comparison.dataset.compare160='local';
 comparison.setAttribute('role','status');
 comparison.style.cssText='font-size:13px;color:#9bffea;line-height:1.5';
 component.onchange=()=>{
  if(state!==focusState125)return;
  if(!state.host.isConnected||M!==state.model||JSON.stringify(M)!==state.snapshot||!current(state)){
   focusState125=null;box.remove();resize();msg('Sonuç güncel değil. Analizi yenileyin.');return;
  }
  const [key,g,q,d,unit]=local[component.selectedIndex];
  comparison.textContent=key+' ('+unit+') · G '+g+' · G+Q '+q+' · Δ '+d;
  comparison.title='Δ = (G+Q) − G. Kesit konumu sabit kalır.';
 };
 component.onchange();
 make('style','#tools,#propertyTitle,#panel > :not([data-section154]){display:none!important} #panel [data-section154]{width:100%;max-height:44vh;overflow:auto} [data-section154] td,[data-section154] th{padding:5px;text-align:right;white-space:nowrap}',box);
 const details=make('details',undefined,box);
 make('summary','Altı kesit bileşeni · G ve G+Q',details);
 const save=make('button','Kesit raporunu indir (.txt)',details);
 save.type='button';
 const status=make('div',undefined,details);
 status.setAttribute('role','status');
 const axis=select112(details,'Kesit eksenleri',['Yerel','Global']);
 const wrap=make('div',undefined,details);
 wrap.style.overflowX='auto';
 const table=make('table',undefined,wrap);
 table.setAttribute('aria-label','Seçili kesit kuvvetleri');
 table.style.cssText='width:100%;font-size:13px;font-variant-numeric:tabular-nums;border-collapse:collapse';
 make('small','Δ = (G+Q) − G · Fark yuvarlamadan önce hesaplanır.',details);
 function draw(){
  if(state!==focusState125)return;
  if(!state.host.isConnected||M!==state.model||JSON.stringify(M)!==state.snapshot||!current(state)){
   focusState125=null;box.remove();resize();msg('Sonuç güncel değil. Analizi yenileyin.');return;
  }
  table.replaceChildren();
  const head=make('tr',undefined,make('thead',undefined,table));
  for(const k of [axis.value,'G','G+Q','Δ','Birim'])make('th',k,head);
  const body=make('tbody',undefined,table);
  for(const row of peak.detail154[axis.selectedIndex]){
   const tr=make('tr',undefined,body);
   if(!axis.selectedIndex&&row[0]===peak.key)tr.style.background='#275060';
   row.forEach((v,i)=>{
    const td=make('td',v,tr);
    if(i===1||i===2)td.style.color=i===1?'#66ffe0':'#ffd477';
   });
  }
 }
 save.onclick=()=>{
  if(state!==focusState125||!save.isConnected||!details.open)return;
  if(!state.host.isConnected||M!==state.model||JSON.stringify(M)!==state.snapshot||
     !mgr.hidden||view!=='form'||fi!==state.plan.floor||!current(state)){
   focusState125=null;box.remove();resize();msg('Sonuç güncel değil. Analizi yenileyin.');return;
  }
  try{
   const file=export155(peak,source159(state.host,peak));
   const shown=Array.from(table.tBodies[0].rows,r=>Array.from(r.cells,c=>c.textContent));
   if(JSON.stringify(shown)!==JSON.stringify(peak.detail154[axis.selectedIndex]))
    throw Error('Kesit tablosu uyuşmuyor. Analizi yenileyin.');
   const url=URL.createObjectURL(new Blob([file.text],{type:'text/plain;charset=utf-8'}));
   const link=make('a',undefined,details);
   try{link.href=url;link.download=file.filename;link.click()}
   finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
  }catch(e){status.textContent=e.message;save.disabled=true}
 };
 axis.onchange=draw;
 details.ontoggle=()=>{
  if(state!==focusState125)return;
  if(details.open)draw();
  resize();
  frame160(state);
  box.scrollTop=details.open?details.offsetTop-box.offsetTop:0;
 };
}

function name155(p){
 if(!['G','G+Q'].includes(p.name)||!['min','max'].includes(p.side)||
    !['My','Mz','Vy','Vz'].includes(p.key)||!Number.isFinite(p.distance)||p.distance<0)
  throw Error('Kesit kimliği eksik.');
 const clean=v=>String(v??'').normalize('NFC').replace(/[^\p{L}\p{N}_-]+/gu,'_').slice(0,24)||'kesit';
 return ['MiniCad',clean(p.f.label),clean(p.f.name),clean(p.f.id),p.key,p.side,p.name,p.distance.toFixed(4)+'m.txt'].join('-');
}

function export155(peak,cells){
 const p=row153(peak,cells);
 const matrix=section154(p);
 if(JSON.stringify(matrix)!==JSON.stringify(peak.detail154)||p.text!==peak.text)
  throw Error('Kesit raporu güncel değil.');
 return {filename:name155(p),text:report149(p,p.name,p.pair)};
}

function floors156(elements,frames){
 const floors=new Map(),beams=new Map(),ids=new Set();
 for(const e of elements){
  if(e.type!=='Kiriş')continue;
  if(e.key==null||beams.has(e.key)||!Number.isInteger(e.floor)||e.floor<0)
   throw Error('Kiriş veya kat kimliği belirsiz.');
  const item={element:e.key,name:e.name,parts:[]};
  beams.set(e.key,item);
  if(!floors.has(e.floor))floors.set(e.floor,{floor:e.floor,beams:[]});
  floors.get(e.floor).beams.push(item);
 }
 for(const f of frames){
  if(f.type!=='Kiriş')continue;
  const item=beams.get(f.element);
  if(!item||f.id==null||ids.has(f.id)||item.name!==f.name)
   throw Error('Kiriş parçası eşleşmedi.');
  ids.add(f.id);
  item.parts.push(f);
 }
 return [...floors.values()].sort((a,b)=>a.floor-b.floor);
}

function floorRows156(group,key,side,peaks){
 return group.beams.map(beam=>{
  if(!beam.parts.length)return {beam,error:'Eksik · Analiz çubuğu yok.'};
  try{
   const pair=peaks({f:beam.parts[0],key,side});
   same151(pair);
   const records=pair.map(p=>{
    if(p.f.element!==beam.element||!beam.parts.some(t=>t.id===p.f.id)||p.key!==key||p.side!==side)
     throw Error('Kesit ve kiriş uyuşmuyor.');
    return row153(p);
   });
   return {beam,records};
  }catch(e){return {beam,error:'Hesaplanamadı · '+e.message}}
 });
}

function beam156(f,soil,current,snapshot,model){
  const result=summary152(f,soil.peaks);
  result.locate=(index,cells,host)=>{
   if(mgr.hidden||!host.isConnected||JSON.stringify(M)!==snapshot||!current())
    throw Error('Model değişti. Analizi yenileyin.');
   const p=row153(result.rows[index],cells);
   p.detail154=section154(p);
   focus145(p.f,model,host,current,p.name,null,p);
  };
  return result;
}

function panel156(out,frames,model,current,soil){
 const open=make('button','Kat bazında kirişler',out);
 const area=make('section',undefined,out);
 area.dataset.floor156='list';
 const snapshot=JSON.stringify(M);
 const valid=()=>area.isConnected&&JSON.stringify(M)===snapshot&&current();
 open.onclick=()=>{
  if(area.childNodes.length){area.replaceChildren();return}
  try{
   if(!valid())throw Error('Analizi yenileyin.');
   const groups=floors156(amBuild().elements,frames);
   if(!groups.length){make('p','Modelde kiriş yok.',area);return}
   const floor=select112(area,'Kiriş katı',groups.map(g=>(g.floor+1)+' · '+M.floors[g.floor].name+' ('+g.beams.length+')'));
   floor.selectedIndex=Math.max(0,groups.findIndex(g=>g.floor===fi));
   const key=select112(area,'Kat bileşeni',['My','Mz','Vy','Vz']);
   const side=select112(area,'Kat sınırı',['En büyük','En küçük']);
   const list=make('div',undefined,area);
   const draw=()=>{
    list.replaceChildren();
    if(!valid()){area.textContent='Model değişti. Analizi yenileyin.';return}
    const group=groups[floor.selectedIndex];
    const rows=floorRows156(group,key.value,side.selectedIndex?'min':'max',soil.peaks);
    const save=make('button','Kat kirişlerini indir · TXT',list);
    const status=make('p','Tüm bileşenler · Her kiriş için 16 satır',list);
    status.setAttribute('role','status');
    save.disabled=rows.some(r=>r.error);
    if(!save.disabled){
     const summary=make('section',undefined,list);
     make('strong','Kat uç değerleri',summary);
     make('p','Kirişe gitmek için dokunun. Eşitlikte tüm kirişler · ≈ yalnız gösterim için, fark ≤ 10⁻¹² × max(1, |uç değer|) gösterilir.',summary);
     for(const p of limits158(rows.map(r=>r.records))){
      const jump=make('button',line158(p),summary);
      jump.dataset.limit158=p.f.element;
      jump.style.cssText='width:100%;white-space:normal;height:auto;padding:10px;text-align:left;overflow-wrap:anywhere';
      const plan=make('button',p.name+' · Kesiti planda göster',summary);
      plan.dataset.plan159=p.name;
      plan.style.cssText='width:100%;margin:4px 0 12px;min-height:44px';
      plan.onclick=()=>{
       if(!plan.isConnected||mgr.hidden)return;
       if(!valid()){draw();return}
       try{
        const peak=row153(p,source159(jump,p));
        peak.detail154=section154(peak);
        focus145(peak.f,model,jump,current,peak.name,null,peak);
        focusState125.restore153=()=>plan.focus({preventScroll:true});
       }catch(e){status.textContent=e.message}
      };
      jump.onclick=()=>{
       if(!valid()||mgr.hidden||!jump.isConnected){draw();return}
       const card=Array.from(list.querySelectorAll('[data-beam156]')).find(c=>c.dataset.beam156===jump.dataset.limit158);
       if(card){
        card.tabIndex=-1;
        card.focus({preventScroll:true});
        card.scrollIntoView({block:'center'});
       }
      };
     }
    }else make('p','Eksik sonuç nedeniyle kat uç değerleri gösterilemiyor.',list);
    save.onclick=()=>{
     try{
      if(mgr.hidden||!valid()||!save.isConnected||groups[floor.selectedIndex]!==group)
       throw Error('Sonuç güncel değil. Analizi yenileyin.');
      const file=report157(group,soil.peaks);
      const url=URL.createObjectURL(new Blob([file.text],{type:'text/plain;charset=utf-8'}));
      const link=make('a',undefined,list);
      try{link.href=url;link.download=file.filename;link.click()}
      finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
     }catch(e){status.textContent=e.message;save.disabled=true}
    };
    make('p',rows.length+' kiriş · '+rows.filter(r=>r.error).length+' sorunlu · Mesafeler kiriş başlangıcından ölçülür.',list);
    for(const {beam,records,error} of rows){
     const card=make('section',undefined,list);
     card.dataset.beam156=beam.element;
     card.style.cssText='padding:10px;margin:8px 0;background:#102839;border-radius:8px;overflow-wrap:anywhere';
     make('strong',beam.name+' · '+beam.parts.length+' parça',card);
     if(error){make('p',error,card).style.color='#ffad88';continue}
     for(const p of records){
      const line=make('div',p.name+' · '+p.key+' '+p.cells[3]+' '+p.unit+' · '+p.cells[5]+' m · '+p.f.id,card);
      line.dataset.load156=p.name;
      line.style.cssText='font-size:13px;line-height:1.7;font-variant-numeric:tabular-nums;color:'+(p.name==='G'?'#66ffe0':'#ffd477');
     }
     review131(card,()=>{
      if(!valid())throw Error('Analizi yenileyin.');
      return beam156(beam.parts[0],soil,current,snapshot,model);
     },'beam152');
    }
   };
   floor.onchange=key.onchange=side.onchange=draw;
   draw();
  }catch(e){area.textContent=e.message}
 };
}

function sections157(group,summary){
 if(!group?.beams.length)throw Error('Katta kiriş yok.');
 return group.beams.map(({element,name,parts})=>{
  if(!parts.length)throw Error(name+' · Analiz çubuğu eksik.');
  const result=summary(parts[0]);
  if(result.rows.length!==16||result.rows.some(({f})=>f.element!==element||!parts.some(t=>t.id===f.id)))
   throw Error(name+' · Kesitler kirişle eşleşmedi.');
  return result.text;
 });
}

function report157(group,peaks){
 const series=[];
 const blocks=sections157(group,f=>{
  const result=summary152(f,peaks);
  series.push(result.rows);
  return result;
 });
 const limits=limits158(series).map(line158).join('\n');
 const number=group.floor+1;
 const text=['MiniCad · Kat kirişleri · '+number+' · '+M.floors[group.floor].name,
  'Aktif model · Düşey statik çözüm · '+blocks.length+' kiriş',
  'G ve G+Q · Tüm yerel bileşenlerin minimum ve maksimum değerleri · Ekran filtreleri uygulanmaz.',
  'Ön inceleme · Kesin tasarım için kullanılamaz.',
  'Kat uç değerleri · Mesafe kiriş başlangıcından · Eşitlikte tüm kirişler · ≈ yalnız gösterim için, fark ≤ 10⁻¹² × max(1, |uç değer|) gösterilir.\n'+limits,...blocks].join('\n\n');
 return {filename:'MiniCad-kat-'+number+'-kirisler.txt',text};
}

function limits158(series){
 if(!series.length||!series[0].length)throw Error('Kat sonuçları eksik.');
 const winners=new Map();
 for(const records of series){
  const seen=new Set();
  for(const p of records){
   const id=[p.key,p.side,p.name].join('/');
   if(seen.has(id)||!Number.isFinite(p.value)||!['min','max'].includes(p.side))
    throw Error('Kat sınırı geçersiz.');
   seen.add(id);
   const best=winners.get(id);
   if(!best||(p.side==='min'?p.value<best.value:p.value>best.value))winners.set(id,p);
  }
  if(seen.size!==series[0].length||seen.size!==winners.size)throw Error('Kat sonuçları eksik.');
 }
 return [...winners.values()];
}

function line158(p){
 const {cells:c}=row153(p);
 return [p.key,c[1],p.name,c[3]+' '+p.unit,p.f.name+' ('+p.f.element+')',c[5]+' m','Parça '+c[6]].join(' · ');
}

function source159(host,p){
 if(host.cells)return Array.from(host.cells,c=>c.textContent);
 if(host.dataset.limit158!==String(p.f.element)||host.textContent!==line158(p))
  throw Error('Kat uç değeri değişti. Analizi yenileyin.');
 return row153(p).cells;
}

function offset160(x,y,w,h){
 const shift=(p,size,pad)=>{
  const margin=Math.min(pad,size/2);
  return Math.max(margin,Math.min(size-margin,p))-p;
 };
 return [shift(x,w,16),shift(y,h,48)];
}

function frame160(state){
 if(state!==focusState125||!state.peak147?.detail154||!W||!H)return;
 const [x,y]=state.peak147.xyz;
 const [dx,dy]=offset160(...xy([100*x,100*y]),W,H);
 if(dx||dy){ox+=dx;oy+=dy;render()}
}

function loads161(model,visit){
 const {d61,b61}=model.mesh89;
 const {G,Q}=b61.loads.loadVectors;
 const k=model.system90;
 const owners=new Map(d61.elements.map(e=>[e.key,e]));
 const bases=new Set(d61.foundations.map(e=>e.element));
 const rows=new Map(),seen=new Set();
 if(G.length!==k.dofCount||Q.length!==G.length||owners.size!==d61.elements.length)
  throw Error('Yük vektörü veya eleman kimliği eksik.');
 for(const node of [...k.stations,...k.shellNodes]){
  const i=node.dofs[2]-1,e=owners.get(node.element);
  const floor=bases.has(node.element)?-1:e?.floor;
  if(!Number.isInteger(floor)||floor< -1||(floor===-1&&!bases.has(node.element))||
    !Number.isInteger(i)||seen.has(i)||![G[i],Q[i]].every(Number.isFinite))
   throw Error('Kat veya düşey yük eşleşmedi.');
  seen.add(i);
  if(!rows.has(floor))rows.set(floor,{floor,g:0,q:0});
  const row=rows.get(floor);
  row.g+=G[i];row.q+=Q[i];
  visit?.(floor,floor===-1?"Temel":e.type,node.element,G[i],Q[i],e?.name,i);
 }
 if(!seen.size||seen.size*6!==G.length)throw Error('Düşey düğüm kapsamı eksik.');
 return [...rows.values()].sort((a,b)=>a.floor-b.floor);
}

function balance161(model,res,name){
 if(!['G','G+Q'].includes(name)||model.d.signature!==res.signature)throw Error('Düşey çözümü yenileyin.');
 const rows=loads161(model).map(r=>({...r,value:r.g+(name==='G'?0:r.q)}));
 const total=rows.reduce((s,r)=>s+r.value,0);
 const t=balance137(res.contacts,res.vertical137);
 const delta=total-t.load,residual=total+t.force+t.constraints;
 if(![total,delta,residual].every(Number.isFinite))throw Error('Kat toplamı geçersiz.');
 const types=split168(types163(model),model.mesh89.b61.loads.sources168);
 return {name,rows,types,moments:moments173(model,types,name,res.actions140),total,delta,residual,t,realDesignAllowed:false,
  ok:t.ok&&Math.abs(delta)<=t.tol&&Math.abs(residual)<=t.tol};
}

function panel161(out,model,res,name,current){
 const button=make('button','Kat yükleri ve düşey denge',out);
 const area=make('div',undefined,out);
 area.dataset.balance161=name;
 area.style.cssText='white-space:pre-line;line-height:1.6;font-variant-numeric:tabular-nums';
 const snapshot=JSON.stringify(M);
 const valid=()=>area.isConnected&&JSON.stringify(M)===snapshot&&current();
 let timer;
 button.onclick=()=>{
  clearInterval(timer);
  if(area.textContent){area.replaceChildren();return}
  try{
   if(!valid())throw Error('Analizi yenileyin.');
   const result=balance161(model,res,name);
   area.style.color=result.ok?'#cbf8ef':'#ffad88';
   area.textContent=balanceText162(result,M.floors);
   timer=setInterval(()=>{
    if(!area.textContent||mgr.hidden||!valid()){
     clearInterval(timer);area.replaceChildren();
    }
   },400);
  }catch(e){area.textContent=e.message;area.style.color='#ffad88'}
 };
}

function balanceText162({name,rows,total,delta,residual,t,ok},floors){
 const fmt=v=>Number(v.toPrecision(7))+' kN';
 return [
    name+' · '+(ok?'Düşey denge tolerans içinde':'DENGE HATASI'),
    'Elemanın tanımlandığı kata göre · +Z yukarı',
    ...rows.map(r=>(r.floor===-1?'Temel':(r.floor+1)+' · '+floors[r.floor].name)+' · '+fmt(r.value)),
    'Toplam yük · '+fmt(total),'Çözücü yükünden fark · '+fmt(delta),
    'Zemin tepkisi · '+fmt(t.force),'Kısıt tepkisi · '+fmt(t.constraints),
    'ΣFz · '+fmt(residual),'Sayısal tolerans · '+fmt(t.tol),
    'Bina geneli · Ön inceleme'
   ].join('\n');
}

function table162(area,balances){
 const [g,q]=balances;
 const table=make('table',undefined,area);
 table.setAttribute('aria-label','Kat yükleri (kN)');
 table.style.cssText='width:100%;font-size:13px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere';
 make('caption','Kat yükleri · kN · +Z yukarı',table);
 const header=make('tr',undefined,make('thead',undefined,table));
 for(const key of ['Kat','G','G+Q'])make('th',key,header);
 const body=make('tbody',undefined,table);
 const append=(name,a,b)=>{
  const tr=make('tr',undefined,body);
  make('th',name,tr).scope='row';
  for(const value of [a,b])make('td',String(Number(value.toPrecision(7))),tr).style.textAlign='right';
 };
 for(const [i,r] of g.rows.entries()){
  append(r.floor===-1?'Temel':(r.floor+1)+' · '+M.floors[r.floor].name,r.value,q.rows[i].value);
 }
 append('Toplam',g.total,q.total);
 append('ΣFz',g.residual,q.residual);
 if(!g.ok||!q.ok)make('p','Denge hatası · Kat toplamlarını kontrol edin.',area).style.color='#ffad88';
}

function types163(model){
 const groups=new Map();
 const totals=loads161(model,(floor,type,id,g,q,name)=>{
  if(typeof type!=='string'||!type.trim()||id==null)throw Error('Eleman türü veya kimliği eksik.');
  if(!groups.has(floor))groups.set(floor,new Map());
  const types=groups.get(floor);
  if(!types.has(type))types.set(type,{floor,type,items:new Map(),g:0,q:0});
  const row=types.get(type);
  if(!row.items.has(id))row.items.set(id,{id,name:name||String(id),g:0,q:0});
  const item=row.items.get(id);
  item.g+=g;item.q+=q;
  row.g+=g;row.q+=q;
 });
 return totals.flatMap(total=>{
  const rows=[...groups.get(total.floor).values()];
  for(const key of ['g','q']){
   const sum=rows.reduce((a,r)=>a+r[key],0);
   if(!Number.isFinite(sum)||Math.abs(sum-total[key])>1e-8*Math.max(1,Math.abs(total[key])))
    throw Error('Eleman yükleri kat toplamıyla uyuşmuyor.');
  }
  return rows.map(({floor,type,items,g,q})=>{
   const members=[...items.values()].map(m=>({...m,combined:m.g+m.q}));
   const result={floor,type,ids:[...items.keys()],g,q,combined:g+q,members};
   for(const key of ['g','q','combined']){
    const sum=members.reduce((a,m)=>a+m[key],0);
    if(!Number.isFinite(sum)||Math.abs(sum-result[key])>1e-8*Math.max(1,Math.abs(result[key])))
     throw Error('Tekil yükler tür toplamıyla uyuşmuyor.');
   }
   return result;
  });
 });
}

function report163([g,q],floors){
 if(!g.types?.length||JSON.stringify(g.types)!==JSON.stringify(q.types))
  throw Error('Yük durumlarının eleman dağılımları farklı.');
 const lines=['Eleman türüne göre düşey yükler · kN · +Z yukarı',
  'Düğüm yükleri elemanın tanım katında toplanır. Mesnet kuvveti değildir.',
  'Kat · Tür · Adet · G · Q · G+Q · Eleman kimlikleri'];
 for(const r of g.types){
  const name=r.floor===-1?'Temel':(r.floor+1)+' · '+floors[r.floor].name;
  const values=[r.g,r.q,r.combined].map(v=>String(Number(v.toPrecision(7))));
  lines.push([name,r.type,r.ids.length,...values,r.ids.join(', ')].join(' · '));
 }
 lines.push("", "Tür içinde en büyük mutlak düşey yükler · İşaret korunur, eşitlikte ilk eleman gösterilir.");
 for(const r of g.types)for(const p of peaks167(r))lines.push(line167(r,p,floors));
 lines.push("", "Tekil eleman yükleri · kN · +Z yukarı","Kat · Tür · Ad · Kimlik · G · Q · G+Q");
 for(const r of g.types){
  const floor=r.floor===-1?"Temel":(r.floor+1)+" · "+floors[r.floor].name;
  for(const m of r.members)lines.push([floor,r.type,...memberCells164(m)].join(" · "));
 }
 lines.push("", "Sabit ve hareketli yük bileşenleri · Düşey · +Z yukarı");
 for(const r of g.types){
  const floor=r.floor===-1?"Temel":(r.floor+1)+" · "+floors[r.floor].name;
  for(const m of r.members)lines.push([floor,r.type,m.name+" ("+m.id+")",sourceLine168(m)].join(" · "));
  for(const m of r.members)lines.push([floor,r.type,m.name+" ("+m.id+")",liveLine170(m)].join(" · "));
 }
 return lines;
}

function table163(area,types,floors,current){
 const snapshot=JSON.stringify(M);
 const details=make('details',undefined,area);
 make('summary','Eleman türüne göre yükler',details);
 make('p','kN · +Z yukarı · Elemanın tanımlandığı kattaki düğüm yükleri',details);
 make("p","Türü açın, planda görmek için yük kartına dokunun.",details);
 const table=make('table',undefined,details);
 table.setAttribute('aria-label','Eleman yükleri (kN)');
 table.style.cssText='width:100%;font-size:13px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere';
 const head=make('tr',undefined,make('thead',undefined,table));
 for(const key of ['Tür','Adet','G','Q','G+Q'])make('th',key,head);
 let last,body;
 for(const r of types){
  if(last!==r.floor){
   last=r.floor;
   body=make('tbody',undefined,table);
   const label=make('th',last===-1?'Temel':(last+1)+' · '+floors[last].name,make('tr',undefined,body));
   label.colSpan=5;label.scope='rowgroup';label.style.color='#66ffe0';
  }
  const row=make('tr',undefined,body);
  const toggle=make('button',r.type,make('th',undefined,row));
  toggle.style.cssText='min-height:44px;width:100%;padding:4px;white-space:normal;color:#66ffe0;text-decoration:underline';
  toggle.setAttribute('aria-expanded','false');
  let detail;
  toggle.onclick=()=>{
   if(detail){
    detail.remove();detail=null;
    toggle.setAttribute('aria-expanded','false');
    return;
   }
   detail=document.createElement('tr');
   row.after(detail);
   const cell=make('td',undefined,detail);
   cell.colSpan=5;
   make('strong','En büyük mutlak düşey yükler',cell);
   make('p','Planda görmek için dokunun. Eşitlikte ilk eleman açılır.',cell);
   const targets=new Map();
   for(const p of peaks167(r)){
    const go=make('button',line167(r,p,floors),cell);
    go.dataset.peak167=p.member.id;
    go.style.cssText='width:100%;min-height:44px;white-space:normal;overflow-wrap:anywhere;text-align:left;margin:3px 0';
    go.onclick=()=>targets.get(p.member.id).click();
   }
   for(const m of r.members){
    const [name,id,g,q,total]=memberCells164(m);
    const card=make('div',undefined,cell);
    card.dataset.member164=id;
    targets.set(m.id,card);
    bind165(card,r,m,current,snapshot);
    card.style.cssText='cursor:pointer;padding:8px;margin:4px 0;background:#102839;line-height:1.6';
    make('strong',name,card);
    make('div','Kimlik · '+id,card);
    make('div','G '+g+' · Q '+q+' · G+Q '+total+' kN',card);
    const source=make("div",sourceLine168(m),cell);
    source.dataset.source168=id;
    const live=make("div",liveLine170(m),cell);live.dataset.live170=id;
    live.style.cssText="background:#102839;color:#ffda87;padding:6px 8px;margin:-10px 0 10px";
    source.style.cssText="background:#102839;color:#9bffea;padding:6px 8px;margin:-4px 0 10px";
   }
   toggle.setAttribute('aria-expanded','true');
  };
  for(const v of [r.ids.length,r.g,r.q,r.combined])make('td',String(Number(v.toPrecision(7))),row).style.textAlign='right';
 }
}

function memberCells164(m){
 return [m.name,String(m.id),...[m.g,m.q,m.combined].map(v=>String(Number(v.toPrecision(7))))];
}

function memberPlan165(refs,floors,group,member){
 const matches=refs.filter(e=>e.key===member.id);
 const ref=matches[0],obj=floors[ref?.floor]?.e[ref?.sourceIndex];
 if(matches.length!==1||!obj||obj.id!==ref.id||obj.type!==ref.type||
    (group.floor===-1?group.type!=='Temel'||ref.type!=='Temel':ref.floor!==group.floor||ref.type!==group.type))
  throw Error('Yük ve plan elemanı eşleşmedi. Analizi yenileyin.');
 return {floor:ref.floor,column:obj,beams:[]};
}

function bind165(card,group,member,current,snapshot,row=null){
 const sourceModel=M;
 if(row)card.setAttribute("aria-label",row.text+" · "+member.text+" · Planda göster");
 else{
 card.tabIndex=0;
 card.setAttribute('role','button');
 card.setAttribute('aria-label',member.name+' · Planda göster · '+member.id);
 card.style.cursor='pointer';
 card.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click()}
 };
 }
 card.onclick=()=>{
  if(mgr.hidden||!card.isConnected)return;
  try{
   if(M!==sourceModel||JSON.stringify(M)!==snapshot||!current())throw Error('Analizi yenileyin.');
   const cards=row?[]:Array.from(card.parentElement.querySelectorAll('[data-member164]'));
   const {list,start}=row?target180(amBuild().elements,M.floors,row,member,card):sequence166(amBuild().elements,M.floors,group,member,cards);
   const {plan}=list[start];
   const {box,scroll}=openPlan145(plan);
   const state=focusState125={plan,box,host:card,model:M,snapshot,member165:member,tags:[]};
   const timer=setInterval(()=>{
    if(state!==focusState125){clearInterval(timer);return}
    if(!box.isConnected||!state.host.isConnected||M!==state.model||JSON.stringify(M)!==snapshot||!current(state)){
     clearInterval(timer);
     focusState125=null;box.remove();resize();render();
     msg('Sonuç güncel değil. Analizi yenileyin.');
    }
   },300);
   let index=start;
   const caption=make('strong',undefined,box);
   const values=make('div',undefined,box);
   const breakdown=make("div",undefined,box);breakdown.dataset.plan168="";breakdown.style.color="#9bffea";
   const live=make("div",undefined,box);live.dataset.plan170="";live.style.color="#ffda87";
   values.setAttribute('aria-live','polite');
   const prev=make('button','Önceki',box),next=make('button','Sonraki',box);
   prev.onclick=()=>show(index-1);
   next.onclick=()=>show(index+1);
   function show(i){
    if(state!==focusState125||!list[i])return;
    if(!list[i].host.isConnected||M!==state.model||JSON.stringify(M)!==snapshot||!current(state)){
     clearInterval(timer);focusState125=null;box.remove();resize();render();msg('Analizi yenileyin.');return;
    }
    index=i;
    Object.assign(state,list[i]);
    const name=state.member165.name;
    if(row){
     caption.textContent=F().name+" · Z "+row.z+" m";
     values.textContent=member.text;
     prev.hidden=next.hidden=breakdown.hidden=live.hidden=true;
    }else{
    const [,,g,q,total]=memberCells164(state.member165);
    caption.textContent=F().name+' · '+group.type+' · '+name+' · '+(i+1)+'/'+list.length;
    values.textContent='G '+g+' · Q '+q+' · G+Q '+total+' kN';
    breakdown.textContent=sourceLine168(state.member165);
    live.textContent=liveLine170(state.member165);
    }
    prev.disabled=i===0;next.disabled=i===list.length-1;
    resize();fit();render();
    msg(state.visible165?'Sarı vurgu · '+name:'Eleman görünmüyor.');
   }
   make('button','Sonuca dön',box).onclick=()=>{
    if(state!==focusState125)return;
    focusState125=null;box.remove();mgr.hidden=false;
    if(!state.host.isConnected||M!==state.model||JSON.stringify(M)!==snapshot||!current()){
     mgr.hidden=true;msg('Analizi yenileyin.');
    }else{
     mgr.scrollTop=scroll;state.host.focus({preventScroll:true});
     if(state.host!==card)state.host.scrollIntoView({block:"center"});
    }
    resize();render();
   };
   show(start);
  }catch(e){msg(e.message)}
 };
}

function sequence166(refs,floors,group,member,cards){
 const byId=new Map(cards.map(c=>[c.dataset.member164,c]));
 const index=group.members.indexOf(member);
 if(index<0||byId.size!==cards.length||cards.length!==group.members.length)
  throw Error('Yük listesi değişti.');
 const entries=group.members.map(m=>{
  const host=byId.get(String(m.id));
  if(!host||!byId.delete(String(m.id)))throw Error('Kart kimliği eşleşmedi.');
  return {host,member165:m,plan:memberPlan165(refs,floors,group,m)};
 });
 const floor=entries[index].plan.floor;
 const list=entries.filter(e=>e.plan.floor===floor);
 return {list,start:list.indexOf(entries[index])};
}

function peaks167(group){
 if(!group.members?.length)throw Error('Yük listesi boş.');
 return ['g','combined'].map((key,i)=>{
  let max=-1,member,count=0;
  for(const m of group.members){
   const magnitude=Math.abs(m[key]);
   if(!Number.isFinite(m[key]))throw Error('Tekil düşey yük eksik.');
   if(magnitude>max){max=magnitude;member=m;count=1}
   else if(magnitude===max)count++;
  }
  return {load:i?'G+Q':'G',member,count,value:member[key]};
 });
}

function line167(r,p,floors){
 const floor=r.floor===-1?'Temel':(r.floor+1)+' · '+floors[r.floor].name;
 return [floor,r.type,p.load,p.member.name,p.member.id,Number(p.value.toPrecision(7))+' kN',
  p.count>1?p.count+' eşit değer':''].filter(v=>v!=='').join(' · ');
}

function split168(types,sources){
 if(!Array.isArray(sources))throw Error('G yük kaynakları eksik.');
 const lookup=new Map(sources.map(s=>[s.id,s]));
 if(lookup.size!==sources.length)throw Error('Tekrarlı G yük kaynağı.');
 for(const group of types)for(const m of group.members){
  const s=lookup.get(m.id);
  if(!s||![m.g,s.self,s.extra,s.self+s.extra].every(Number.isFinite)||
     Math.abs(m.g-s.self-s.extra)>1e-8*Math.max(1,Math.abs(m.g)))
   throw Error(m.name+' · Öz ağırlık ve ilave yük toplamı doğrulanamadı.');
  lookup.delete(m.id);
  m.self=s.self;m.extra=s.extra;
  const sum=s.point+s.line+s.surface;
  if(![s.point,s.line,s.surface,sum].every(Number.isFinite)||Math.abs(sum-s.extra)>1e-8*Math.max(1,Math.abs(s.extra)))
   throw Error(m.name+" · İlave G bileşenleri tutarsız.");
  m.point=s.point;m.line=s.line;m.surface=s.surface;
  m.live=live170(s.live,m.q);
 }
 if(lookup.size)throw Error('Eşleşmeyen G yük kaynağı.');
 return types;
}

function sourceLine168(m){
 const fmt=v=>Number(v.toPrecision(7));
 return 'Öz ağırlık '+fmt(m.self)+' · İlave G '+fmt(m.extra)+' · Toplam G '+fmt(m.g)+' kN · '+parts169(m);
}

function parts169(m){
 const fmt=v=>Number(v.toPrecision(7));
 return 'İlave G (kN) · Noktasal '+fmt(m.point)+' · Çizgisel '+fmt(m.line)+' · Yüzeysel '+fmt(m.surface);
}

function live170(live,q){
 const {point,line,surface}=live??{};
 const sum=point+line+surface;
 if(![point,line,surface,sum,q].every(Number.isFinite)||Math.abs(sum-q)>1e-8*Math.max(1,Math.abs(q)))
  throw Error('Hareketli yük bileşenleri Q ile uyuşmuyor.');
 return {point,line,surface};
}

function liveLine170(m){
 const {point,line,surface}=live170(m.live,m.q);
 const f=v=>Number(v.toPrecision(7));
 return 'Q (kN) · Noktasal '+f(point)+' · Çizgisel '+f(line)+' · Yüzeysel '+f(surface)+' · Toplam '+f(m.q);
}

function floors171([g,q]){
 if(g.name!=='G'||q.name!=='G+Q'||!g.rows.length||g.rows.length!==q.rows.length)
  throw Error('Kat yük durumları eksik.');
 const groups=new Map(),seen=new Set();
 for(const t of g.types){
  if(!groups.has(t.floor))groups.set(t.floor,[[0,0],[0,0],[0,0],[0,0]]);
  const parts=groups.get(t.floor);
  for(const m of t.members){
   if(seen.has(m.id))throw Error('Yinelenen yük elemanı.');
   seen.add(m.id);
   parts[0][0]+=m.self;
   ['point','line','surface'].forEach((k,i)=>{
    parts[i+1][0]+=m[k];parts[i+1][1]+=m.live[k];
   });
  }
 }
 const result=g.rows.map(({floor,value},i)=>{
  const parts=groups.get(floor),other=q.rows[i];
  if(!parts||other.floor!==floor)throw Error('Katlar eşleşmedi.');
  groups.delete(floor);
  const totals=[0,1].map(j=>parts.reduce((s,p)=>s+p[j],0));
  const combined=totals[0]+totals[1];
  for(const [a,b] of [[totals[0],value],[totals[1],other.q],[combined,other.value]]){
   if(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a-b)>1e-8*Math.max(1,Math.abs(b)))
    throw Error('Kat bileşenleri yük vektörüyle uyuşmuyor.');
  }
  return {floor,parts:[...parts,totals]};
 });
 if(groups.size)throw Error('Eşleşmeyen yük katı.');
 return result;
}

function rows171(balances,floors){
 const labels=['Öz ağırlık','Noktasal','Çizgisel','Yüzeysel','Toplam'];
 return floors171(balances).map(({floor,parts})=>({
  label:floor===-1?'Temel':(floor+1)+' · '+floors[floor].name,
  data:parts.map(([g,q],i)=>[labels[i],...[g,q,g+q].map(v=>String(Number(v.toPrecision(7))))])
 }));
}

function table171(area,balances,floors){
 const details=make('details',undefined,area);
 make('summary','Kat bazında yük bileşenleri',details);
 make('p','Düşey toplamlar · kN · +Z yukarı · Elemanın tanımlandığı kat',details);
 for(const {label,data} of rows171(balances,floors)){
  const table=make('table',undefined,details);
  table.dataset.floor171=label;
  table.style.cssText='width:100%;font-size:13px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;margin-bottom:12px';
  make('caption',label,table).style.color='#66ffe0';
  const head=make('tr',undefined,make('thead',undefined,table));
  for(const key of ['Kaynak','G','Q','G+Q'])make('th',key,head);
  const body=make('tbody',undefined,table);
  for(const [key,...values] of data){
   const tr=make('tr',undefined,body);
   if(key==='Toplam')tr.style.background='#275060';
   make('th',key,tr).scope='row';
   for(const v of values)make('td',v,tr).style.textAlign='right';
  }
 }
}

function building172(balances){
 const floors=floors171(balances);
 const parts=Array.from({length:4},(_,i)=>[0,1].map(j=>floors.reduce((s,f)=>s+f.parts[i][j],0)));
 const totals=[0,1].map(j=>parts.reduce((s,r)=>s+r[j],0));
 totals.push(totals[0]+totals[1]);
 const [g,c]=balances.map(b=>b.t.load);
 const reference=[g,c-g,c];
 const difference=totals.map((v,i)=>v-reference[i]);
 const tolerance=reference.map(v=>1e-8*Math.max(1,Math.abs(v)));
 const residual=balances.map(({t},i)=>totals[i*2]+t.force+t.constraints);
 if(![...totals,...reference,...difference,...residual].every(Number.isFinite)||
    balances.some(b=>!Number.isFinite(b.t.tol)||b.t.tol<=0))throw Error('Bina yük veya tepki verisi eksik.');
 return {parts,totals,reference,difference,tolerance,residual,
  loadsOK:difference.every((d,i)=>Math.abs(d)<=tolerance[i]),
  balanceOK:balances.every((b,i)=>b.t.ok&&Math.abs(residual[i])<=b.t.tol),
  realDesignAllowed:false};
}

function summary172(balances){
 const b=building172(balances);
 const fmt=v=>String(Number(v.toPrecision(7)));
 const labels=['Öz ağırlık','Noktasal','Çizgisel','Yüzeysel'];
 const data=b.parts.map(([g,q],i)=>[labels[i],g,q,g+q]);
 data.push(['Toplam',...b.totals],['Çözücü',...b.reference],['Fark',...b.difference],['Yük toleransı',...b.tolerance]);
 const rows=data.map(([label,...v])=>[label,...v.map(fmt)]);
 const notes=['Bina ve temel · Düşey yükler (kN) · +Z yukarı',
  'Çözücü Q = (G+Q) − G. Fark = bileşen toplamı − çözücü.',
  b.loadsOK?'Yükler tolerans içinde':'YÜK TOPLAMI HATASI',
  b.balanceOK?'Düşey kuvvet dengesi tolerans içinde':'DÜŞEY KUVVET DENGESİ HATASI',
  ...balances.map(({name,t},i)=>name+' · ΣFz '+fmt(b.residual[i])+' kN · Tolerans '+fmt(t.tol)+' kN')];
 const header=['Kaynak','G','Q','G+Q'];
 return {ok:b.loadsOK&&b.balanceOK,header,rows,notes,lines:[notes[0],...[header,...rows].map(r=>r.join(' | ')),...notes.slice(1)]};
}

function table172(area,balances){
 const {ok,header,rows,notes}=summary172(balances);
 const section=make('section',undefined,area);
 section.dataset.building172=ok?'ok':'error';
 section.style.cssText='padding:10px;background:#102434;line-height:1.5;font-size:14px;overflow-wrap:anywhere';
 make('strong',notes[0],section);
 const table=make('table',undefined,section);
 table.setAttribute('aria-label','Bina yükleri (kN)');
 table.style.cssText='width:100%;font-size:13px;font-variant-numeric:tabular-nums';
 const head=make('tr',undefined,make('thead',undefined,table));
 for(const key of header)make('th',key,head);
 const body=make('tbody',undefined,table);
 for(const [label,...values] of rows){
  const tr=make('tr',undefined,body);
  if(label==='Toplam')tr.style.background='#275060';
  make('th',label,tr).scope='row';
  for(const v of values)make('td',v,tr).style.textAlign='right';
 }
 for(const note of notes.slice(1))make('div',note,section).style.color=note.includes('HATASI')?'#ffad88':'#cbf8ef';
}

function moments173(model,types,name,actions,origin=null){
 const {G,Q}=model.mesh89.b61.loads.loadVectors;
 const {stations,shellNodes}=model.system90;
 const floors=new Map(),owners=new Map(),seen=new Set();
 const forces=new Map();
 for(const t of types){
  if(!floors.has(t.floor))floors.set(t.floor,[0,0,0]);
  for(const id of t.ids){
   if(owners.has(id))throw Error('Tekrarlı moment kaynağı.');
   owners.set(id,floors.get(t.floor));
  }
 }
 if(!['G','G+Q'].includes(name)||!owners.size||G.length!==Q.length)throw Error('Moment yükleri eksik.');
 for(const {element,xyzM,dofs} of [...stations,...shellNodes]){
  const [x,y,z]=xyzM.map((v,i)=>origin?v-origin[i]:v);
  const row=owners.get(element);
  if(!row||dofs.length!==6)throw Error('Moment düğümü eşleşmedi.');
  const [fx,fy,fz,mx,my,mz]=dofs.map(d=>{
   if(!Number.isInteger(d)||seen.has(d)||d<1||d>G.length)throw Error('Moment serbestliği geçersiz.');
   seen.add(d);
   return G[d-1]+(name==='G'?0:Q[d-1]);
  });
  if(!forces.has(row))forces.set(row,{force:[0,0,0],scale:0});
  const f=forces.get(row);
  f.force[0]+=fx;f.force[1]+=fy;f.force[2]+=fz;f.scale+=Math.abs(fz);
  row[0]+=mx+y*fz-z*fy;
  row[1]+=my+z*fx-x*fz;
  row[2]+=mz+x*fy-y*fx;
 }
 if(seen.size!==G.length||!seen.size)throw Error('Eksik moment vektörü.');
 const rows=Array.from(floors,([floor,values])=>({floor,values,...forces.get(values)}));
 const total=[0,1,2].map(i=>rows.reduce((s,r)=>s+r.values[i],0));
 const [load,springs,constraints]=actions.map(a=>origin?shift174(a,origin):a.moment);
 if(![total,load,springs,constraints].every(a=>a?.length===3&&a.every(Number.isFinite)))throw Error('Moment toplamı geçersiz.');
 const delta=total.map((v,i)=>v-load[i]);
 const residual=total.map((v,i)=>v+springs[i]+constraints[i]);
 const tolerance=1e-6*Math.max(1,...[...load,...springs,...constraints].map(Math.abs));
 const ok=delta.every((v,i)=>Math.abs(v)<=1e-8*Math.max(1,Math.abs(load[i])))&&residual.every(v=>Math.abs(v)<=tolerance);
 return {rows,total,load,springs,constraints,delta,residual,tolerance,ok,realDesignAllowed:false};
}

function report173({name,moments:m,origin},floors){
 const line=(label,values)=>[label,...values.map(v=>Number(v.toPrecision(8)))].join(' | ');
 return [name+' · '+(origin?'Radye merkezi (m) ('+origin.join(', ')+')':'Global orijin (0, 0, 0)')+' · kN·m',
  'Tanım katı · Düğüm momenti + konum × kuvvet',
  'Kaynak | Mx | My | Mz',
  ...m.rows.map(r=>line(r.floor===-1?'Temel':(r.floor+1)+' · '+floors[r.floor].name,r.values)),
  line('Katlar ve temel',m.total),line('Çözücü yükü',m.load),line('Yük farkı',m.delta),
  line('Yay tepkisi',m.springs),line('Kısıt tepkisi',m.constraints),line('Denge kalanı',m.residual),
  'Denge toleransı '+Number(m.tolerance.toPrecision(8))+' kN·m · '+(m.ok?'Kontrol geçti':'MOMENT KONTROLÜ BAŞARISIZ')];
}

function table173(area,balances,floors,raft=false){
 if(raft&&balances.some(b=>!b)){
  make('p','Radye merkezi veya yay kotu doğrulanamadı.',area);
  return;
 }
 const details=make('details',undefined,area);
 const failed=balances.some(b=>!b.moments.ok);
 const title=make('summary',(raft?'Radye merkezine göre momentler':'Kat momentleri ve bina dengesi')+(failed?' · HATA':''),details);
 if(failed){title.style.color='#ffad88';details.open=true}
 for(const b of balances){
  const [heading,note,header,...lines]=report173(b,floors);
  const status=lines.pop();
  const section=make('section',undefined,details);
  section.dataset[raft?'moment174':'moment173']=b.name;
  make('strong',heading,section);
  make('p',note,section);
  const table=make('table',undefined,section);
  table.setAttribute('aria-label',b.name+(raft?' radye merkezi':'')+' momentleri (kN·m)');
  table.style.cssText='width:100%;font-size:13px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere';
  const head=make('tr',undefined,make('thead',undefined,table));
  for(const key of header.split(' | '))make('th',key,head);
  const body=make('tbody',undefined,table);
  for(const line of lines){
   const cells=line.split(' | ');
   const values=cells.splice(-3);
   const row=make('tr',undefined,body);
   make('th',cells.join(' | '),row).scope='row';
   for(const value of values)make('td',value,row).style.textAlign='right';
  }
  make('p',status,section).style.color=b.moments.ok?'#9bffea':'#ffad88';
 }
}

function shift174({force,moment},origin){
 if(![force,moment,origin].every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)))
  throw Error('Moment referansı veya kuvvet eksik.');
 const [x,y,z]=origin,[fx,fy,fz]=force;
 return [moment[0]-y*fz+z*fy,moment[1]-z*fx+x*fz,moment[2]-x*fy+y*fx];
}

function center175({force:[fx,fy,fz],scale,values:[mx,my,mz]}){
 if(![fx,fy,fz,scale,mx,my,mz].every(Number.isFinite))throw Error('Bileşke verisi eksik.');
 const tol=1e-9*Math.max(1,scale);
 if(Math.abs(fz)<=tol)return {reason:'Düşey toplam sıfıra yakın'};
 if(Math.hypot(fx,fy)>tol)return {reason:'Net yatay kuvvet var'};
 const x=-my/fz,y=mx/fz;
 if(![x,y].every(Number.isFinite))throw Error('Bileşke konumu geçersiz.');
 return {x,y,mz};
}

function centers175(b,floors){
 const fmt=v=>Number(v.toPrecision(8));
 return b.moments.rows.map(row=>{
  const floor=row.floor,fz=row.force[2],ref=b.rows.find(r=>r.floor===floor);
  if(!ref||Math.abs(ref.value-fz)>1e-8*Math.max(1,Math.abs(fz)))throw Error('Kat yükü eşleşmedi.');
  const label=floor===-1?'Temel':(floor+1)+' · '+floors[floor].name;
  const c=center175(row);
  const text=[label,b.name,fmt(fz)+' kN',c.reason||
   'X '+fmt(c.x)+' m · Y '+fmt(c.y)+' m · Mz '+fmt(c.mz)+' kN·m'].join(' | ');
  return {...c,floor,label,text};
 });
}

function mark175(s){
 if(s.center175.g)return mark176(s);
 const {x,y}=s.center175;
 const [u,v]=xy([100*x,100*y]);
 ctx.beginPath();ctx.arc(u,v,10,0,Math.PI*2);
 ctx.fillStyle='#142436';ctx.fill();
 ctx.strokeStyle='#ffda69';ctx.lineWidth=3;ctx.stroke();
 line([u-16,v],[u+16,v],'#ffda69',2);
 line([u,v-16],[u,v+16],'#ffda69',2);
 s.marker175=[u,v];
}

function panel175(area,balances,current,mass=null){
 const details=make('details',undefined,area);
 make("summary",mass?"Eleman katına göre kütle merkezleri":"Düşey yük bileşkeleri",details);
 make('p',mass?mass.info:'Global koordinatlar · Katı planda görmek için satıra dokunun. Mz ayrı burulma momentidir.',details);
 const snapshot=JSON.stringify(M);
 const singles=mass?[]:balances.flatMap(b=>centers175(b,M.floors).map(c=>({...c,load:b.name})));
 for(const c of mass?mass.rows:[...pairs176(balances,M.floors),...singles]){
  if(c.reason||c.floor<0){make('p',c.text,details);continue}
  const host=make('button',c.text,details);
  if(mass)host.dataset.mass177=String(c.floor);else if(c.g)host.dataset.pair176=String(c.floor);else host.dataset.point175=c.load;
  host.style.cssText='width:100%;text-align:left;white-space:normal;min-height:44px;margin:4px 0';
  host.onclick=()=>{
   if(!host.isConnected||mgr.hidden||JSON.stringify(M)!==snapshot||!current()){msg('Analizi yenileyin.');return}
   const plan={floor:c.floor};
   const {box,scroll}=openPlan145(plan);
   const s=focusState125={plan,box,host,model:M,snapshot,center175:c};
   make('div',c.text,box);
   if(c.g)make("div","G turkuaz halka · G+Q sarı artı",box);
   const timer=setInterval(()=>{
    if(s!==focusState125){clearInterval(timer);return}
    if(!host.isConnected||JSON.stringify(M)!==snapshot||!current(s)){
     focusState125=null;box.remove();resize();render();msg('Analizi yenileyin.');
    }
   },300);
   make('button','Sonuca dön',box).onclick=()=>{
    if(s!==focusState125)return;
    clearInterval(timer);focusState125=null;box.remove();mgr.hidden=false;
    if(host.isConnected&&s.model===M&&JSON.stringify(M)===snapshot&&current()){
     mgr.scrollTop=scroll;host.focus({preventScroll:true});
    }else{mgr.hidden=true;msg('Analizi yenileyin.')}
    resize();render();
   };
   resize();fit();
   if(c.g){
    scale=Math.min(scale,Math.max(1,W-56)/(100*Math.abs(c.dx)||1),Math.max(1,H-56)/(100*Math.abs(c.dy)||1));
    ox=W/2-50*(c.g.x+c.q.x)*scale;oy=H/2-50*(c.g.y+c.q.y)*scale;
    render();return;
   }
   const [dx,dy]=offset160(...xy([100*c.x,100*c.y]),W,H);
   ox+=dx;oy+=dy;render();
  };
 }
}

function pair176(g,q){
 if(g.floor!==q.floor)throw Error('Bileşke katları farklı.');
 const floor=g.floor,label=g.label+' | G → G+Q | ';
 if(g.reason||q.reason){
  const reason=[g.reason&&'G · '+g.reason,q.reason&&'G+Q · '+q.reason].filter(Boolean).join(' / ');
  return {floor,reason,text:label+reason};
 }
 const dx=q.x-g.x,dy=q.y-g.y,d=Math.hypot(dx,dy);
 if(![g.x,g.y,q.x,q.y,dx,dy,d].every(Number.isFinite))throw Error('Bileşke koordinatı geçersiz.');
 const fmt=v=>Number(v.toPrecision(7))+' m';
 return {floor,g,q,dx,dy,d,text:label+'ΔX '+fmt(dx)+' · ΔY '+fmt(dy)+' · Mesafe '+fmt(d)};
}

function pairs176([g,q],floors){
 if(g.name!=='G'||q.name!=='G+Q')throw Error('Yük sırası geçersiz.');
 const second=new Map(centers175(q,floors).map(c=>[c.floor,c]));
 return centers175(g,floors).map(c=>pair176(c,second.get(c.floor)));
}

function mark176(s){
 const {g,q}=s.center175;
 const [a,b]=s.points176=[g,q].map(c=>xy([100*c.x,100*c.y]));
 const [u,v]=b;
 ctx.save();
 line(a,b,'#142436',2);
 ctx.beginPath();ctx.arc(...a,12,0,Math.PI*2);
 ctx.fillStyle='#142436';ctx.fill();
 ctx.strokeStyle='#45fadc';ctx.lineWidth=3;ctx.stroke();
 for(const [color,width] of [['#142436',5],['#ffda69',3]]){
  line([u-7,v],[u+7,v],color,width);
  line([u,v-7],[u,v+7],color,width);
 }
 ctx.restore();
}

function mass177(model,types,byElevation=false){
 const {massDiagonalT:m,totalMassT,liveMassFactor:psi}=model.mesh89.b61.loads;
 const {fullMassDiagonal:d}=model.d;
 const owners=new Map(),seen=new Set(),rows=new Map();
 function check(ok){if(!ok)throw Error('Kütle kaynağı veya matris eşleşmedi.')}
 check(m.length===d.length&&Number.isFinite(psi)&&psi>=0&&psi<=1&&Number.isFinite(totalMassT)&&totalMassT>0);
 for(const {floor,ids} of types)for(const id of ids){
  check(!owners.has(id)&&Number.isInteger(floor)&&floor>=-1);
  owners.set(id,floor);
 }
 for(const {element,dofs,xyzM} of [...model.system90.stations,...model.system90.shellNodes]){
  const floor=owners.get(element),w=m[dofs[0]-1];
  check(floor!==undefined&&dofs.length===6&&Number.isFinite(w)&&w>=0&&xyzM.length===3&&xyzM.every(Number.isFinite));
  dofs.forEach((n,j)=>{
   check(Number.isInteger(n)&&n>0&&n<=m.length&&!seen.has(n)&&m[n-1]===d[n-1]&&m[n-1]===(j<3?w:0));
   seen.add(n);
  });
  const key=byElevation?xyzM[2]:floor;
  if(!rows.has(key))rows.set(key,{key,t:0,mx:0,my:0});
  const r=rows.get(key);
  if(byElevation){
   r.parts??=new Map();
   r.parts.set(element,(r.parts.get(element)??0)+w);
  }
  r.t+=w;r.mx+=w*xyzM[0];r.my+=w*xyzM[1];
 }
 const data=[...rows.values()].sort((a,b)=>a.key-b.key);
 const sum=data.reduce((s,r)=>s+r.t,0);
 check(seen.size===m.length&&Math.abs(sum-totalMassT)<=1e-9*totalMassT);
 return {psi,sum,data:data.map(({key,t,mx,my,parts})=>{
  const location=byElevation?{z:key,parts:parts179(parts,t)}:{floor:key};
  if(!t)return {...location,t,reason:'Kütle sıfır, merkez tanımsız.'};
  const x=mx/t,y=my/t;
  check(Number.isFinite(x)&&Number.isFinite(y));
  return {...location,t,x,y};
 })};
}

function report177(model,types,floors){
 const {sum,data,psi}=mass177(model,types);
 const fmt=v=>Number(v.toPrecision(8));
 const rows=data.map(c=>{
  const label=c.floor===-1?'Temel':(c.floor+1)+' · '+floors[c.floor].name;
  return {...c,text:[label,fmt(c.t)+' t',c.reason||'X '+fmt(c.x)+' m · Y '+fmt(c.y)+' m'].join(' | ')};
 });
 return {sum,rows,info:'Eleman katına göre kütle merkezleri · Tam öteleme köşegeni · ψ = '+psi+' · Σm (temel dahil) '+fmt(sum)+' t · Global Σ(m·r)/Σm · Diyafram merkezi olarak kullanılamaz.'};
}

function levels178(model,types,expected,floors){
 const {sum,data,psi}=mass177(model,types,true);
 if(!Number.isFinite(expected)||Math.abs(sum-expected)>1e-9*sum)
  throw Error('Kot ve eleman katı toplamları uyuşmuyor.');
 const fmt=v=>Number(v.toPrecision(9));
 const rows=data.map(r=>({...r,text:'Z '+r.z+' m | '+fmt(r.t)+' t | '+(r.reason||
  'X '+fmt(r.x)+' m · Y '+fmt(r.y)+' m')}));
 const labels=new Map();
 for(const {floor,type,members} of types){
  const label=floor===-1?"Temel":(floor+1)+" · "+floors[floor].name;
  for(const m of members)labels.set(m.id,{floor,type,name:m.name,label});
 }
 for(const r of rows)for(const p of r.parts){
  const source=labels.get(p.id);
  if(!source)throw Error("Katkı kaynağı bulunamadı.");
  Object.assign(p,source);
  p.text=["Katkı",p.label,p.type,p.name+" ["+p.id+"]",fmt(p.t)+" t",p.percent===null?"Pay tanımsız":"%"+fmt(p.percent)].join(" | ");
 }
 return {rows,info:'Düğüm kotlarına göre kütle · Tam X öteleme köşegeni · ψ = '+psi+
  ' · Global Σ(m·r)/Σm · Ara kotlar ve temel dahil '+fmt(sum)+' t · Kat toplamıyla fark '+fmt(sum-expected)+' t · Diyafram kabulü yapılmadı.'};
}

function parts179(weights,total){
 const parts=Array.from(weights,([id,t])=>({id,t,percent:total?100*(t/total):null}));
 const sum=parts.reduce((s,p)=>s+p.t,0);
 if(!Number.isFinite(sum)||!Number.isFinite(total)||Math.abs(sum-total)>1e-9*total)
  throw Error('Eleman katkıları kot kütlesiyle uyuşmuyor.');
 return parts.sort((a,b)=>b.t-a.t);
}

function target180(refs,floors,row,part,host){
 if(!Number.isFinite(row.z)||!row.parts.includes(part)||host.dataset.part179!==String(part.id)||
    host.dataset.z180!==String(row.z))throw Error('Kot veya katkı satırı değişti.');
 const plan=memberPlan165(refs,floors,part,part);
 return {list:[{host,member165:part,plan}],start:0};
}

const steps182=['Etkin kesit ve model','G+Q düşey çözümü','G çözümü ve temel teması','Düşey kuvvet ve moment dengesi','Kütle ve kotlar','Rapor'];
function frames184(res,soil){
 return res.frames.filter(f=>["Kiriş","Kolon"].includes(f.type)).map(f=>({
  id:f.id,type:f.type,label:[f.label,f.type,f.name,f.id].join(" · "),values:soil.ends(f),frame:f
 }));
}

function static181(raw,current,trial){
 const completed=[];
 function step(run){
  const label=steps182[completed.length];
  try{
   if(!current())throw Error('Analizi yenileyin.');
   const value=run();
   completed.push(label);
   return value;
  }catch(e){
   const error=new Error(label+' · '+e.message);
   error.completed182=completed;
   throw error;
  }
 }
 const model=step(()=>modal84(raw,true,trial));
 const res=step(()=>gravity118(model));
 const {contacts,totals,soil}=step(()=>{
  const soil=foundation133(model,'G+Q',res,current);
  return {contacts:soil.contacts(),totals:soil.totals(),soil};
 });
 const balances=step(()=>{
  const rows=soil.balances();
  for(const b of rows){
   if(!b.transfer197?.length||b.transfer197.some(x=>!x.ok))throw Error(b.name+" · Kat düşey dengesi doğrulanamadı.");
   if(!b.ok)throw Error(b.name+' · Düşey yük dengesi doğrulanamadı.');
   if(!b.moments.ok||!b.raft174?.moments.ok)throw Error(b.name+' · Moment dengesi doğrulanamadı.');
  }
  if(!summary172(rows).ok)throw Error('Bina yük toplamı veya denge uyuşmuyor.');
  return rows;
 });
 const levels=step(()=>{
  const b=balances[0];
  if(!b.levels178?.rows.length)throw Error(b.levels178?.info||b.mass177?.info||'Kütle denetimi eksik.');
  return b.levels178;
 });
 const {text,frames,spans,coverage,continuity,cuts}=step(()=>{
  const frames=frames184(res,soil);
  const sections=[soilReport133(contacts,totals,balances)];
  sections.push(report197(balances,M.floors));
  if(frames.length)sections.push("Kiriş ve kolon uç kuvvetleri · "+frames.length);
  if(frames.length)sections.push(recovery62mKeys.map((_,j)=>peakText187(peak187(frames,j),j)).join("\n"));
  for(const f of frames)sections.push(report144(f.frame,f.values));
  const spans=spans189(res.frames,soil.peaks);
  if(spans.length)sections.push(floors192(spans,balances[0].types,M.floors));
  if(spans.length)sections.push("Kiriş kritik kesitleri · G ve G+Q",...spans.map(b=>b.text));
  const coverage=coverage204(M,res.frames,model.system90,balances);
  if(coverage.length)sections.push([summary204(coverage),...coverage.map(r=>r.text)].join("\n"));
  const continuity=continuity206(M,res.frames,model.system90);
  for(const row of continuity)if(row.ok)row.loads=balances.map(b=>line207(b,row));
  sections.push([summary206(continuity),...continuity.flatMap(r=>[r.text,...(r.loads||[]).map(x=>x.text)])].join("\n"));
  const cuts=cuts208(M.floors,balances,continuity);
  for(const cut of cuts)cut.audit=reconcile209(cut,balances.find(b=>b.name===cut.name));
  if(cuts.length)sections.push(["Kat sınırında düşey aktarım · Tepkiler yukarı pozitif",...cuts.flatMap(r=>[text208(r),...lines209(r),...members210(r,M.floors)])].join("\n"));
  return {coverage,continuity,cuts,text:sections.join("\n\n"),frames,spans};
 });
 if(!current())throw Error('Analizi yenileyin.');
 const bounds235=(loads,cm,floors)=>limits234(model.system90.stations,
  new Map(model.mesh89.d61.elements.map(e=>[e.key,e])),loads,cm,floors);
 return {bounds235,lateral220:(axis,offset,loads,direction)=>lateral220(model,res,axis,offset,loads,direction),stations:model.system90?.stations,balances,contacts,levels,text,frames,spans,coverage,continuity,cuts,completed,realDesignAllowed:false};
}

function show181(out,result,current,trial){
 const area=make('section',undefined,out);
 area.dataset.batch181='ready';
 const original=M,snapshot=JSON.stringify(M);
 const watch=setInterval(()=>{
  if(!area.isConnected){clearInterval(watch);return}
  try{if(original===M&&JSON.stringify(M)===snapshot&&current(focusState125))return}catch{}
  const state=focusState125;
  if(state?.ends185&&area.contains(state.host)){
   focusState125=null;state.box.remove();resize();render();msg("Model değişti. Analizi yenileyin.");
  }
  clearInterval(watch);area.remove();make("p","Model değişti. Ön incelemeyi yeniden başlatın.",out);
 },350);
 make('strong','Statik ön inceleme tamamlandı · G ve G+Q',area);
 status182(area,result.completed);
 make('p','Etkin kesit · Deprem ve betonarme tasarımı kapsam dışı.',area);
 make('p',result.contacts.length+' temel yayı · '+result.levels.rows.length+' düğüm kotu',area);
 table172(area,result.balances);
 table171(area,result.balances,M.floors);
 panel197(area,result.balances,M.floors);
 panel198(area,result.balances);
 panel208(area,result.cuts);
 let lateralReport='';
 if(result.cuts.length)panel220(area,result,()=>current(focusState125)&&original===M&&JSON.stringify(M)===snapshot,text=>{
  if(text!==lateralReport){lateralReport=text;clearReport()}
 },trial);
 lateralReport=trial?.text||'';
 panel206(area,result,current);
 panel204(area,result.coverage);
 panel199(area,result.balances,result,current);
 panel205(area,result,current);
 panel189(area,result.spans,result.stations,current);
 panel184(area,result.frames,result.stations,current,result.balances[0].types);
 table163(area,result.balances[0].types,M.floors,current);
 make('p',result.levels.info,area);
 const clearReport=review131(area,()=>{
  if(original!==M||JSON.stringify(M)!==snapshot||!current())throw Error('Analizi yenileyin.');
  return result.text+lateralReport;
 },'soil');
}

function status182(host,completed){
 const list=make('ol',undefined,host);
 list.setAttribute('aria-label','Ön inceleme aşamaları');
 steps182.forEach((label,i)=>{
  const state=i<completed.length?'Tamamlandı':i===completed.length?'Başarısız':'Çalıştırılmadı';
  const item=make('li',label+' · '+state,list);
  item.dataset.step182=state;
  if(state==='Başarısız')item.style.color='#ffad88';
 });
}

function panel184(area,frames,stations,current,types){
 const original=M,snapshot=JSON.stringify(M);
 const group=make('details',undefined,area);
 make('summary','Kiriş ve kolon uç kuvvetleri · '+frames.length,group);
 if(!frames.length){make('p','İncelenecek kiriş veya kolon yok.',group);return}
 make('p','Yerel eksenler · Başlangıçta düğüm kuvvetinin tersi, bitişte aynı işaret. Δ = (G+Q) − G. Tasarım zarfı değildir.',group);
 const entries=index186(frames,types,M.floors);
 const ids=[...new Set(entries.map(e=>e.floor))].sort((a,b)=>a-b);
 const floor=select112(group,'Uç kuvveti katı',['Tüm katlar',...ids.map(i=>(i+1)+' · '+M.floors[i].name)]);
 const kind=select112(group,'Uç kuvveti eleman türü',['Tüm türler','Kiriş','Kolon']);
 for(const s of [floor,kind])s.style.cssText='width:100%;min-height:44px;margin:4px 0';
 const reset=make('button','Filtreleri temizle',group);
 const save=make('button','Görünen uç kuvvetlerini indir (.txt)',group);
 for(const button of [reset,save])button.style.cssText='width:100%;min-height:44px;margin:3px 0';
 const count=make('p',undefined,group);
 count.setAttribute('aria-live','polite');
 const component=select112(group,"Kritik uç bileşeni",recovery62mKeys);
 component.style.cssText="width:100%;min-height:44px";
 const summary=make("p",undefined,group);
 summary.dataset.peak187="";summary.style.cssText="white-space:pre-line;overflow-wrap:anywhere";
 summary.setAttribute("aria-live","polite");
 const locate=make("button","Kritik ucu planda göster",group);
 locate.style.cssText="width:100%;min-height:44px;margin-bottom:6px";
 const jump=make("button","Kritik ucun tablosunu aç",group);
 const list=make('div',undefined,group);
 reset.onclick=()=>{floor.selectedIndex=kind.selectedIndex=0;refresh()};
 floor.onchange=kind.onchange=refresh;
 refresh();
 function refresh(){
  list.replaceChildren();
  const selected=filter186(entries,ids[floor.selectedIndex-1]??null,kind.selectedIndex?kind.value:'');
  count.textContent=(selected.length?selected.length+' / '+entries.length+' çubuk':'Eşleşen çubuk yok')+' · Ana rapor tüm çubukları içerir.';
  save.disabled=!selected.length;
  const title=[floor.value,kind.value,selected.length+' çubuk'].join(' · ');
  save.onclick=()=>{
   if(!save.isConnected||original!==M||snapshot!==JSON.stringify(M)||!current()){msg('Analizi yenileyin.');return}
   const text=['MiniCad · Uç kuvvetleri · '+title+"\n"+recovery62mKeys.map((_,j)=>peakText187(peak187(selected,j),j)).join("\n"),...selected.map(e=>report144(e.frame,e.values))].join('\n\n');
   const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
   const link=make('a',undefined,group);
   link.href=url;link.download='MiniCad-uc-kuvvetleri-filtreli.txt';
   link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  const rows=new Map(selected.map(entry=>[entry,addRow(entry)]));
  component.onchange=()=>{
   for(const cell of list.querySelectorAll("[data-critical187]")){cell.style.background="";delete cell.dataset.critical187}
   const j=component.selectedIndex,p=peak187(selected,j);
   summary.textContent=p?peakText187(p,j):"";
   locate.disabled=jump.disabled=component.disabled=!p;
   const openCritical=()=>{
    if(p&&locate.onclick===openCritical&&component.selectedIndex===j)openEnds(p.entry,locate,p,j);
   };
   locate.onclick=openCritical;
   jump.onclick=()=>{
    if(!p||!current()||original!==M||snapshot!==JSON.stringify(M))return;
    const row=rows.get(p.entry);
    const highlight=()=>{
     if(!row.open||!row.isConnected||component.selectedIndex!==j)return;
     const cell=row.querySelectorAll("tbody tr")[6*p.end+j]?.querySelectorAll("td")[p.key==="g"?0:1];
     if(cell){cell.dataset.critical187="";cell.style.background="#086b62";cell.scrollIntoView({block:"center"})}
    };
    if(!row.open)row.addEventListener("toggle",highlight,{once:true});
    row.open=true;
    row.firstElementChild.focus();
    row.firstElementChild.scrollIntoView({block:"center"});
    highlight();
   };
  };
  component.onchange();
 }
 function openEnds(entry,button,p,j){
    try{
     if(!button.isConnected||original!==M||snapshot!==JSON.stringify(M)||!current())throw Error("Analizi yenileyin.");
     const initial=p?selection188(p,j):null;
     const pair=stations185(entry.frame,stations);
     focus145(entry.frame,{system90:{stations:pair}},button,current,initial?.load??"G+Q",{ends:()=>entry.values},null,initial);
     const state=focusState125;
     state.ends185=true;
     state.restore153=()=>button.focus({preventScroll:true});
    }catch(e){msg(e.message)}
   };
 function addRow(entry){
  const row=make('details',undefined,list);
  row.dataset.floor186=String(entry.floor);
  row.dataset.ends184=entry.type;
  make('summary',entry.label,row).style.cssText='min-height:44px;overflow-wrap:anywhere';
  row.ontoggle=()=>{
   if(!row.open||row.childNodes.length>1)return;
   const button=make("button","Uçları kalıp planında göster",row);
   button.dataset.plan185=entry.id;
   button.onclick=()=>openEnds(entry,button);
   for(const [i,end] of ['Başlangıç','Bitiş'].entries()){
    const table=make('table',undefined,row);
    table.style.cssText='width:100%;font-size:13px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums';
    make('caption',end+' · '+(i?entry.frame.to:entry.frame.from),table);
    const head=make('tr',undefined,make('thead',undefined,table));
    for(const col of ['Yerel','G','G+Q','Δ'])make('th',col,head);
    const body=make('tbody',undefined,table);
    recovery62mKeys.forEach((key,j)=>{
     const tr=make('tr',undefined,body);
     make('th',key+(j<3?' (kN)':' (kN·m)'),tr);
     const v=entry.values[6*i+j];
     for(const x of [v.g,v.q,v.delta])make('td',(Math.abs(x)<.00005?0:x).toFixed(4),tr).style.textAlign='right';
    });
   }
  };
  return row;
 }
}

function stations185(frame,stations){
 const pair=stations.filter(s=>s.id===frame.from||s.id===frame.to);
 nodes145(frame,pair);
 if(pair.some(s=>s.element!==frame.element))throw Error('Analiz düğümü başka elemana ait.');
 return pair;
}

function index186(frames,types,floors){
 const byId=new Map();
 for(const group of types)for(const id of group.ids){
  if(byId.has(id))throw Error('Tekrarlı eleman kimliği.');
  byId.set(id,group);
 }
 return frames.map(entry=>{
  const source=byId.get(entry.frame.element);
  if(!source||source.type!==entry.type||!Number.isInteger(source.floor)||!floors[source.floor])
   throw Error('Çubuk katı doğrulanamadı.');
  return {...entry,floor:source.floor};
 });
}

function filter186(entries,floor,type){
 return entries.filter(e=>(floor===null||e.floor===floor)&&(!type||e.type===type));
}

function peak187(entries,j){
 if(!Number.isInteger(j)||j<0||j>=6)throw Error('Bileşen geçersiz.');
 let best=null;
 for(const entry of entries){
  if(entry.values.length!==12)throw Error('Eksik uç kuvveti.');
  for(const end of [0,1])for(const key of ['g','q']){
   const vector=Array.from({length:6},(_,k)=>entry.values[6*end+k]?.[key]);
   if(!vector.every(Number.isFinite))throw Error('Geçersiz uç kuvveti.');
   const magnitude=Math.abs(vector[j]);
   if(!best||magnitude>best.magnitude)best={entry,end,key,vector,magnitude,ties:1};
   else if(magnitude===best.magnitude)best.ties++;
  }
 }
 return best;
}

function peakText187(p,j){
 const {entry,end,key,vector,ties}=p;
 const value=i=>recovery62mKeys[i]+' '+Number(vector[i].toPrecision(9))+(i<3?' kN':' kN·m');
 const node=end?entry.frame.to:entry.frame.from;
 return ['En büyük |'+recovery62mKeys[j]+'| · '+value(j),entry.label+' · '+(end?'B':'A')+' · Düğüm '+node+' · '+(key==='g'?'G':'G+Q'),
  vector.map((_,i)=>value(i)).join(' · '),
  'Yerel uçlar · G ve G+Q ön incelemesi'+(ties>1?' · '+ties+' eşit sonuçtan ilki':'')].join('\n');
}

function selection188(p,j){
 if(!p||![0,1].includes(p.end)||!['g','q'].includes(p.key)||
    !Number.isInteger(j)||j<0||j>5||p.vector?.length!==6||
    !Array.from(p.vector).every((x,i)=>Number.isFinite(x)&&x===p.entry.values[6*p.end+i]?.[p.key])||
    Math.abs(p.vector[j])!==p.magnitude)
  throw Error('Kritik uç ve kuvvet tablosu uyuşmuyor.');
 return {pick:p.end+1,component:j+1,load:p.key==='g'?'G':'G+Q'};
}

function spans189(frames,peaks){
 const beams=new Map();
 for(const f of frames)if(f.type==='Kiriş'&&!beams.has(f.element))beams.set(f.element,f);
 return Array.from(beams.values(),f=>{
  try{
   const summary=summary152(f,peaks);
   const offsets=new Map(chain120(frames.filter(t=>t.element===f.element)).parts.map(t=>[t.f.id,t.offset]));
   const lines=summary.rows.map((p,i)=>{
    const col=p.name==='G'?'g':'q';
    const vector=p.pair.values.map(v=>v[col]);
    if(vector.length!==6||!vector.every(Number.isFinite))throw Error('Kesit kuvvetleri eksik.');
    const detail=vector.map((v,k)=>metrics80[k]+' '+Number(v.toPrecision(8))+(k<3?' kN':' kN·m')).join(' · ');
    const offset=offsets.get(p.f.id);
    position190(p,offset);
    return {cells:summary.data[i],detail,peak:p,offset};
   });
   const gaps=["My","Mz","Vy","Vz"].flatMap(key=>["min","max"].map(side=>{
    const {both,text}=compare191(lines,key,side);
    return [key,side==="min"?"Min":"Maks",...both.map(p=>p.name+" "+Number(p.distance.toPrecision(9))+" m"),text].join(" | ");
   }));
   return {element:f.element,title:summary.title[1],lines,text:[...summary.title,"Kritik kesit konumları · Kiriş başlangıcından",...gaps,summary.header.join(' | '),...lines.flatMap(r=>[r.cells.join(' | '),r.detail]),summary.note].join('\n')};
  }catch(e){
   const title=[f.label,f.name,f.element].join(' · ');
   return {element:f.element,title,error:e.message,text:title+' · Kritik kesit hesaplanamadı · '+e.message};
  }
 });
}

function panel189(area,spans,stations,current){
 const original=M,snapshot=JSON.stringify(M);
 if(!spans.length)return;
 const errors=spans.filter(b=>b.error);
 if(errors.length)make('p',errors.length+' kirişte kritik kesit hesabı eksik. Ayrıntıları kontrol edin.',area).style.color='#ffad88';
 const group=make('details',undefined,area);
 make('summary','Kiriş kritik kesitleri · '+spans.length,group);
 make('p','G ve G+Q · Uçlar ve açıklık boyunca yerel sınırlar. Mesafe kiriş başlangıcından ölçülür. Tasarım zarfı değildir.',group);
 const metric=select112(group,'Kesit bileşeni',['My','Mz','Vy','Vz']);
 const ids=[...new Set(spans.map(b=>b.floor))].sort((a,b)=>a-b);
 const floor=select112(group,'Kritik kiriş katı',['Tüm katlar',...ids.map(i=>(i+1)+' · '+M.floors[i].name)]);
 const loadPick=select112(group,'Sıralama yükü',['G+Q','G']);
 const limit=select112(group,'Kiriş sıralaması',['Model sırası','Maksimum · büyükten küçüğe','Minimum · küçükten büyüğe']);
 for(const s of [metric,floor,loadPick,limit])s.style.cssText='width:100%;min-height:44px;margin-bottom:6px';
 function bindSection(button,{peak,cells,offset}){
    button.onclick=()=>{
     try{
      if(!button.isConnected||original!==M||snapshot!==JSON.stringify(M)||!current())throw Error("Analizi yenileyin.");
      const p=row153(peak,cells);
      position190(p,offset);
      p.detail154=section154(p);
      const pair=stations185(p.f,stations);
      focus145(p.f,{system90:{stations:pair}},button,current,p.name,null,p,{span190:true});
      focusState125.restore153=()=>button.focus({preventScroll:true});
     }catch(e){msg(e.message)}
    };
 }
 const list=make('div',undefined,group);
 metric.onchange=floor.onchange=loadPick.onchange=limit.onchange=()=>{
  list.replaceChildren();
  const selected=spans.filter(b=>!floor.selectedIndex||b.floor===ids[floor.selectedIndex-1]);
  if(floor.selectedIndex){
   make('strong','Katın kritik kesitleri · '+metric.value+' · '+loadPick.value,list);
   if(selected.some(b=>b.error))make('p','Eksik kiriş sonucu nedeniyle kat sınırları gösterilemiyor.',list);
   else for(const side of ['min','max']){
    const change=change194(selected,metric.value,side);
    const {beam,line}=change.pair.find(x=>x.line.peak.name===loadPick.value);
    const [key,label,load,value,unit,distance]=line.cells;
    const button=make('button',[label,beam.title,key+' '+value+' '+unit,distance+' m','Planda göster'].join(' · '),list);
    button.style.cssText='width:100%;min-height:46px;text-align:left;white-space:normal;overflow-wrap:anywhere;margin:5px 0';
    button.dataset.leader193=side;
    const note=make("p",change.text,list);
    note.dataset.change194=side;
    note.style.overflowWrap="anywhere";
    const detail=make("small",line.detail,list);
    detail.dataset.vector193=side;
    detail.style.cssText="display:block;margin-bottom:10px;overflow-wrap:anywhere";
    bindSection(button,line);
    const other=change.pair.find(x=>x.line.peak.name!==loadPick.value);
    const alt=make("button",other.line.peak.name+" · "+other.beam.title+" · Planda göster",list);
    alt.dataset.other194=side;
    alt.style.cssText=button.style.cssText;
    bindSection(alt,other.line);
    for(const result of change.pair){
     for(const entry of result.near){
      const {line,beam}=entry;
      const btn=make("button",["≈ "+line.peak.name,beam.title+" (#"+beam.element+")",line.cells[5]+" m","Planda göster"].join(" · "),list);
      btn.dataset.near196=side;
      btn.dataset.element=beam.element;
      btn.style.cssText=button.style.cssText;
      bindSection(btn,line);
     }
     if(!result.tied)continue;
     const loadName=result.line.peak.name;
     make("strong",loadName+" · "+(result.peers.length+1)+" eşit kritik kiriş",list);
     for(const peer of result.peers){
      const {cells}=peer.line;
      const btn=make("button",[loadName,peer.beam.title+" (#"+peer.beam.element+")",cells[3]+" "+cells[4],cells[5]+" m","Planda göster"].join(" · "),list);
      btn.style.cssText=button.style.cssText;
      btn.dataset.peer195=side;
      btn.dataset.element=peer.beam.element;
      bindSection(btn,peer.line);
     }
    }
   }
  }
  const incomplete=selected.some(b=>b.error);
  const sorted=limit.selectedIndex&&!incomplete;
  if(limit.selectedIndex&&incomplete)make('p','Eksik sonuç var. Model sırası gösteriliyor.',list);
  const rows=sorted?rank192(selected,metric.value,limit.selectedIndex===1?'max':'min',loadPick.value):selected.map(beam=>({beam}));
  for(const [i,{beam,line}] of rows.entries()){
   const box=make('details',undefined,list);
   box.dataset.span189='';
   const prefix=line?(i+1)+'. '+line.cells.slice(0,5).join(' ')+' · '+line.cells[5]+' m · ':'';
   make('summary',prefix+beam.title,box).style.cssText='min-height:44px;overflow-wrap:anywhere';
   if(beam.error){make('p',beam.text,box);continue}
   for(const side of ['min','max']){
    const key=metric.value;
    const compare=make('button',(side==='min'?'Minimum':'Maksimum')+' · G ve G+Q planda',box);
    compare.dataset.compare191=side;
    compare.style.cssText='width:100%;min-height:44px;margin:4px 0';
    compare.onclick=()=>{
     try{
      if(!compare.isConnected||original!==M||snapshot!==JSON.stringify(M)||!current())throw Error('Analizi yenileyin.');
      const {both,text}=compare191(beam.lines,key,side);
      for(const p of both){
       section154(p);
       stations185(p.f,stations);
      }
      const first=both[0];
      focus145(first.f,{system90:{stations}},compare,current,first.name,null,{...first,both},{span190:true});
      const state=focusState125;
      state.restore153=()=>compare.focus({preventScroll:true});
      make('strong',text,state.box).dataset.gap191='';
      resize();fit();render();
     }catch(e){msg(e.message)}
    };
   }
   for(const {cells,detail,peak,offset} of beam.lines){
    const [key,side,load,v,unit,distance,id,x]=cells;
    if(key!==metric.value)continue;
    const card=make('div',undefined,box);
    card.dataset.limit189='';
    card.style.cssText='background:#132534;padding:10px;margin:6px 0;overflow-wrap:anywhere';
    make('strong',[load,key,side,v+' '+unit].join(' · '),card);
    make('div',distance+' m · Parça '+id+' · x '+x+' m',card);
    make('small',detail,card);
    const button=make("button","Kesiti planda göster",card);
    button.style.cssText="width:100%;min-height:44px;margin-top:6px";
    bindSection(button,{peak,cells,offset});
   }
  }
 };
 metric.onchange();
}

function position190(p,offset){
 const {x,distance,f,xyz}=p;
 if(![x,distance,offset,f.lengthM].every(Number.isFinite)||offset<0||x<0||x>f.lengthM||f.lengthM<=0||
    Math.abs(distance-offset-x)>1e-7||xyz.length!==3)
  throw Error('Kiriş ve parça mesafeleri uyuşmuyor.');
 for(let i=0;i<3;i++){
  const v=f.start80[i]+(f.end80[i]-f.start80[i])*x/f.lengthM;
  if(!Number.isFinite(v)||!Number.isFinite(xyz[i])||Math.abs(v-xyz[i])>1e-7)
   throw Error('Kesit parça üzerinde değil.');
 }
 return xyz;
}

function compare191(lines,key,side){
 const selected=lines.filter(r=>r.peak.key===key&&r.peak.side===side);
 const both=selected.map(r=>r.peak);
 if(both.length!==2)throw Error('İki yük durumu gerekli.');
 same151(both);
 for(const {peak,offset} of selected)position190(peak,offset);
 const distance=Math.abs(both[1].distance-both[0].distance);
 const text=distance===0?'Aynı konum':'Kiriş boyunca aralık '+Number(distance.toPrecision(7))+' m';
 return {both,distance,text};
}

function rank192(beams,key,side,load){
 if(!['My','Mz','Vy','Vz'].includes(key)||!['min','max'].includes(side)||!['G','G+Q'].includes(load))
  throw Error('Geçersiz kiriş sıralaması.');
 const entries=[];
 for(const beam of beams){
  if(beam.error)continue;
  const matches=beam.lines.filter(({peak:p})=>p.key===key&&p.side===side&&p.name===load);
  if(matches.length!==1||!Number.isFinite(matches[0].peak.value))throw Error('Kritik değer eksik veya tekrarlı.');
  entries.push({beam,line:matches[0]});
 }
 return entries.sort((a,b)=>(side==='min'?1:-1)*(a.line.peak.value-b.line.peak.value));
}

function floors192(spans,types,floors){
 const groups=new Map(),owners=new Map();
 for(const t of types)if(t.type==='Kiriş')for(const id of t.ids){
  if(owners.has(id)||!floors[t.floor])throw Error('Kiriş katı belirsiz.');
  owners.set(id,t.floor);
 }
 for(const beam of spans){
  const floor=owners.get(beam.element);
  if(!owners.delete(beam.element))throw Error('Kiriş kimliği eşleşmedi.');
  beam.floor=floor;
  if(!groups.has(floor))groups.set(floor,[]);
  groups.get(floor).push(beam);
 }
 if(owners.size)throw Error('Eksik kiriş sonucu.');
 const lines=['Kat bazında kiriş sınırları · Yerel eksenler · Eşitlikte tüm kirişler · ≈ yalnız gösterim için, fark ≤ 10⁻¹² × max(1, |uç değer|)'];
 for(const [floor,beams] of groups){
  const label=(floor+1)+' · '+floors[floor].name;
  if(beams.some(b=>b.error)){lines.push(label+' · Eksik kesit nedeniyle kat sınırları hesaplanamadı.');continue}
  for(const key of ["My","Mz","Vy","Vz"])for(const side of ["min","max"])lines.push(label+" · "+change194(beams,key,side).text);
  for(const key of ['My','Mz','Vy','Vz'])for(const side of ['min','max'])for(const load of ['G','G+Q']){
   const first=leader193(beams,key,side,load);
   for(const {beam,line} of [first,...first.peers])
    lines.push([label,beam.element,...line.cells].join(' | '));
  }
 }
 return lines.join('\n');
}

function leader193(beams,key,side,load){
 if(!beams.length||beams.some(b=>b.error))return null;
 const floor=beams[0].floor;
 if(!Number.isInteger(floor)||floor<0||beams.some(b=>b.floor!==floor))
  throw Error('Kiriş katları eşleşmedi.');
 const [best,...rest]=rank192(beams,key,side,load);
 const peers=rest.filter(r=>r.line.peak.value===best.line.peak.value);
 const extreme=best.line.peak.value;
 // Display only, in the component’s current units. Preserve the unrounded leader.
 const tolerance=1e-12*Math.max(1,Math.abs(extreme));
 const near=rest.filter(({line:{peak}})=>peak.value!==extreme&&Math.abs(peak.value-extreme)<=tolerance);
 for(const {beam,line} of [best,...peers,...near]){
  if(line.peak.f.element!==beam.element)throw Error("Kritik kesit başka kirişe ait.");
 }
 return {...best,tied:peers.length>0,peers,near};
}

function change194(beams,key,side){
 const pair=['G','G+Q'].map(load=>leader193(beams,key,side,load));
 if(pair.some(x=>!x))return null;
 const [a,b]=pair;
 const describe=({beam,line:{cells,peak}})=>{
  if(!Number.isFinite(peak.distance)||peak.distance<0)throw Error('Kesit konumu geçersiz.');
  return peak.name+' '+beam.title+' (#'+beam.element+') '+cells[3]+' '+cells[4]+' @ '+cells[5]+' m';
 };
 const status=a.near.length||b.near.length?'Sayısal olarak yakın sonuçlar (≈), kesin sıralama yorumu yapılmadı':a.tied||b.tied?'Eşit kritik değerler':
  a.beam.element!==b.beam.element?'Kritik kiriş değişti':
  a.line.peak.distance!==b.line.peak.distance?'Aynı kirişte kritik kesit değişti':'Kritik kiriş ve kesit aynı';
 return {pair,text:[key+' '+side,status,...pair.flatMap(r=>[r,...r.peers].map(describe).concat(r.near.map(x=>'≈ '+describe(x)+' Δ='+Math.abs(x.line.peak.value-r.line.peak.value).toExponential(3)+' '+x.line.cells[4])))].join(' · ')};
}

function transfer197(model,res,name){
 const reactions=res.reaction197,links=new Map(),springs=new Map(),seen=new Set();
 if(!['G','G+Q'].includes(name)||reactions?.length!==model.system90.dofCount)
  throw Error('Kat bağlantı tepkileri eksik.');
 for(const c of res.contacts){
  if(seen.has(c.dof)||!Number.isFinite(c.reactionKN))throw Error('Yay tepkisi geçersiz.');
  seen.add(c.dof);
  springs.set(c.dof-1,c.reactionKN);
 }
 const loads=loads161(model,(floor,type,id,g,q,label,i)=>{
  if(!Number.isFinite(reactions[i]))throw Error('Düşey tepki geçersiz.');
  if(!links.has(floor))links.set(floor,{link:0,spring:0});
  const r=links.get(floor);
  r.link+=reactions[i];
  if(springs.has(i)){r.spring+=springs.get(i);springs.delete(i)}
 });
 if(springs.size||!seen.size)throw Error('Yay düğümü eşleşmedi.');
 return loads.map(({floor,g,q})=>{
  const {link,spring}=links.get(floor),load=g+(name==='G'?0:q);
  const residual=load+link+spring;
  const tol=1e-6*Math.max(1,Math.abs(load),Math.abs(link),Math.abs(spring));
  if(!Number.isFinite(residual))throw Error('Kat dengesi geçersiz.');
  return {floor,load,link,spring,residual,tol,ok:Math.abs(residual)<=tol};
 });
}

function lines197(balances,floors){
 return balances.flatMap(b=>{
  let net=0;
  return [...b.transfer197].reverse().map(r=>{
   net+=r.link;
   const label=r.floor===-1?'Temel':(r.floor+1)+' · '+floors[r.floor].name;
   const fmt=v=>Number(v.toPrecision(10));
   const text=[b.name,label,'Yük '+fmt(r.load),'Net bağlantı '+fmt(r.link),'Yay '+fmt(r.spring),
    'Fark '+r.residual.toExponential(3),'Tolerans '+r.tol.toExponential(3),
    ...(r.floor<0?[]:['Kat ve üstü net bağlantı '+fmt(net)])].join(' · ');
   return {floor:r.floor,text};
  });
 });
}
function report197(balances,floors){
 return ['Kat düşey dengesi · kN · Yukarı pozitif',
  'Elemanların kayıtlı katına göre yük + net bağlantı + yay = fark. Kat ve üstü toplamı tekil kolon kuvveti değildir.',
  ...lines197(balances,floors).map(r=>r.text),...report198(balances),...balances.flatMap(b=>lines199(b).map(x=>x.text)),...upperLines205(balances).map(x=>x.text)].join('\n');
}

function panel197(area,balances,floors){
 const rows=lines197(balances,floors);
 const ids=balances[0].transfer197.map(r=>r.floor);
 const group=make('details',undefined,area);
 make('summary','Kat düşey dengesi · G ve G+Q',group);
 make('p','kN · Yukarı pozitif. Kayıtlı katın yükü + net bağlantı + yay = fark. Kat ve üstü toplamı tekil kolon kuvveti değildir.',group);
 const pick=select112(group,'Denge katı',ids.map(i=>i<0?'Temel':(i+1)+' · '+floors[i].name));
 pick.style.cssText='width:100%;min-height:44px';
 const list=make('div',undefined,group);
 pick.onchange=()=>{
  list.replaceChildren();
  for(const row of rows)if(row.floor===ids[pick.selectedIndex]){
   const p=make('p',row.text,list);
   p.dataset.balance197=row.floor;
   p.style.overflowWrap='anywhere';
  }
 };
 pick.selectedIndex=Math.max(0,ids.indexOf(fi));
 pick.onchange();
}

function column198(k,res,lambda,indirect=false){
 const nodes=new Map(k.stations.map(n=>[n.id,n])),byZ=new Map();
 for(const f of res.frames){
  if(f.type!=='Kolon'||Math.abs(f.axes[0][2]-1)>1e-12||Math.hypot(f.axes[0][0],f.axes[0][1])>1e-12)continue;
  const n=nodes.get(f.from);
  if(!n||n.element!==f.element||byZ.has(n.dofs[2]))throw Error('Kolon alt düğümü belirsiz.');
  byZ.set(n.dofs[2],{id:f.element,label:f.label,name:f.name,end:f.localEndForces[0],
   link:res.reaction197[n.dofs[2]-1],base:0,offset:0,other:0,found:false});
 }
 k.constraints.forEach((c,j)=>{
  for(const t of c.terms){
   const r=byZ.get(t.dof);
   if(!r)continue;
   const v=t.coef*lambda[j];
   if(c.kind==='finite-area-column-translation'){r.base+=v;r.found=true}
   else if(c.kind==='documented-timoshenko-collocation'){r.offset+=v;r.intermediate=true}
   else r.other+=v;
  }
 });
 const rows=[...byZ.values()].filter(r=>indirect?!r.found&&r.intermediate:r.found);
 for(const r of rows){
  r.residual=r.base+r.offset+r.other-r.link;
  if(![r.end,r.link,r.residual].every(Number.isFinite)||Math.abs(r.residual)>1e-6*Math.max(1,Math.abs(r.link)))
   throw Error('Kolon bağlantı tepkileri uyuşmadı.');
  r.delta=r.link-r.end;
 }
 return rows;
}

function report198(balances){
 const fmt=v=>Number(v.toPrecision(10));
 return ['Kolon alt düğümü · Global Z · kN · Yukarı pozitif',
  'Temel + ara bağlantı + diğer kısıtlar = net tepki. Uç farkı = net tepki − kolon alt uç kuvveti.',
  ...balances.flatMap(b=>{
   if(b.error198)return [b.name+' · Ayrıştırma başarısız · '+b.error198];
   const rows=b.columns198;
   if(!rows?.length)return [b.name+' · Alan bağlantılı düşey kolon bulunamadı.'];
   const line=(label,r)=>[b.name,label,'Temel '+fmt(r.base),'Ara bağlantı '+fmt(r.offset),'Diğer '+fmt(r.other),
    'Net tepki '+fmt(r.link),'Kolon ucu '+fmt(r.end),'Uç farkı '+fmt(r.delta),'Denge artığı '+r.residual.toExponential(3)].join(' · ');
   const sums={};
   for(const key of ['base','offset','other','link','end','delta','residual'])sums[key]=rows.reduce((a,r)=>a+r[key],0);
   return [line('Bağlı kolonlar toplamı',sums),...rows.map(r=>line(r.label+' · '+r.name+' ['+r.id+']',r))];
  })];
}

function panel198(area,balances){
 const box=make('details',undefined,area);
 make('summary','Kolon alt ucu ve temel tepkisi',box);
 const pick=select112(box,'Kolon tepki yükü',balances.map(b=>b.name));
 pick.style.cssText='width:100%;min-height:44px';
 const list=make('div',undefined,box);
 pick.onchange=()=>{
  list.replaceChildren();
  for(const text of report198([balances[pick.selectedIndex]])){
   const p=make('p',text,list);
   p.dataset.column198='1';
   p.style.overflowWrap='anywhere';
  }
 };
 pick.onchange();
}

function sources199(k,res,lambda,rows){
 const targets=new Map(rows.map(r=>[r.id,{row:r,parts:[]}]));
 const nodes=new Map(k.stations.map(n=>[n.id,n])),beams=new Map(),columns=new Map();
 for(const f of res.frames){
  if(f.type==='Kiriş'){
   for(const node of [f.from,f.to]){
    const n=nodes.get(node);
    if(!n||n.element!==f.element)throw Error('Kiriş düğümü eşleşmedi.');
    beams.set(n.dofs[2],{id:f.element,name:f.name,label:f.label,node});
   }
  }else if(f.type==='Kolon'&&targets.has(f.element)){
   const n=nodes.get(f.from);
   if(n)columns.set(n.dofs[2],{target:targets.get(f.element),lower:n,upper:nodes.get(f.to)});
  }
 }
 k.constraints.forEach((c,j)=>{
  if(c.kind!=='documented-timoshenko-collocation')return;
  for(const term of c.terms){
   const ends=columns.get(term.dof);
   if(!ends)continue;
   const {target:dst,lower,upper}=ends;
   const matches=c.terms.filter(t=>beams.has(t.dof)&&t.coef!==0);
   if(matches.length!==1)throw Error('Tek bir kaynak kiriş belirlenemedi.');
   const source=matches[0],force=source.coef*lambda[j],factor=term.coef/source.coef;
   const part={...beams.get(source.dof),force,factor,value:force*factor};
   part.balance=joint200(c,lower,upper,source,part);
   part.geometry=geometry202(lower,nodes.get(part.node),upper,part.factor,part.balance.factor);
   dst.parts.push(part);
  }
 });
 return [...targets.values()].map(({row,parts})=>{
  const diff=parts.reduce((s,p)=>s+p.value,0)-row.offset;
  if(!Number.isFinite(diff)||Math.abs(diff)>1e-8*Math.max(1,Math.abs(row.offset)))
   throw Error('Kaynak kiriş toplamı uyuşmadı.');
  return {id:row.id,name:row.name,label:row.label,parts,diff};
 });
}

function lines199(b){
 if(b.error198||b.error199)return [{text:b.name+' · Kaynak incelemesi başarısız · '+(b.error198||b.error199)}];
 const fmt=x=>Number(x.toPrecision(10));
 return (b.sources199||[]).flatMap(c=>{
  const dest=c.label+' · '+c.name+' ['+c.id+']';
  if(!c.parts.length)return [{id:c.id,text:b.name+' · '+dest+' · Ara kiriş bağlantısı yok.'}];
  return c.parts.map(p=>({id:c.id,beam:p.id,node:p.node,balance:p.balance,geometry:p.geometry,project:p.project,text:[b.name,'Kiriş '+p.label+' · '+p.name+' ['+p.id+']',
   'Düğüm '+p.node,'→ '+dest,'Kiriş bağlantı tepkisi '+fmt(p.force)+' kN',
   'Alt düğüm katsayısı '+fmt(p.factor),'Alt düğüm katkısı '+fmt(p.value)+' kN',text200(p.balance),text202(p.geometry),text203(p.project)].join(' · ')}));
 });
}

function panel199(area,balances,result,current){
 const original=M,snapshot=JSON.stringify(M);
 const box=make('details',undefined,area);
 make('summary','Kirişlerden kolon alt düğümüne katkılar',box);
 make('p','Global Z · Yukarı pozitif. Kiriş tepkisi + alt pay + üst pay = düşey artık. Katsayı toplamı ve kot oranı için sınır 10⁻¹⁰. Dengede sayılan satırlar kuvvet, oran ve proje kotu kontrollerini geçti.',box);
 const ids=new Map();
 for(const b of balances)for(const c of b.sources199||[])ids.set(c.id,c.label+' · '+c.name+' ['+c.id+']');
 const pick=select112(box,'Katkı alınan kolon',['Tüm kolonlar',...ids.values()]);
 const issues=select112(box,"Bağlantı durumu",["Tüm bağlantılar","Hatalı veya kontrol dışı"]);
 issues.style.cssText="width:100%;min-height:44px";
 pick.style.cssText='width:100%;min-height:44px';
 const list=make('div',undefined,box);
 issues.onchange=pick.onchange=()=>{
  list.replaceChildren();
  const id=[...ids.keys()][pick.selectedIndex-1];
  for(const b of balances){
   const rows=lines199(b);
   const shown=rows.filter(r=>!pick.selectedIndex||r.id===id||r.id===undefined);
   if(shown.length){
    const count=ok=>shown.filter(r=>status202(r)===ok).length;
    const pass=count(true),fail=count(false),missing=shown.length-pass-fail;
    const summary=make("strong",b.name+" · Dengede "+pass+" · Hatalı "+fail+" · Kontrol dışı "+missing,list);
    summary.dataset.joint200=b.name;
    if(issues.selectedIndex&&!fail&&!missing)make("p",b.name+" · İncelenecek bağlantı yok.",list);
    if(fail||missing)summary.style.color="#ffad88";
   }
   if(!rows.length)make('p',b.name+' · Alan bağlantılı düşey kolon bulunamadı.',list);
   for(const row of rows){
    if(pick.selectedIndex&&row.id!==undefined&&row.id!==id)continue;
    if(issues.selectedIndex&&status202(row))continue;
    const p=make('p',row.text,list);
    p.dataset.source199=row.id??'';
    if(row.beam!=null)buttons201(list,row,b.name,result,()=>original===M&&snapshot===JSON.stringify(M)&&current(),current);
    if(!status202(row))p.style.color='#ffad88';
    p.style.overflowWrap='anywhere';
   }
  }
 };
 pick.onchange();
}

function joint200(c,lower,upper,source,part){
 if(!upper||upper.element!==lower.element||upper.dofs[2]===lower.dofs[2])
  return {error:'Üst düğüm eşleşmedi.'};
 const terms=c.terms.filter(t=>t.dof===upper.dofs[2]);
 if(terms.length!==1||c.terms.filter(t=>t.dof===lower.dofs[2]).length!==1)
  return {error:'Düğüm katsayısı eksik veya tekrarlı.'};
 const factor=terms[0].coef/source.coef,value=part.force*factor;
 const residual=part.force+part.value+value;
 const tol=1e-8*Math.max(1,Math.abs(part.force));
 if(![factor,value,residual,tol].every(Number.isFinite))return {error:'Geçersiz düğüm kuvveti.'};
 const ok=Math.abs(residual)<=tol&&Math.abs(1+part.factor+factor)<=1e-10;
 return {lower:lower.id,upper:upper.id,factor,value,residual,tol,ok};
}

function text200(b){
 if(!b||b.error)return 'Denge incelenemedi · '+(b?.error||'Üst düğüm eksik.');
 const fmt=v=>Number(v.toPrecision(10));
 return ['Alt / üst düğüm '+b.lower+' / '+b.upper,'Üst düğüm katsayısı '+fmt(b.factor),
  'Üst düğüm katkısı '+fmt(b.value)+' kN','Düşey artık '+b.residual.toExponential(3)+' kN',
  'Sınır '+b.tol.toExponential(3)+' kN',b.ok?'Düğüm dengesi sağlandı':'UYARI · Düğüm dengesi veya katsayı hatası'].join(' · ');
}

function target201(frames,row,kind){
 const beam=kind==='beam',b=row.balance;
 if(!['beam','lower','upper'].includes(kind))throw Error('Hedef tanımsız.');
 const id=beam?row.beam:row.id,node=beam?row.node:b?.[kind];
 if(id==null||node==null)throw Error('Düğüm kimliği eksik.');
 const matches=frames.filter(({frame:f})=>f.element===id&&f.type===(beam?'Kiriş':'Kolon')&&
  f.from!==f.to&&(beam?(f.from===node||f.to===node):(f.from===b.lower&&f.to===b.upper)));
 if(matches.length!==1)throw Error('Bağlantı tek bir çubukla eşleşmedi.');
 const entry=matches[0];
 return {entry,pick:entry.frame.from===node?1:2};
}

function buttons201(list,row,load,result,valid,current){
 const bar=make('div',undefined,list);
 bar.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
 for(const [kind,label] of [['beam','Kiriş ucu'],['lower','Kolon alt'],['upper','Kolon üst']]){
  const button=make('button',label,bar);
  button.style.minHeight='44px';
  button.dataset.plan201=kind;
  button.setAttribute('aria-label',label+' · '+load+' · Planda göster');
  if(kind!=='beam'&&row.balance?.[kind]==null)button.disabled=true;
  button.onclick=()=>{
   try{
    if(!button.isConnected||!valid())throw Error('Analizi yenileyin.');
    const {entry,pick}=target201(result.frames,row,kind);
    const stations=stations185(entry.frame,result.stations);
    focus145(entry.frame,{system90:{stations}},button,current,load,{ends:()=>entry.values},null,{pick,component:0,span190:true});
    focusState125.restore153=()=>button.focus({preventScroll:true});
   }catch(e){msg(e.message)}
  };
 }
}

function geometry202(lower,beam,upper,a,b){
 const z=[lower,beam,upper].map(n=>n?.xyzM?.[2]);
 if(!z.every(Number.isFinite))return {error:'Düğüm kotu eksik.'};
 const [lo,x,hi]=z,h=hi-lo;
 if(!(h>0)||!Number.isFinite(h)||x<lo||x>hi)
  return {z,ok:false,error:'Kolon kot sırası veya bağlantı kotu hatalı.'};
 if(![a,b].every(Number.isFinite))return {z,error:'Bağlantı katsayısı eksik.'};
 const bottom=(hi-x)/h,top=(x-lo)/h;
 const diff=Math.max(Math.abs(a+bottom),Math.abs(b+top));
 return {z,bottom,top,diff,ok:diff<=1e-10};
}

function text202(g){
 const fmt=x=>Number(x.toPrecision(10));
 const label=g?.z?'Z (alt / kiriş / üst) '+g.z.map(fmt).join(' / ')+' m · ':'';
 if(g?.error)return label+g.error;
 if(!g)return 'Kot denetimi yapılmadı.';
 return label+'Geometrik pay (alt / üst) '+fmt(g.bottom)+' / '+fmt(g.top)+
  ' · En büyük katsayı farkı '+g.diff.toExponential(3)+' · Sınır 10⁻¹⁰ · '+
  (g.ok?'Kot oranı uyumlu':'UYARI · Kot oranı uyuşmuyor');
}

function status202(row){
 const checks=[row.balance?.ok,row.geometry?.ok,row.project?.ok];
 if(checks.includes(false))return false;
 return checks.every(x=>x===true)?true:undefined;
}

function project203(m,columns){
 const refs=new Map(),floors=m.floors;
 const ground=Math.max(0,floors.findIndex(f=>f.ground===true));
 let z=Number(m.datum??0);
 for(let i=0;i<ground;i++)z-=floors[i].h;
 floors.forEach((floor,i)=>{
  const top=z+floor.h;
  floor.e.forEach((e,j)=>{
   if(e.type==='Kolon'||e.type==='Kiriş')
    refs.set(i+':'+j+':'+e.id,{type:e.type,h:e.h,lo:z,top,i});
  });
  z=top;
 });
 for(const c of columns)for(const p of c.parts){
  const col=refs.get(c.id),beam=refs.get(p.id),actual=p.geometry?.z;
  if(col?.type!=='Kolon'||beam?.type!=='Kiriş'||!Array.isArray(actual)||actual.length!==3||
     ![col.lo,col.top,beam.top,beam.h,...actual].every(Number.isFinite)||beam.h<=0||col.top<=col.lo){
   p.project={error:'Proje elemanı veya kot verisi eksik.'};
   continue;
  }
  const expected=[col.lo,beam.top-beam.h/2,col.top].map(v=>v/100);
  const diff=Math.max(...expected.map((v,i)=>Math.abs(v-actual[i])));
  p.project={expected,depth:beam.h,diff,ok:col.i===beam.i&&diff<=1e-7};
 }
}

function text203(r){
 if(!r||r.error)return r?.error||'Proje kotları incelenemedi.';
 return 'Proje Z (alt / kiriş / üst) '+r.expected.join(' / ')+' m · Kiriş yüksekliği '+r.depth+
  ' cm · En büyük kot farkı '+r.diff.toExponential(3)+' m · Sınır 10⁻⁷ m · '+
  (r.ok?'Proje kotları uyumlu':'UYARI · Kat veya proje kotu uyuşmuyor');
}

function coverage204(project,frames,k,balances){
 const stations=new Map(),owners=new Map(),links=new Map(),bases=new Set(),groups=new Map();
 for(const n of k.stations){
  stations.set(n.id,stations.has(n.id)?null:n);
  owners.set(n.dofs[2],n.element);
 }
 for(const f of frames)if(f.type==='Kiriş'){
  if(!groups.has(f.element))groups.set(f.element,[]);
  groups.get(f.element).push(f);
 }
 for(const c of k.constraints)for(const t of c.terms){
  if(!t.coef||!owners.has(t.dof))continue;
  if(c.kind==='finite-area-column-translation')bases.add(owners.get(t.dof));
  if(!links.has(t.dof))links.set(t.dof,[]);
  links.get(t.dof).push(c);
 }
 const eligible=new Set(bases);
 for(const f of frames)if(f.type==='Kolon'&&Math.abs(f.axes[0][2]-1)<=1e-12&&Math.hypot(...f.axes[0].slice(0,2))<=1e-12)eligible.add(f.element);
 const reports=balances.map(b=>{
  const index=new Map();
  for(const col of [...(b.sources199||[]),...(b.upper205||[])])for(const p of col.parts){
   const key=JSON.stringify([p.id,p.node]);
   if(!index.has(key))index.set(key,[]);
   index.get(key).push(col.id);
  }
  return {b,index};
 });
 const rows=[];
 project.floors.forEach((floor,i)=>floor.e.forEach((e,j)=>{
  if(e.type!=='Kiriş')return;
  const id=i+':'+j+':'+e.id;
  let ends=[],error;
  try{
   const parts=chain120(groups.get(id)||[]).parts;
   ends=[parts[0].f.from,parts[parts.length-1].f.to];
  }catch(err){error=err.message}
  for(const side of [0,1]){
   const node=ends[side],n=stations.get(node);
   function check(){
    if(error||!n||n.element!==id)return ['Eksik',error||'Analiz düğümü eşleşmedi'];
    const constraints=links.get(n.dofs[2])||[];
    if(!constraints.length)return ['İncele','Düşey bağlantı yok, serbest uç olabilir'];
    const ids=new Set();
    for(const c of constraints)if(c.kind==='documented-timoshenko-collocation')
     for(const t of c.terms)if(t.coef&&eligible.has(owners.get(t.dof)))ids.add(owners.get(t.dof));
    if(!ids.size)return ['Kapsam dışı','Düşey kolon ara bağlantısı bulunamadı'];
    if(ids.size!==1)return ['İncele','Birden çok kolon adayı'];
    const [col]=ids;
    for(const name of ['G','G+Q']){
     const cases=reports.filter(r=>r.b.name===name);
     if(cases.length!==1)return ['Eksik',name+' yük durumu belirsiz'];
     const [{b,index}]=cases;
     if(b.error198||(bases.has(col)?b.error199:b.error205))return ['İncele',name+' ayrıştırma başarısız'];
     const matches=index.get(JSON.stringify([id,node]))||[];
     if(!matches.length)return ['Eksik',name+' katkı kaydı yok'];
     if(matches.length!==1||matches[0]!==col)return ['İncele',name+' kolon eşleşmesi belirsiz'];
    }
    return ['Eşleşti','G ve G+Q · '+col];
   }
   const [status,reason]=check();
   rows.push({floor:i,id,node,side,status,reason,text:[floor.name,e.name+' ['+id+']',side?'B':'A',node??'—',status,reason].join(' · ')});
  }
 }));
 return rows;
}

function summary204(rows){
 return 'Kiriş uç kayıtları · '+rows.length+' uç · '+['Eşleşti','Eksik','İncele','Kapsam dışı'].map(s=>s+' '+rows.filter(r=>r.status===s).length).join(' · ');
}

function panel204(area,rows){
 if(!rows.length)return;
 const box=make('details',undefined,area);
 const issue=r=>r.status==='Eksik'||r.status==='İncele';
 box.open=rows.some(issue);
 make('summary',summary204(rows),box);
 make('p','Eşleşme, düşey kolonun ara düğümünde iki yük kaydının bulunduğunu gösterir. Kuvvet ve kot kontrolleri ayrıca değerlendirilir.',box);
 const filter=select112(box,'Uç kaydı durumu',['Tümü','Eksik','İncele','Kapsam dışı','Eşleşti']);
 filter.style.cssText='width:100%;min-height:44px';
 const list=make('div',undefined,box);
 filter.onchange=()=>{
  list.replaceChildren();
  for(const r of rows){
   if(filter.selectedIndex&&r.status!==filter.value)continue;
   const p=make('p',r.text,list);
   p.dataset.coverage204=r.status;
   p.style.overflowWrap='anywhere';
   if(issue(r))p.style.color='#ffad88';
  }
  if(!list.childElementCount)make('p','Bu durumda uç kaydı yok.',list);
 };
 filter.onchange();
}

function upperLines205(balances){
 return balances.flatMap(b=>lines199({name:b.name,sources199:b.upper205,error199:b.error205})
  .map(row=>({...row,load:b.name,text:'Dolaylı bağlantı · '+row.text})));
}

function panel205(area,result,current){
 const rows=upperLines205(result.balances);
 if(!rows.length)return;
 const original=M,snapshot=JSON.stringify(M);
 const box=make('details',undefined,area);
 make('summary','Dolaylı kolon bağlantıları · Kiriş uçları',box);
 make('p','Temele doğrudan alan bağlantısı olmayan düşey kolonlar. Bu katkılar temel tepkisi toplamına eklenmez.',box);
 const select=select112(box,'Dolaylı bağlantı yükü',['G','G+Q']);
 select.style.cssText='width:100%;min-height:44px';
 const list=make('div',undefined,box);
 select.onchange=()=>{
  list.replaceChildren();
  for(const row of rows.filter(r=>r.load===select.value)){
   const p=make('p',row.text,list);
   p.dataset.indirect205=row.id??'';
   p.style.overflowWrap='anywhere';
   if(!status202(row))p.style.color='#ffad88';
   if(row.beam!=null)buttons201(list,row,row.load,result,()=>original===M&&snapshot===JSON.stringify(M)&&current(),current);
  }
  if(!list.childElementCount)make('p','Bu yük için kayıt yok.',list);
 };
 select.onchange();
}

function continuity206(project,frames,k){
 const nodes=new Map(),links=new Map(),byId=new Map(),rows=[];
 for(const n of k.stations)nodes.set(n.id,nodes.has(n.id)?null:n);
 for(const f of frames)if(f.type==='Kolon')byId.set(f.element,byId.has(f.element)?null:f);
 for(const c of k.constraints)if(c.kind==='continuity-column-column')for(const t of c.terms){
  if(!links.has(t.dof))links.set(t.dof,[]);
  links.get(t.dof).push(c);
 }
 const floors=project.floors.map((floor,i)=>floor.e.flatMap((e,j)=>{
  if(e.type!=='Kolon')return [];
  const id=i+':'+j+':'+e.id,f=byId.get(id);
  const node=key=>{
   const n=nodes.get(f?.[key]);
   return n?.element===id&&n.xyzM?.length===3&&n.xyzM.every(Number.isFinite)&&
    n.dofs?.length===6&&new Set(n.dofs).size===6&&n.dofs.every(x=>Number.isInteger(x)&&x>0)?n:null;
  };
  return [{id,name:e.name,floor:i,label:floor.name,start:node('from'),end:node('to')}];
 }));
 for(let i=1;i<floors.length;i++)for(const u of floors[i]){
  const a=u.start;
  const candidates=a?floors[i-1].filter(l=>l.end&&Math.hypot(...a.xyzM.map((x,j)=>x-l.end.xyzM[j]))<=1e-7):[];
  const l=candidates.length===1?candidates[0]:null;
  const missing=[];
  let reason=!a?'Üst kolon alt düğümü eksik veya belirsiz':candidates.length>1?'Birden çok alt kolon adayı':
   !l?'Aynı konumda alt kolon bulunamadı. Diğer taşıyıcıları inceleyin.':'';
  if(l){
   const b=l.end;
   for(const [j,d] of a.dofs.entries()){
    const other=b.dofs[j],cs=links.get(d)||[],c=cs[0];
    const t=c?.terms.find(x=>x.dof===d),v=c?.terms.find(x=>x.dof===other);
    if(d===other||cs.length!==1||links.get(other)?.length!==1||c.terms.length!==2||
       c.rhs!==0||c.unit!==(j<3?'m':'rad')||!Number.isFinite(t?.coef)||!t.coef||t.coef!==-v?.coef)
     missing.push(['X','Y','Z','Rx','Ry','Rz'][j]);
   }
   if(missing.length)reason='Eksik veya uyumsuz kısıt · '+missing.join(', ');
  }
  const label=c=>c.label+' · '+c.name+' ['+c.id+']';
  const text=[label(u),a?'Alt uç '+a.id+' · Z '+a.xyzM[2]+' m':'',l?'→ '+label(l)+' · Üst uç '+l.end.id:'',
   reason?'İncele · '+reason:'6/6 doğrudan kısıt eşleşti'].filter(Boolean).join(' · ');
  rows.push({upper:u.id,lower:l?.id,a:a?.dofs[2],b:l?.end.dofs[2],floor:i,missing,ok:!reason,text});
 }
 return rows;
}

function summary206(rows){
 const count=rows.filter(r=>r.ok).length;
 return 'Katlar arası kolon bağlantıları · '+(rows.length?
  'Eşleşti '+count+' · İncele '+(rows.length-count):'Üst kat kolonu yok');
}

function panel206(area,result,current){
 const rows=result.continuity,original=M,snapshot=JSON.stringify(M);
 const box=make('details',undefined,area);
 make('summary',summary206(rows),box);
 if(!rows.length)return;
 const review=r=>!r.ok||r.loads?.length!==2||r.loads.some(x=>!x.ok);
 box.open=rows.some(review);
 const load=select112(box,'Katlar arası yük',['G+Q','G']);
 load.style.cssText='width:100%;min-height:44px';
 make('p','Doğrudan aktarım ve diğer kısıt katkıları net tepkiyle karşılaştırılır. İncele filtresi her iki yükü kapsar.',box);
 make('p','Komşu katlarda aynı konumdaki kolon uçlarının X, Y, Z öteleme ve dönme kısıtları kontrol edilir. Perde ve kiriş üzerinden aktarım ayrıca incelenmelidir.',box);
 const pick=select112(box,'Kolon bağlantı durumu',['Tümü','İncele','Eşleşti']);
 pick.style.cssText='width:100%;min-height:44px';
 const list=make('div',undefined,box);
 load.onchange=pick.onchange=()=>{
  list.replaceChildren();
  for(const r of rows){
   if(pick.selectedIndex&&review(r)!==(pick.selectedIndex===1))continue;
   const p=make('p',r.text,list);
   p.dataset.column206=r.upper;
   p.style.overflowWrap='anywhere';
   if(review(r))p.style.color='#ffad88';
   const item=r.loads?.find(x=>x.name===load.value);
   const detail=make('p',item?.text||'Aktarım incelenemedi · Doğrudan bağlantı veya yük kaydı eksik.',list);
   detail.dataset.force207=r.upper;
   detail.style.overflowWrap='anywhere';
   if(!item?.ok)detail.style.color='#ffad88';
   for(const [id,label,end] of [[r.upper,'Üst kat kolonu',1],[r.lower,'Alt kat kolonu',2]]){
    if(!id)continue;
    const button=make('button',label,list);
    button.dataset.plan206=end;
    button.style.minHeight='44px';
    button.onclick=()=>{
     try{
      if(!button.isConnected||original!==M||snapshot!==JSON.stringify(M)||!current())throw Error('Analizi yenileyin.');
      const matches=result.frames.filter(x=>x.type==='Kolon'&&x.frame.element===id);
      if(matches.length!==1)throw Error('Kolon tekil olarak bulunamadı.');
      const {frame,values}=matches[0],stations=stations185(frame,result.stations);
      focus145(frame,{system90:{stations}},button,current,load.value,{ends:()=>values},null,{pick:end,component:0,span190:true});
      focusState125.restore153=()=>button.focus({preventScroll:true});
     }catch(e){msg(e.message)}
    };
   }
  }
  if(!list.childElementCount)make('p','Bu durumda kolon bağlantısı yok.',list);
 };
 pick.onchange();
}

function forces207(k,reaction,lambda){
 const z=new Map();
 for(const n of k.stations){
  const d=n.dofs[2];
  z.set(d,{net:reaction[d-1],direct:0,other:0,peers:[]});
 }
 k.constraints.forEach((c,i)=>{
  for(const t of c.terms){
   const r=z.get(t.dof);
   if(!r)continue;
   const value=t.coef*lambda[i];
   if(c.kind==='continuity-column-column'){
    r.direct+=value;
    r.peers.push(c.terms.find(x=>x.dof!==t.dof)?.dof);
   }else r.other+=value;
  }
 });
 return z;
}

function pair207(map,a,b){
 const u=map?.get(a),l=map?.get(b);
 if(a===b||u?.peers.length!==1||l?.peers.length!==1||u.peers[0]!==b||l.peers[0]!==a)
  return {error:'Düşey kısıt eşleşmedi.'};
 const residual=[u.direct+l.direct,u.direct+u.other-u.net,l.direct+l.other-l.net];
 if(!residual.every(Number.isFinite))return {error:'Kuvvet verisi eksik.'};
 const scale=r=>Math.max(1,Math.abs(r.net),Math.abs(r.direct),Math.abs(r.other));
 const tol=[Math.max(1,Math.abs(u.direct),Math.abs(l.direct)),scale(u),scale(l)].map(v=>v*1e-8);
 return {u,l,residual,tol,ok:residual.every((v,i)=>Math.abs(v)<=tol[i])};
}

function line207(balance,row){
 const p=pair207(balance.forces207,row.a,row.b);
 const label=balance.name+' · '+row.upper+' → '+row.lower+' · Z (kN, yukarı +)';
 if(p.error)return {...p,name:balance.name,text:label+' · İncelenemedi · '+p.error};
 const fmt=v=>Number(v.toPrecision(10));
 const side=(s,r)=>s+' kolon · doğrudan '+fmt(r.direct)+' · diğer '+fmt(r.other)+' · net '+fmt(r.net);
 const text=[label,side('Üst',p.u),side('Alt',p.l),
  'Artık (çift / üst / alt) '+p.residual.map(v=>v.toExponential(3)).join(' / '),
  'Sınır '+p.tol.map(v=>v.toExponential(3)).join(' / '),
  p.ok?'Düşey aktarım dengede':'UYARI · Düşey aktarım hatası'].join(' · ');
 return {...p,name:balance.name,text};
}

function cuts208(floors,balances,continuity){
 const rows=[];
 for(const name of ['G','G+Q']){
  const cases=balances.filter(b=>b.name===name);
  const loads=cases.length===1?cases[0].transfer197||[]:[];
  let demand=0,net=0,spring=0,missing=false;
  for(let i=floors.length-1;i>0;i--){
   const level=loads.filter(x=>x.floor===i),r=level[0];
   const label=name+' · '+floors[i].name+' → '+floors[i-1].name;
   if(missing||level.length!==1||![r.load,r.link,r.spring].every(Number.isFinite)){
    missing=true;
    rows.push({name,floor:i,label,error:'Kat yükü veya tepki kaydı eksik ya da tekrarlı.'});
    continue;
   }
   demand-=r.load;net+=r.link;spring+=r.spring;
   const pairs=continuity.filter(x=>x.floor===i);
   const seen=new Set(),below=new Set();
   let direct=0,count=0;
   for(const pair of pairs){
    const results=pair.loads?.filter(x=>x.name===name)||[];
    const x=results[0];
    if(!pair.ok||results.length!==1||!x.ok||!Number.isFinite(x.u?.direct)||
       seen.has(pair.upper)||below.has(pair.lower))continue;
    seen.add(pair.upper);below.add(pair.lower);
    direct+=x.u.direct;count++;
   }
   const gap=demand-direct,other=net-direct,residual=demand-net-spring;
   const tol=1e-6*Math.max(1,Math.abs(demand),Math.abs(net),Math.abs(spring),Math.abs(direct));
   if(![gap,other,residual,tol].every(Number.isFinite))throw Error('Kat aktarım toplamı geçersiz.');
   const status=Math.abs(residual)>tol?'Denge hatası':!pairs.length?'Doğrudan kolon yok':
    count!==pairs.length?'Eksik kolon doğrulaması':
    Math.abs(gap)>tol||Math.abs(other)>tol||Math.abs(spring)>tol?'Diğer katkıları inceleyin':'Toplamlar eşleşti';
   rows.push({name,floor:i,label,demand,net,spring,direct,count,total:pairs.length,gap,other,residual,tol,status});
  }
 }
 return rows;
}

function text208(r){
 if(r.error)return r.label+' · İncelenemedi · '+r.error;
 const fmt=v=>Number(v.toPrecision(10));
 return [r.label,r.status,'kN','Kat ve üstü yük (aşağı +) '+fmt(r.demand),
  'Doğrulanan kolon '+r.count+'/'+r.total,'Doğrudan '+fmt(r.direct),
  'Yük − doğrudan '+fmt(r.gap),'Net bağlantı '+fmt(r.net),
  'Net − doğrudan '+fmt(r.other),'Yay '+fmt(r.spring),
  'Denge artığı '+fmt(r.residual),'Sınır '+fmt(r.tol)].join(' · ');
}

function panel208(area,cuts){
 if(!cuts.length)return;
 const box=make('details',undefined,area);
 const review=r=>r.status!=='Toplamlar eşleşti'||!r.audit?.ok;
 box.open=cuts.some(review);
 make('summary','Kat sınırında düşey aktarım',box);
 make('p','Seçilen kat ve üstündeki yükler aşağı, tepkiler yukarı pozitif. Denge artığı = yük − net bağlantı − yay. Net bağlantıdan doğrulanan kolon payı çıkarıldığında diğer veya henüz doğrulanmamış katkılar kalır.',box);
 const floors=[...new Set(cuts.map(r=>r.floor))];
 const select=select112(box,'Aktarım sınırı',floors.map(i=>M.floors[i].name+' → '+M.floors[i-1].name));
 select.style.cssText='width:100%;min-height:44px';
 const list=make('div',undefined,box);
 select.onchange=()=>{
  list.replaceChildren();
  for(const r of cuts)if(r.floor===floors[select.selectedIndex]){
   const p=make('p',text208(r),list);
   p.dataset.cut208=r.name;
   for(const text of lines209(r)){
    const detail=make('p',text,list);
    detail.dataset.cross209=r.name;
    detail.style.overflowWrap='anywhere';
    if(!r.audit?.ok)detail.style.color='#ffad88';
   }
   const rows=members210(r,M.floors);
   if(rows.length){
    const box=make('details',undefined,list);
    box.dataset.members210=r.name;
    box.style.overflowWrap='anywhere';
    make('summary',r.name+' · Eleman katkıları',box);
    for(const line of rows)make('p',line,box);
   }
   p.style.overflowWrap='anywhere';
   if(review(r))p.style.color='#ffad88';
  }
 };
 select.selectedIndex=Math.max(0,floors.indexOf(cuts.find(review)?.floor??fi));
 select.onchange();
}

function crossings209(k,types,lambda){
 const owners=new Map(),z=new Map(),cuts=new Map(),sources=new Map(),nodes=new Map(),details=new Map();
 for(const t of types)for(const id of t.ids){
  if(owners.has(id)||!Number.isInteger(t.floor)||t.floor< -1)throw Error('Kat kaynağı belirsiz.');
  if(id==null)throw Error('Eleman kimliği eksik.');
  owners.set(id,t.floor);
  sources.set(id,{id,floor:t.floor,type:t.type,name:t.members?.find(m=>m.id===id)?.name??String(id)});
 }
 for(const n of [...k.stations,...k.shellNodes]){
  const d=n.dofs[2];
  if(!owners.has(n.element)||z.has(d)||!Number.isInteger(d)||d<1)throw Error('Düşey düğüm eşleşmedi.');
  z.set(d,owners.get(n.element));nodes.set(d,n.element);
 }
 k.constraints.forEach((c,j)=>{
  const terms=c.terms.filter(t=>t.coef!==0&&z.has(t.dof));
  if(terms.length<2)return;
  const levels=terms.map(t=>z.get(t.dof));
  const lo=Math.min(...levels),hi=Math.max(...levels);
  for(let i=Math.max(1,lo+1);i<=hi;i++){
   let up=0,down=0;
   for(const t of terms){
    const v=t.coef*lambda[j];
    if(!Number.isFinite(v))throw Error('Kısıt kuvveti eksik.');
    if(z.get(t.dof)>=i)up+=v;else down+=v;
   }
   if(!cuts.has(i))cuts.set(i,new Map());
   const groups=cuts.get(i),kind=c.kind||'Tanımsız';
   if(!groups.has(kind))groups.set(kind,{kind,count:0,value:0,imbalance:0});
   const g=groups.get(kind);
   if(!details.has(g)){
    g.elements=[];
    details.set(g,new Map());
   }
   const members=details.get(g);
   for(const t of terms){
    const id=nodes.get(t.dof);
    if(!members.has(id)){
     const item={...sources.get(id),value:0};
     members.set(id,item);
     g.elements.push(item);
    }
    members.get(id).value+=t.coef*lambda[j];
   }
   g.count++;g.value+=up;g.imbalance+=Math.abs(up+down);
  }
 });
 return cuts;
}

function reconcile209(row,b){
 if(row.error||!b?.crossings)return {error:b?.crossError||'Kısıt dökümü eksik.'};
 const groups=Array.from(b.crossings.get(row.floor)?.values()||[]);
 let memberError=0;
 for(const g of groups){
  const seen=new Set();
  let upper=0,lower=0;
  if(!g.elements?.length)return {error:'Eleman katkıları eksik.'};
  for(const m of g.elements){
   if(m.id==null||seen.has(m.id)||!Number.isInteger(m.floor)||!Number.isFinite(m.value))
    return {error:'Eleman katkısı belirsiz.'};
   seen.add(m.id);
   if(m.floor>=row.floor)upper+=m.value;else lower+=m.value;
  }
  memberError+=Math.max(Math.abs(upper-g.value),Math.abs(lower+g.value));
 }
 const sum=groups.reduce((s,g)=>s+g.value,0);
 const columns=groups.find(g=>g.kind==='continuity-column-column')?.value??0;
 const delta=row.net-sum,unverified=columns-row.direct;
 const imbalance=groups.reduce((s,g)=>s+g.imbalance,0);
 if(![sum,delta,unverified,imbalance,memberError].every(Number.isFinite))return {error:'Kısıt toplamı geçersiz.'};
 return {groups,sum,delta,unverified,imbalance,memberError,ok:memberError<=row.tol&&Math.abs(delta)<=row.tol&&imbalance<=row.tol};
}

function lines209(r){
 const a=r.audit;
 if(!a||a.error)return [r.label+' · Ayrıştırma yapılamadı · '+(a?.error||'Eksik veri')];
 const fmt=x=>Number(x.toPrecision(10));
 const names=new Map([['continuity-column-column','Kolon sürekliliği'],['documented-timoshenko-collocation','Ara bağlantı'],['finite-area-column-translation','Kolon alan bağlantısı']]);
 return [...a.groups.map(g=>[r.label,names.get(g.kind)||g.kind,g.count+' kısıt',fmt(g.value)+' kN'].join(' · ')),
  [r.label,a.ok?'Kısıt toplamı uyumlu':'Kısıtları inceleyin','Sınırı geçen toplam '+fmt(a.sum),
   'Kolon toplamı − doğrulanan '+fmt(a.unverified),'Net tepki − toplam '+fmt(a.delta),
   'Mutlak karşılıklı farklar toplamı '+fmt(a.imbalance),'Sınır '+fmt(r.tol)+' kN'].join(' · ')];
}

function members210(r,floors){
 const a=r.audit;
 if(!a||a.error||!a.groups.length)return [];
 const fmt=x=>Number(x.toPrecision(10))+' kN';
 return [r.label+' · Üst ve alt taraf ayrı okunur. Eleman toplamlarının grup kuvvetinden sapması '+fmt(a.memberError),
  ...a.groups.flatMap(g=>g.elements.map(m=>[
   r.label,g.kind,m.floor>=r.floor?'Üst':'Alt',floors[m.floor]?.name??'Temel',
   m.type,m.name,'Kimlik '+m.id,fmt(m.value)
  ].join(' · ')))];
}

// Free body above each storey cut, including every vertical constraint reaction.
function mixed211(a,data){
 const {nodes,G,Q}=a.audit;
 const owners=new Map(data.elements.map(e=>[e.key,e]));
 const floors=new Set(),seen=new Set();
 const points=nodes.map(n=>{
  const e=owners.get(n.element),i=n.dofs[2]-1;
  if(!Number.isInteger(e?.floor)||!Number.isInteger(i)||i<0||seen.has(i)||![G[i],Q[i]].every(Number.isFinite))
   throw Error('Karma sistem düğüm kaynağı belirsiz.');
  seen.add(i);
  if(e.type!=='Temel')floors.add(e.floor);
  return {i,e};
 });
 if(!seen.size||seen.size*6!==G.length||Q.length!==G.length||owners.size!==data.elements.length)
  throw Error('Karma sistem kapsamı eksik.');
 const links=wallLinks213(a.audit,data);
 const cache=new Map();
 return a.solutions.flatMap(c=>[...floors].filter(f=>f>0).sort((x,y)=>x-y).map(floor=>{
  if(!floors.has(floor-1))throw Error('Ara kat eksik.');
  let demand=0,net=0;
  const parts=new Map();
  for(const {i,e} of points)if(e.type!=='Temel'&&e.floor>=floor){
   demand-=G[i]*c.g+Q[i]*c.q;
   if(!parts.has(e.key))parts.set(e.key,{id:e.key,name:e.name,type:e.type,floor:e.floor,value:0});
   parts.get(e.key).value+=c.result.constraintReaction[i];
   net+=c.result.constraintReaction[i];
  }
  const delta=demand-net,tol=1e-6*Math.max(1,Math.abs(demand),Math.abs(net));
  if(!Number.isFinite(delta))throw Error('Kat kuvveti eksik.');
  const elements=[...parts.values()];
  const diff=elements.reduce((v,x)=>v+x.value,0)-net;
  let boundary;
  try{
   if(!cache.has(c))cache.set(c,boundary212(a,data,c));
   boundary=reconcile209({floor,net,tol,direct:0},{crossings:cache.get(c)});
  }catch(e){boundary={error:e.message}}
  const moments=moment218(a.audit,owners,c,floor);
  const local=balance219(a.audit,owners,c,floor,moments);
  return {local,moments,name:c.name,floor,demand,net,delta,tol,elements,boundary,links:links.filter(w=>w.floor===floor),ok:local.ok&&moments.every(m=>m.ok)&&Math.abs(delta)<=tol&&Math.abs(diff)<=tol&&boundary.ok===true};
 }));
}

function panel211(out,rows,floors){
 const box=make('details',undefined,out);
 box.dataset.mixed211='trial';
 box.style.overflowWrap='anywhere';
 const warnings=new Map();
 for(const r of rows)for(const w of r.links||[])
  if(w.missing||(w.applicable&&!w.slabs.length))warnings.set(w.id,w);
 box.open=warnings.size>0||rows.some(r=>!r.ok);
 make('summary','Deneysel kat dengesi · '+(rows.length?rows.filter(r=>r.ok).length+'/'+rows.length:'Kat sınırı yok'),box);
 if(warnings.size){
  const note=make('div',undefined,box);
  note.dataset.links213='review';
  note.style.color='#ffad88';
  make('strong','Yük paylaşımını inceleyin. Toplam denge tek başına yeterli değildir.',note);
  for(const w of warnings.values())make('p',[floors[w.floor].name,w.name,w.id,w.missing?'Perde düğümü eksik':'Aynı katta döşemeye ulaşan düşey kısıt zinciri bulunamadı.'].join(' · '),note);
  make('p','Bu kontrol yalnızca açık düşey kısıtları tarar. Dolaylı rijitlik etkilerini ölçmez.',note);
 }
 make('p','Seçilen kat ve üstündeki tüm elemanların net bağlantı tepkileri yukarı pozitif. İç bağlantılar toplamda birbirini götürür. Tekil değerler kesit kuvveti olarak kullanılamaz.',box);
 const fmt=x=>Number(x.toPrecision(9))+' kN';
 for(const r of rows){
  const line=make('details',undefined,box);
  make('summary',[r.name,floors[r.floor].name+' → '+floors[r.floor-1].name,r.ok?'Denge sağlandı':'Dengeyi inceleyin','Yük '+fmt(r.demand),'Tepki '+fmt(r.net),'Fark '+fmt(r.delta),'Sınır '+fmt(r.tol)].join(' · '),line);
  const localBox=make('section',undefined,line);
  localBox.dataset.balance219=r.name;
  make('strong','Kat sınırında kuvvet ve moment dengesi',localBox);
  const num=v=>Number(v.toPrecision(8));
  make('p','Referans (X, Y, Z) = ('+r.local.origin.map(num).join(', ')+') m · Kat düğüm sınırlarının plan merkezi ve en alt kot. Global eksenler kullanılır.',localBox);
  for(const m of [...r.local.forces,...r.local.moments]){
   const moment=m.shiftError!==undefined;
   const fields=[(moment?'M':'F')+m.axis,moment?'kN·m':'kN',m.ok?'Dengede':'İnceleyin',
    'Yük '+num(m.load),'Tepki '+num(m.reaction),'Toplam '+num(m.residual),'Sınır '+num(m.tol)];
   if(moment)fields.push('Taşıma farkı '+num(m.shiftError));
   const item=make('p',fields.join(' · '),localBox);
   if(!m.ok)item.style.color='#ffad88';
  }
  const section=make('section',undefined,line);
  section.dataset.moment218=r.name;
  make('strong','Global orijine göre moment dengesi · kN·m',section);
  make('p','Sağ el kuralı uygulanır. Kuvvetlerin momentleri ile düğüm momentleri birlikte toplanır.',section);
  const momentFmt=v=>Number(v.toPrecision(9));
  for(const m of r.moments){
   const row=make('p',['M'+m.axis,m.ok?'Dengede':'İnceleyin','Yük '+momentFmt(m.load),
    'Tepki '+momentFmt(m.reaction),'Toplam '+momentFmt(m.residual),'Sınır '+momentFmt(m.tol)].join(' · '),section);
   if(!m.ok)row.style.color='#ffad88';
  }
  const audit=r.boundary;
  const cut=make('section',undefined,line);
  cut.dataset.boundary212=r.name;
  make('strong','Kat sınırını geçen bağlantılar · üst taraf',cut);
  if(!audit?.ok){
   make('p',audit?.error||'Bağlantı kuvvetleri doğrulanamadı.',cut);
  }else{
   for(const g of audit.groups){
    const title={'continuity-column-column':'Kolon sürekliliği','lab68c-wall-wall-translation':'Perde sürekliliği'}[g.kind]||g.kind;
    make('p',title+' · '+fmt(g.value),cut);
    for(const e of g.elements)if(e.floor>=r.floor)
     make('p',[floors[e.floor].name,e.type,e.name,e.id,fmt(e.value)].join(' · '),cut);
   }
   make('p','Aktarılan toplam '+fmt(audit.sum)+' · Net tepki farkı '+fmt(audit.delta),cut);
  }
  make('strong','Kat içi bağlantılar dahil net eleman tepkileri',line);
  for(const e of r.elements)make('p',[floors[e.floor].name,e.type,e.name,e.id,fmt(e.value)].join(' · '),line);
 }
}

function boundary212(a,data,c){
 const {nodes,constraints,G}=a.audit;
 const k={stations:nodes,shellNodes:[],constraints};
 const types=data.elements.map(e=>({floor:e.type==='Temel'?-1:e.floor,type:e.type,ids:[e.key],members:[{id:e.key,name:e.name}]}));
 const {lambda}=transfer62vRecover(transfer62vFactor(G.length,constraints),c.result.constraintReaction);
 return crossings209(k,types,lambda);
}

// Only explicit same-storey vertical constraint terms. This is not a stiffness check.
function wallLinks213(audit,data){
 const owners=new Map(data.elements.map(e=>[e.key,e]));
 const vertical=new Map(),adj=new Map();
 for(const n of audit.nodes){
  const d=n.dofs[2];
  if(!owners.has(n.element)||vertical.has(d)||!Number.isInteger(d)||d<1)throw Error('Düşey bağlantı kaynağı belirsiz.');
  vertical.set(d,n.element);
  if(!adj.has(n.element))adj.set(n.element,new Set());
 }
 for(const c of audit.constraints){
  const ids=new Set(c.terms.filter(t=>t.coef!==0&&vertical.has(t.dof)).map(t=>vertical.get(t.dof)));
  for(const id of ids)for(const other of ids)
   if(id!==other&&owners.get(id).floor===owners.get(other).floor&&owners.get(other).type!=='Temel')adj.get(id).add(other);
 }
 return data.elements.filter(e=>e.type==='Perde').map(w=>{
  const seen=new Set([w.key]);
  for(const id of seen)for(const next of adj.get(id)||[])seen.add(next);
  const slabs=[...seen].filter(id=>owners.get(id).type==='Döşeme');
  return {floor:w.floor,id:w.key,name:w.name,slabs,missing:!adj.has(w.key),
   applicable:data.elements.some(e=>e.floor===w.floor&&e.type==='Döşeme')};
 });
}

// Optional laboratory coupling at coincident top nodes, vertical translation only.
let cap214Enabled=false;
function cap214(k,data){
 const elements=new Map(data.elements.map(e=>[e.key,e])),rows=[],used=new Set();
 for(const w of data.elements.filter(e=>e.type==='Perde')){
  const z=w.z[1]/100;
  const top=k.shellNodes.filter(n=>n.element===w.key&&Math.abs(n.xyzM[2]-z)<1e-8);
  const matches=[];
  for(const c of data.contacts){
   if(c.kind!=='vertical-overlap'||(c.a!==w.key&&c.b!==w.key))continue;
   const col=elements.get(c.a===w.key?c.b:c.a);
   if(col?.type!=='Kolon'||col.floor!==w.floor||Math.abs(col.z[1]/100-z)>1e-8)continue;
   for(const s of k.stations.filter(n=>n.element===col.key)){
    for(const n of top)if(Math.hypot(...n.xyzM.map((v,i)=>v-s.xyzM[i]))<1e-8)matches.push([n,s]);
   }
  }
  if(matches.length!==2)continue;
  if(matches[0][1].element===matches[1][1].element)continue;
  const [a,b]=matches.map(([n])=>n.xyzM);
  const dist=(u,v)=>Math.hypot(...u.map((x,i)=>x-v[i]));
  if(dist(a,b)<1e-6||top.some(n=>dist(a,n.xyzM)+dist(n.xyzM,b)>dist(a,b)+1e-8))continue;
  for(const [n,s] of matches){
   const dof=n.dofs[2];
   if(used.has(dof))throw Error('Tekrarlı perde üst düğümü.');
   used.add(dof);
   rows.push({rhs:0,unit:'m',kind:'lab214-wall-column-z',source:'Coincident top nodes, experimental',terms:[{dof,coef:1},{dof:s.dofs[2],coef:-1}]});
  }
 }
 if(!rows.length)throw Error('İki uçta çakışan perde ve kolon üst düğümleri bulunamadı.');
 return rows;
}

function compare215(first,second){
 function index(rows){
  const map=new Map();
  for(const r of rows){
   if(!r.ok||!r.boundary?.ok||!Number.isFinite(r.demand))throw Error('Kat dengesi doğrulanamadı.');
   for(const g of r.boundary.groups)for(const e of g.elements)if(e.floor>=r.floor){
    const key=JSON.stringify([r.name,r.floor,g.kind,e.floor,e.id]);
    if(map.has(key)||!Number.isFinite(e.value)||e.id==null)throw Error('Eleman katkısı belirsiz.');
    map.set(key,{load:r.name,cut:r.floor,kind:g.kind,demand:r.demand,...e});
   }
  }
  return map;
 }
 const a=index(first),b=index(second);
 if(!a.size||a.size!==b.size)throw Error('İki ağın bağlantı kapsamı farklı veya boş.');
 return Array.from(a,([key,e])=>{
  const f=b.get(key);
  if(!f||Math.abs(e.demand-f.demand)>1e-6*Math.max(1,Math.abs(e.demand)))throw Error('Yük veya bağlantı değişti.');
  return {...e,fine:f.value,delta:f.value-e.value};
 }).sort((x,y)=>Math.abs(y.delta)-Math.abs(x.delta));
}

function panel215(out,raw,a,cuts,current){
 const h=Math.max(60,Math.floor(raw.h/2));
 if(h>=raw.h)return make('p','En küçük ağ hedefindesiniz (60 cm).',out);
 const button=make('button','Ağ etkisini karşılaştır · '+raw.h+' → '+h+' cm',out);
 const box=make('div',undefined,out);
 box.style.overflowWrap='anywhere';
 const snapshot=JSON.stringify(M);
 const valid=()=>current()&&snapshot===JSON.stringify(M)&&live65d.current(a,raw);
 button.onclick=()=>{
  box.replaceChildren();
  try{
   if(!valid())throw Error('Girdiler değişti. Deneyi yenileyin.');
   const next={...raw,h},trial=wallTrial69(next,true);
   wallReport69(trial,next);
   const rows=compare215(cuts,mixed211(trial.a,amBuild()));
   if(!valid())throw Error('Deneyi yenileyin.');
   const counts=[a,trial.a].map(x=>x.audit.nodes.length);
   make('strong','Düğüm sayısı '+counts.join(' → ')+'. İki ağ tek başına yakınsamayı kanıtlamaz.',box);
   if(counts[1]<=counts[0])make('p','Düğüm sayısı artmadı. Ağları inceleyin.',box);
   const fmt=v=>Number(v.toPrecision(8));
   for(const e of rows)make('p',[e.load,M.floors[e.cut].name+' → '+M.floors[e.cut-1].name,
    M.floors[e.floor].name,e.type,e.name,e.id,e.kind,fmt(e.value)+' → '+fmt(e.fine)+' kN','Fark '+fmt(e.delta)+' kN'].join(' · '),box);
  }catch(err){box.textContent='Karşılaştırma yapılamadı · '+err.message}
 };
}

function changes217(base,loaded,floor){
 const find=(rows,name)=>{
  const hits=rows.filter(r=>r.name===name&&r.floor===floor);
  if(hits.length!==1)throw Error('Kat sınırı eksik veya tekrarlı.');
  const r=hits[0];
  if(!r.ok||!r.boundary?.ok||!Number.isFinite(r.demand))throw Error('Kat dengesi doğrulanamadı.');
  const map=new Map();
  for(const g of r.boundary.groups)for(const e of g.elements)if(e.floor>=floor){
   const key=JSON.stringify([g.kind,e.floor,e.id]);
   if(e.id==null||map.has(key)||!Number.isFinite(e.value))throw Error('Eleman katkısı belirsiz.');
   map.set(key,{...e,group:g.kind});
  }
  return {map,demand:r.demand};
 };
 return ['G+Q','1.4G+1.6Q'].map(name=>{
  const a=find(base,name),b=find(loaded,name),extra=b.demand-a.demand;
  if(!(extra>0&&Number.isFinite(extra))||a.map.size!==b.map.size)throw Error('Ek yük veya kapsam geçersiz.');
  const parts=Array.from(a.map,([key,e])=>{
   const next=b.map.get(key);
   if(!next)throw Error('Bağlantı değişti.');
   return {...e,change:next.value-e.value};
  });
  const sum=parts.reduce((s,e)=>s+e.change,0);
  if(!Number.isFinite(sum)||Math.abs(sum-extra)>1e-6*Math.max(1,extra))throw Error('Ek yük ve tepki farkları uyuşmadı.');
  return {name,extra,parts};
 });
}

function panel217(out,raw,a,cuts,current){
 const slabs=amBuild().elements.filter(e=>e.type==='Döşeme'&&e.floor>0);
 if(!slabs.length)return;
 const snapshot=JSON.stringify(M);
 const box=make('details',undefined,out);
 box.style.overflowWrap='anywhere';
 make('summary','Tek döşemenin yük etkisi · Deney',box);
 make('p','Seçilen döşemenin hareketli yüküne geçici olarak 1 kN/m² eklenir. Eksi değer, bağlantı tepkisindeki azalmayı gösterir. Proje değişmez.',box);
 const pick=select112(box,'Deney döşemesi',slabs.map(e=>M.floors[e.floor].name+' · '+e.name+' · '+e.key));
 pick.style.maxWidth='100%';
 const button=make('button','Tepki değişimini hesapla',box),result=make('div',undefined,box);
 pick.onchange=()=>result.replaceChildren();
 const valid=()=>current()&&snapshot===JSON.stringify(M)&&live65d.current(a,raw);
 button.onclick=()=>{
  result.replaceChildren();
  try{
   if(!valid())throw Error('Girdiler değişti. Deneyi yenileyin.');
   const slab=slabs[pick.selectedIndex],next=structuredClone(raw);
   const hits=next.elements.filter(e=>e.key===slab.key);
   if(hits.length!==1||!Number.isFinite(hits[0].q))throw Error('Döşeme yükü belirsiz.');
   hits[0].q+=1;
   const t=wallTrial69(next,true);
   wallReport69(t,next);
   const rows=changes217(cuts,mixed211(t.a,amBuild()),slab.floor);
   if(!valid())throw Error('Deneyi yenileyin.');
   const fmt=v=>Number(v.toPrecision(7))+' kN';
   for(const r of rows){
    make('strong',[r.name,M.floors[slab.floor].name+' → '+M.floors[slab.floor-1].name,'Ek yük '+fmt(r.extra)].join(' · '),result);
    for(const e of r.parts)make('p',[M.floors[e.floor].name,e.type,e.name,e.id,e.group,fmt(e.change)].join(' · '),result);
   }
  }catch(err){result.textContent='Hesaplanamadı · '+err.message}
 };
}

// Upper free body, moments about the global origin, right-hand rule.
function moment218(audit,owners,c,floor){
 const load=[0,0,0],reaction=[0,0,0],seen=new Set();
 function add(target,[x,y,z],[fx,fy,fz,mx,my,mz]){
  target[0]+=mx+y*fz-z*fy;
  target[1]+=my+z*fx-x*fz;
  target[2]+=mz+x*fy-y*fx;
 }
 for(const n of audit.nodes){
  const e=owners.get(n.element);
  if(!Number.isInteger(e?.floor)||n.dofs.length!==6||n.xyzM.length!==3||!n.xyzM.every(Number.isFinite))
   throw Error('Moment düğümü geçersiz.');
  const indices=Array.from(n.dofs,d=>{
   if(!Number.isInteger(d)||d<1||d>audit.G.length||seen.has(d))throw Error('Moment serbestliği belirsiz.');
   seen.add(d);
   return d-1;
  });
  if(e.type==='Temel'||e.floor<floor)continue;
  add(load,n.xyzM,indices.map(i=>audit.G[i]*c.g+audit.Q[i]*c.q));
  add(reaction,n.xyzM,indices.map(i=>c.result.constraintReaction[i]));
 }
 if(seen.size!==audit.G.length)throw Error('Moment kapsamı eksik.');
 return load.map((v,i)=>{
  const r=reaction[i],residual=v+r,tol=1e-6*Math.max(1,Math.abs(v),Math.abs(r));
  if(!Number.isFinite(residual))throw Error('Moment verisi eksik.');
  return {axis:'XYZ'[i],load:v,reaction:r,residual,tol,ok:Math.abs(residual)<=tol};
 });
}

function balance219(audit,owners,c,floor,globalMoments){
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity];
 const upper=audit.nodes.filter(n=>{
  const e=owners.get(n.element);
  if(e.type==='Temel'||e.floor<floor)return false;
  if(e.floor===floor)n.xyzM.forEach((v,i)=>{
   min[i]=Math.min(min[i],v);
   if(i<2)max[i]=Math.max(max[i],v);
  });
  return true;
 });
 const origin=[(min[0]+max[0])/2,(min[1]+max[1])/2,min[2]];
 if(!origin.every(Number.isFinite))throw Error('Kat referansı eksik.');
 const load=Array(6).fill(0),reaction=Array(6).fill(0);
 for(const n of upper){
  const arm=Array.from(n.xyzM,(x,i)=>x-origin[i]);
  for(const sum of [load,reaction]){
   const v=Array.from(n.dofs,d=>sum===load?audit.G[d-1]*c.g+audit.Q[d-1]*c.q:c.result.constraintReaction[d-1]);
   for(let i=0;i<3;i++){
    const j=(i+1)%3,k=(i+2)%3;
    sum[i]+=v[i];
    sum[i+3]+=v[i+3]+arm[j]*v[k]-arm[k]*v[j];
   }
  }
 }
 const rows=load.map((v,i)=>{
  const r=reaction[i],residual=v+r,tol=1e-6*Math.max(1,Math.abs(v),Math.abs(r));
  if(!Number.isFinite(residual))throw Error('Kat bileşkesi geçersiz.');
  return {axis:'XYZ'[i%3],load:v,reaction:r,residual,tol,ok:Math.abs(residual)<=tol};
 });
 const forces=rows.slice(0,3),moments=rows.slice(3);
 for(let i=0;i<3;i++){
  const j=(i+1)%3,k=(i+2)%3,m=moments[i];
  m.shiftError=Math.max(...['load','reaction'].map(key=>Math.abs(
   globalMoments[i][key]-origin[j]*forces[k][key]+origin[k]*forces[j][key]-m[key])));
  if(!Number.isFinite(m.shiftError))throw Error('Moment taşıma verisi geçersiz.');
  m.ok=m.ok&&m.shiftError<=m.tol;
 }
 return {origin,forces,moments,ok:rows.every(r=>r.ok)};
}

// Unit horizontal perturbation on each elevated storey. No seismic coefficients.
function unit220(nodes,owners,size,axis,offset=0,loads,direction=1){
 if(![1,-1].includes(direction))throw Error("Yük işareti geçersiz.");
 if(![0,1].includes(axis))throw Error('X veya Y seçin.');
 const {floors,count}=groups234(nodes,owners),F=Array(size).fill(0);
 if(loads===undefined)loads=Array(count).fill(1);
 if(!Array.isArray(loads)||loads.length!==count||Array.from(loads).some(x=>!Number.isFinite(x)||x<0)||!loads.some(x=>x>0))
  throw Error('Her üst kata sıfır veya pozitif kN girin. En az bir yük pozitif olmalı.');
 const centers=[];
 for(let i=1;i<=count;i++){
  const group=floors.get(i);
  if(!group?.length)throw Error('Kat kaydı eksik.');
  const magnitude=loads[i-1],shift=magnitude?offset:0;
  const weights=weights221(group,axis,shift);
  const {point}=center222(group,weights,axis,shift);
  centers.push({floor:i,point,sum:magnitude});
  for(const [index,n] of group.entries()){
   const j=n.dofs[axis]-1;
   if(!Number.isInteger(j)||F[j]!==0||!Number.isFinite(n.xyzM[2]))throw Error('Kolon ucu belirsiz.');
   F[j] =direction*magnitude*weights[index];
  }
 }
 return {F,count,centers};
}

function lateral220(model,res,axis,offset=0,loads,direction=1){
 if(res.signature!==model.d.signature)throw Error('Çözümü yenileyin.');
 const k=model.system90,x=model.mesh89,owners=new Map(x.d61.elements.map(e=>[e.key,e]));
 const {F,count,centers}=unit220(k.stations,owners,k.dofCount,axis,offset,loads,direction);
 const {G,Q}=x.b61.loads.loadVectors;
 const solved=contact61rSolve(k,G.map((v,i)=>v+Q[i]+F[i]),x.i62.vertical);
 const constraintReaction=Array.from(solved.constraintReaction,(v,i)=>v-res.reaction197[i]);
 const audit={nodes:[...k.stations,...k.shellNodes],G:F,Q};
 const c={g:1,q:0,result:{constraintReaction}};
 return Array.from({length:count},(_,i)=>{
  const floor=i+1,global=moment218(audit,owners,c,floor);
  const local=balance219(audit,owners,c,floor,global);
  const {arms,expected,expectedShear}=cumulative223(centers,floor,axis,local.origin,direction);
  const shearError=local.forces[axis].reaction-expectedShear;
  const error=local.moments[2].reaction-expected;
  return {floor,...local,arms,expected,expectedShear,shearError,error,ok:Math.abs(shearError)<=1e-6&&Math.abs(error)<=1e-6&&local.ok&&global.every(m=>m.ok)};
 });
}

function panel220(area,result,current,publish=()=>{},trial){
 const box=make('details',undefined,area);
 box.dataset.lateral220='trial';
 make('summary','Yatay kat yükleri · Kesme ve devrilme',box);
 make('p','Başlangıçta her üst kata 1 kN uygulanır. Yük merkezi kolon üst uçlarının aritmetik ortalamasından kaydırılır. Gösterilen fark (G+Q+yatay) − (G+Q). Deprem ve rüzgâr tasarımı kapsam dışı.',box);
 const select=select112(box,'Yatay yük yönü',['+X','+Y','−X','−Y']);
 const label=make('label',undefined,box);
 const caption=make('span',undefined,label);
 const shift=make('input',undefined,label);
 shift.type='number';shift.step='any';shift.value='0';
 shift.style.cssText='width:100%;min-height:44px;font-size:16px';
 make('p','0 cm eşit dağılımdır. İşaret, belirtilen global eksendeki kayma yönünü gösterir. Kat yükünün bir bölümü o yöndeki en dış kolonlara aktarılır.',box);
 shift.dataset.shift221='cm';
 const loadBox=make('fieldset',undefined,box);
 loadBox.style.minWidth='0';
 make('legend','Kat yükleri · kN',loadBox);
 make('p','Kuvvet büyüklüğünü girin. Yön tüm katlarda ortaktır. Yük uygulanmayan katlara 0 girin. Değerler yalnızca bu deneyde kullanılır.',loadBox);
 const fields=M.floors.slice(1).map((floor,i)=>{
  const label=make('label',floor.name+' (kN)',loadBox);
  const field=make('input',undefined,label);
  field.type='number';field.step='any';field.min='0';field.value='1';
  field.dataset.floor224=i+1;
  field.style.cssText='width:100%;box-sizing:border-box;min-height:44px;font-size:16px';
  return field;
 });
 const all=make('button','Dört yönü çöz',box);
 all.style.cssText='width:100%;min-height:48px;background:#08786f;color:white';
 const button=make('button','Yatay deneyi çalıştır',box);
 let revision226=0;
 const output=make('div',undefined,box);
 output.style.overflowWrap='anywhere';
 const clear226=()=>{revision226++;output.replaceChildren();publish('')};
 select.onchange=()=>{
  clear226();
  caption.textContent='Dışmerkezlik · '+(select.selectedIndex%2===0?'Y':'X')+' (cm)';
 };
 select.onchange();
 const panelSources=track232(shift,fields,trial?.sources);
 shift.oninput=loadBox.oninput=clear226;
 all.onclick=async()=>{
  clear226();
  const key=revision226,valid=()=>key===revision226&&box.isConnected&&current();
  all.disabled=true;
  try{
   const offset=shift.valueAsNumber/100;
   if(!Number.isFinite(offset))throw Error('Dışmerkezliği cm olarak girin.');
   const loads=fields.map(f=>f.valueAsNumber),cm=shift.valueAsNumber;
   const rows=await run230(output,result,offset,loads,valid);
   if(valid()){
    const bounds=result.bounds235(loads,cm,M.floors);
    const text=report227(rows,loads,cm,M.floors,panelSources,bounds);
    render226(output,rows,bounds,loads);
    publish(text);
    make('p','Dört yön özeti temel teması raporuna eklendi.',output);
   }
  }catch(err){
   if(key===revision226){
    if(Number.isInteger(err.stopped230))return stopped230(output,err.stopped230,all);
    output.textContent='Dört yön tamamlanamadı · '+err.message;
    if(Number.isInteger(err.failed229))status229(output,err.failed229,true);
   }
  }finally{all.disabled=false}
 };
 button.onclick=()=>{
  clear226();
  try{
   if(!current())throw Error('Ön incelemeyi yenileyin.');
   const axis=select.selectedIndex%2,direction=select.selectedIndex>=2?-1:1,offset=shift.valueAsNumber/100;
   if(!Number.isFinite(offset))throw Error('Dışmerkezliği cm olarak girin.');
   const rows=result.lateral220(axis,offset,fields.map(field=>field.valueAsNumber),direction);
   const fmt=x=>Number(x.toPrecision(8));
   make('p',select.value+' · Üst parçaya etkiyen bağlantı tepkileri, global eksenlerde ve kat sınırının düğüm merkezine göre gösterilir.',output);
   for(const row of rows){
    const v=row.forces[axis],m=row.moments[1-axis];
    const p=make('p',[M.floors[row.floor].name+' → '+M.floors[row.floor-1].name,
      row.ok?'Dengede':'Dengeyi inceleyin','V'+v.axis+' '+fmt(v.reaction)+' kN',
      'M'+m.axis+' '+fmt(m.reaction)+' kN·m','MZ '+fmt(row.moments[2].reaction)+' kN·m','Referans ('+row.origin.map(fmt).join(', ')+') m'].join(' · '),output);
    if(!row.ok)p.style.color='#ffad88';
    const detail=make('details',undefined,output);
    detail.dataset.center222=row.floor;
    make('summary','Yük merkezi ve moment kolları',detail);
    const transverse=axis===0?'Y':'X';
    make('p','Girilen kaydırma '+fmt(offset*100)+' cm · Gerçek kol, yük merkezinin '+transverse+' koordinatından kesit referansı çıkarılarak bulunur.',detail);
    make('p','Üstten aşağı birikimli tepkiler · Tüm moment kolları seçilen kesit referansına göredir.',detail);
    for(const e of row.arms){
     if(!e.sum){
      make('p',M.floors[e.floor].name+' · 0 kN · Bu katta ek yük yok.',detail);
      continue;
     }
     make('p',[M.floors[e.floor].name,select.value+' '+fmt(e.sum)+' kN','Yük merkezi (X, Y, Z) = ('+e.point.map(fmt).join(', ')+') m',
      transverse+' kolu '+fmt(e.arm*100)+' cm','MZ katkısı '+fmt(e.contribution)+' kN·m',
      'Birikimli V'+v.axis+' '+fmt(e.shear)+' kN','Birikimli MZ '+fmt(e.torsion)+' kN·m'].join(' · '),detail);
    }
    make('p','Beklenen kesme tepkisi '+fmt(row.expectedShear)+' kN · Çözüm farkı '+fmt(row.shearError)+' kN · Sınır 0,000001 kN',detail);
    make('p','Kuvvet ve koldan beklenen MZ tepkisi '+fmt(row.expected)+' kN·m · Çözüm farkı '+fmt(row.error)+' kN·m · Sınır 0,000001 kN·m',detail);
   }
  }catch(err){output.textContent='Deney tamamlanamadı · '+err.message}
 };
 if(trial){
  shift.value=trial.cm;
  fields.forEach((f,i)=>f.value=trial.loads[i]);
  box.open=true;
  render226(output,trial.rows,trial.bounds,trial.loads);
  make('p','Dört yön özeti temel teması raporuna eklendi.',output);
 }
}

// Shift the equal-force centroid toward the extreme column line without reverse loads.
function weights221(group,axis,offset){
 if(!Number.isFinite(offset))throw Error('Dışmerkezlik geçersiz.');
 const count=group.length;
 if(!offset)return Array(count).fill(1/count);
 const coords=group.map(n=>n.xyzM[1-axis]);
 const center=coords.reduce((s,x)=>s+x,0)/count;
 const edge=offset>0?Math.max(...coords):Math.min(...coords);
 const ratio=offset/(edge-center);
 if(!Number.isFinite(ratio)||ratio<=0||ratio>1+1e-12)throw Error('Dışmerkezlik kolon sınırını aşıyor.');
 const share=Math.min(1,ratio),hits=coords.filter(x=>x===edge).length;
 return coords.map(x=>(1-share)/count+(x===edge?share/hits:0));
}

function center222(group,weights,axis,offset){
 const sum=weights.reduce((s,w)=>s+w,0);
 if(!group.length||group.length!==weights.length||weights.some(w=>!Number.isFinite(w)||w<0)||Math.abs(sum-1)>1e-10)
  throw Error('Kat yükü dağılımı geçersiz.');
 const point=[0,1,2].map(j=>group.reduce((s,n,i)=>s+weights[i]*n.xyzM[j],0)/sum);
 const mean=group.reduce((s,n)=>s+n.xyzM[1-axis],0)/group.length;
 if(!point.every(Number.isFinite)||Math.abs(point[1-axis]-mean-offset)>1e-8)
  throw Error('Yük merkezi doğrulanamadı.');
 return {point,sum};
}

function cumulative223(centers,floor,axis,origin,direction=1){
 if(![1,-1].includes(direction))throw Error("Yük işareti geçersiz.");
 const arms=[];
 let shear=0,torsion=0;
 for(let i=centers.length-1;i>=floor-1;i--){
  const e=centers[i];
  if(e.floor!==i+1||!Number.isFinite(e.sum)||e.sum<0)throw Error('Kat yükü sırası veya kuvveti geçersiz.');
  const arm=e.point[1-axis]-origin[1-axis];
  const contribution=(axis===0?1:-1)*direction*e.sum*arm;
  shear-=direction*e.sum;
  torsion+=contribution;
  if(!Number.isFinite(torsion)||!Number.isFinite(shear))throw Error('Kat bileşkesi geçersiz.');
  arms.push({...e,arm,contribution,shear,torsion});
 }
 if(!arms.length)throw Error('Kat yükü bulunamadı.');
 return {arms,expected:torsion,expectedShear:shear};
}

function envelope226(cases,count){
 const directions=['+X','−X','+Y','−Y'];
 if(!Number.isInteger(count)||count<1||cases.size!==4)throw Error('Dört tam çözüm gerekli.');
 return Array.from({length:count},(_,i)=>{
  const floor=i+1;
  const rows=directions.map(direction=>({direction,values:values229(cases.get(direction),i,count)}));
  const components=['VX','VY','MX','MY','MZ'].map((label,j)=>{
   const values=rows.map(r=>({direction:r.direction,value:r.values[j]}));
   const sorted=values.slice().sort((a,b)=>a.value-b.value);
   const peak=Math.max(...values.map(x=>Math.abs(x.value)));
   const critical=values.filter(x=>peak-Math.abs(x.value)<=1e-6);
   return {label,values,min:sorted[0],max:sorted[3],critical,peak};
  });
  return {floor,components};
 });
}

async function solve226(result,offset,loads,current,progress,control){
 const cases=new Map();
 for(const [name,axis,sign] of [['+X',0,1],['−X',0,-1],['+Y',1,1],['−Y',1,-1]]){
  if(!current())throw Error('Girdiler değişti.');
  progress(name,cases.size+1);
  await new Promise(resolve=>setTimeout(resolve,control?100:20));
  if(!current())throw Error('Girdiler değişti.');
  if(control?.stopped)throw Object.assign(Error("Dört yön durduruldu."),{stopped230:cases.size});
  try{
   const series=result.lateral220(axis,offset,loads,sign);
   for(let i=0;i<loads.length;i++)values229(series,i,loads.length);
   shear236(loads,name,series[0].forces[axis].reaction);
   cases.set(name,series);
  }catch(err){
   throw Object.assign(Error(name+' · '+err.message),{failed229:cases.size});
  }
 }
 if(!current())throw Error('Girdiler değişti.');
 return envelope226(cases,loads.length).map(row=>({...row,origin:cases.get('+X')[row.floor-1].origin}));
}

function render226(output,rows,bounds,loads){
 output.replaceChildren();
 make('strong','Dört yön · Kat tepkileri',output);
 status229(output,4);
 const balance=make("section",undefined,output);
 balance.dataset.shear236="kN";
 for(const line of balance236(rows,loads))make("p",line,balance);
 if(bounds){
  const detail=make('details',undefined,output);
  detail.dataset.bounds235='cm';
  make('summary',bounds[0],detail);
  for(const line of bounds.slice(1))make('p',line,detail);
 }
 make('p','Her bileşen için en büyük mutlak değere 0,000001 birim içinde kalan yönler birlikte gösterilir. Dışmerkezlik X yüklerinde Y, Y yüklerinde X boyunca uygulanır.',output);
 for(const row of rows){
  const box=make('section',undefined,output);
  box.dataset.floor226=row.floor;
  make('h4',M.floors[row.floor].name+' → '+M.floors[row.floor-1].name,box);
  for(const c of row.components){
   const unit=c.label.startsWith('V')?'kN':'kN·m';
   const text=v=>v.direction+' ('+Number(v.value.toPrecision(8))+' '+unit+')';
   const detail=make('details',undefined,box);
   make('summary',c.label+' · '+(c.peak<=1e-6?'Sıfıra yakın':c.critical.map(text).join(' / ')),detail);
   make('p','En küçük '+text(c.min)+' · En büyük '+text(c.max),detail);
   for(const v of c.values)make('p',text(v),detail);
  }
 }
}

function report227(rows,loads,cm,floors,sources=[],bounds){
 const summary=summary233(loads,cm,floors,sources);
 if(!rows.length||rows.length!==loads.length||!loads.every(Number.isFinite)||!Number.isFinite(cm))throw Error('Yatay yük bilgisi eksik.');
 const lines=['Dört yön · Kat tepkileri · Deneysel ön inceleme',
  '(G+Q+yatay) − (G+Q) · Global eksenler · Deprem ve rüzgâr tasarımı kapsam dışı.',
  summary.total,summary.shift+' · Kolon üst uçları ortalamasından X yükünde Y, Y yükünde X boyunca.',
  ...(bounds?bounds:['Geometrik sınır bilgisi yok.']),
  ...balance236(rows,loads),
  'Mutlak maksimuma 0,000001 birim içinde kalan yönler birlikte gösterilir.'];
 rows.forEach(({floor,origin,components},i)=>{
  if(floor!==i+1||origin?.length!==3||!origin.every(Number.isFinite)||components.length!==5)throw Error('Kat referansı veya tepki eksik.');
  lines.push(summary.rows[i]+' · Referans XYZ ('+origin.join(', ')+') m');
  for(const c of components){
   const unit=c.label.startsWith('V')?'kN':'kN·m';
   const fmt=v=>v.direction+' ('+Number(v.value.toPrecision(8))+' '+unit+')';
   lines.push(c.label+' · '+c.values.map(fmt).join(' / '),
    'En küçük '+fmt(c.min)+' · En büyük '+fmt(c.max)+' · Kritik '+(c.peak<=1e-6?'Sıfıra yakın':c.critical.map(fmt).join(' / ')));
  }
 });
 return '\n\n'+lines.join('\n');
}

function inputs228(loads,cm,count){
 if(!count||loads.length!==count)throw Error('Dört yön için üst kat ve her katta yük bilgisi gerekli.');
 if(!Number.isFinite(cm))throw Error('Dışmerkezliği cm olarak girin.');
 if(loads.some(v=>!Number.isFinite(v)||v<0)||!loads.some(v=>v>0))
  throw Error('Kat yükleri negatif olamaz. Her alanı doldurun ve en az bir pozitif yük girin.');
 const sum=loads.reduce((a,b)=>a+b,0);
 if(!Number.isFinite(sum))throw Error('Kat yükleri toplamı sayı sınırını aşıyor.');
 return {loads,cm,sum};
}

function values229(series,i,count){
 const row=series?.[i];
 if(series?.length!==count||row?.floor!==i+1||row.ok!==true)throw Error((i+1)+'. kat dengesi veya kapsamı eksik.');
 const values=[row.forces?.[0],row.forces?.[1],...(row.moments||[])].map(m=>m?.reaction);
 if(values.length!==5||!values.every(Number.isFinite))throw Error((i+1)+'. kat tepkisi eksik.');
 return values;
}

function status229(host,index,failed=false,stopped=false){
 const list=make('ol',undefined,host);
 list.setAttribute('aria-label','Yatay deney yönleri');
 list.setAttribute('aria-live','polite');
 ['+X','−X','+Y','−Y'].forEach((direction,i)=>{
  const state=i<index?'Tamamlandı':stopped?'Çalıştırılmadı':i===index?(failed?'Başarısız':'Çözülüyor'):(failed?'Çalıştırılmadı':'Bekliyor');
  const item=make('li',direction+' · '+state,list);
  item.dataset.direction229=state;
  if(i===index&&!stopped)item.style.color=failed?'#ffad88':'#83ffec';
 });
}

function run230(host,result,offset,loads,current){
 host.replaceChildren();
 const control={stopped:false};
 const stop=make('button','Dört yönü durdur',host);
 stop.style.cssText='width:100%;min-height:48px';
 stop.onclick=()=>{
  control.stopped=true;
  stop.disabled=true;
  stop.textContent='Durduruluyor…';
 };
 const list=make('div',undefined,host);
 return solve226(result,offset,loads,current,(_,i)=>{
  list.replaceChildren();
  status229(list,i-1);
 },control);
}

function stopped230(host,index,restart){
 host.replaceChildren();
 make('p','Dört yön durduruldu. Kısmi sonuçlar rapora eklenmedi.',host);
 status229(host,index,false,true);
 const again=make('button','Aynı girdilerle yeniden başlat',host);
 again.style.cssText='width:100%;min-height:48px';
 again.onclick=()=>{if(again.isConnected)restart.click()};
}

function track232(shift,fields,initial){
 const inputs=[shift,...fields];
 const sources=inputs.map((field,i)=>{
  field.addEventListener('input',()=>{sources[i]='manual'});
  return initial?.[i]??'initial';
 });
 return sources;
}

function summary233(loads,cm,floors,sources=[]){
 const {sum}=inputs228(loads,cm,floors.length-1);
 const label=i=>({initial:'Başlangıç değeri',manual:'Elle girildi',draft:'Taslaktan alındı'}[sources[i]]??'Kaynak bilinmiyor');
 return {
  total:'Yön başına toplam yatay yük '+Number(sum.toPrecision(12))+' kN',
  shift:'Dışmerkezlik '+cm+' cm · '+label(0),
  rows:loads.map((v,i)=>floors[i+1].name+' → '+floors[i].name+' · Kat yükü '+v+' kN · '+label(i+1))
 };
}

function groups234(nodes,owners){
 const tops=new Map();
 for(const n of nodes){
  const e=owners.get(n.element);
  if(e?.type!=='Kolon'||e.floor<1)continue;
  const old=tops.get(n.element);
  if(!old||n.xyzM[2]>old.xyzM[2])tops.set(n.element,n);
 }
 const floors=new Map();
 for(const [id,n] of tops){
  const floor=owners.get(id).floor;
  if(!floors.has(floor))floors.set(floor,[]);
  floors.get(floor).push(n);
 }
 const count=Math.max(0,...Array.from(owners.values(),e=>e.floor));
 if(!count||floors.size!==count)throw Error('Her üst katta kolon gerekli.');
 return {floors,count};
}

function limits234(nodes,owners,loads,cm,names){
 const {floors,count}=groups234(nodes,owners);
 inputs228(loads,cm,count);
 const lines=[],ranges=[],fmt=x=>Number((100*x).toPrecision(12));
 let min=-Infinity,max=Infinity;
 for(let i=1;i<=count;i++){
  const name=names[i].name,group=floors.get(i);
  if(!loads[i-1]){lines.push(name+' · 0 kN · Sınır uygulanmaz');continue}
  for(const axis of [0,1]){
   const coords=group.map(n=>n.xyzM[1-axis]);
   const center=coords.reduce((a,b)=>a+b,0)/coords.length;
   const lo=Math.min(...coords)-center,hi=Math.max(...coords)-center;
   if(!Number.isFinite(lo+hi))throw Error(name+' · Kolon koordinatları eksik.');
   const line=name+' · '+(axis?'Y yükü, X kayması':'X yükü, Y kayması')+' · '+fmt(lo)+' … '+fmt(hi)+' cm';
   try{weights221(group,axis,cm/100)}
   catch(e){throw Error((axis?'+Y':'+X')+' · '+e.message+' '+line)}
   lines.push(line);
   ranges.push({lo,hi,label:name+' ('+(axis?'Y':'X')+' yükü)'});
   min=Math.max(min,lo);max=Math.min(max,hi);
  }
 }
 const governing=(key,value)=>ranges.filter(r=>Math.abs(r[key]-value)<=1e-12*Math.max(1,Math.abs(value))).map(r=>r.label).join(', ');
 return ['Ortak dışmerkezlik aralığı '+fmt(min)+' … '+fmt(max)+' cm',...lines,
  'Alt sınır '+fmt(min)+' cm · '+governing('lo',min),
  'Üst sınır '+fmt(max)+' cm · '+governing('hi',max)];

}

function shear236(loads,direction,reaction){
 const {sum}=inputs228(loads,0,loads.length);
 const applied=direction.startsWith('−')?-sum:sum;
 const residual=applied+reaction;
 if(!Number.isFinite(reaction)||!Number.isFinite(residual)||Math.abs(residual)>1e-6)
  throw Error('Taban kesme dengesi sağlanmadı. İşaretli fark '+residual+' kN, tolerans 0,000001 kN.');
 return {applied,reaction,residual};
}

function balance236(rows,loads){
 if(rows[0]?.floor!==1)throw Error('Taban kesiti eksik.');
 const fmt=x=>(x>0?'+':'')+Number(x.toPrecision(12));
 const lines=['Taban kesme dengesi · İşaretli fark = yük + tepki · Tolerans 0,000001 kN'];
 for(const direction of ['+X','−X','+Y','−Y']){
  const axis='V'+direction[1];
  const values=rows[0].components.find(c=>c.label===axis)?.values.filter(v=>v.direction===direction);
  if(values?.length!==1)throw Error(direction+' · Taban tepkisi eksik veya tekrarlı.');
  const {applied,reaction,residual}=shear236(loads,direction,values[0].value);
  lines.push(direction+' · Yük '+fmt(applied)+' kN · '+axis+' '+fmt(reaction)+' kN · Fark '+fmt(residual)+' kN');
 }
 return lines;
}
