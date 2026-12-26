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

// G01: floor-local reference graph. No snapping or mutation of the design model.
function inventory57(m){
 return m.floors.map(f=>{
  const nodes=[],issues=[],members=[],byPosition=new Map(),edges=new Set();
  function node(ref){
   const xy=pt(ref,m);
   if(!xy||!xy.every(Number.isFinite))throw Error(f.name+' · Geçersiz düğüm');
   const key=xy.join(',');
   if(!byPosition.has(key)){
    const n={id:nodes.length+1,xy,uses:[],support:false,links:[]};
    nodes.push(n);byPosition.set(key,n);
   }
   return byPosition.get(key);
  }
  for(const e of f.e){
   const refs=[...new Set(axisNodes(e).map(node))];
   for(const n of refs)n.uses.push(e.name);
   members.push({name:e.name,type:e.type,refs:refs.map(n=>n.id)});
   if(e.type==='Kolon')node(e.a).support=true;
   if(e.type==='Perde'&&wallHeight(e,f)>=f.h-1e-6)node(e.a).support=node(e.b).support=true;
   if(e.type!=='Kiriş')continue;
   const a=node(e.a),b=node(e.b),key=[a.id,b.id].sort().join('/');
   if(a===b||edges.has(key))issues.push(e.name+' · Sıfır boy veya yinelenen kiriş');
   edges.add(key);a.links.push(b.id);b.links.push(a.id);
  }
  const reached=new Set(nodes.filter(n=>n.support).map(n=>n.id));
  for(const id of reached)for(const next of nodes[id-1].links)reached.add(next);
  for(const n of nodes)if(n.links.length&&!reached.has(n.id))
   issues.push('D'+n.id+' · Kolon veya tam boy perde ucuna aks düğümleriyle ulaşılmıyor · '+n.uses.join(', '));
  return {name:f.name,nodes,members,issues};
 });
}

async function trace57(m,graph){
 const {floors}=audit33(m);
 const issues=graph.flatMap((g,i)=>{
  const a=floors[i],f=m.floors[i],slabs=slabs27(m,f);
  const reasons=[...g.issues,...a.errors];
  if(!f.vertical30?.E)reasons.push('Kat elastisite modülü E eksik.');
  if(a.missing||slabs.note)reasons.push(slabs.note||'Döşeme yükü eksik.');
  for(const [j,p] of a.points.entries()){
   if(!['G','Q'].includes(p.kind)||![p.P,p.x,p.y].every(Number.isFinite)||p.P<=0)
    reasons.push((j+1)+'. yük · Sınıf, büyüklük veya konum geçersiz.');
   if(!p.beam){
    const issue=issue27(slabs,[p.x,p.y]);
    if(issue)reasons.push((j+1)+'. nokta · '+issue);
   }
  }
  return reasons.map(t=>g.name+' · '+t);
 });
 if(issues.length)return {issues};
 const {rows,total}=factors35(floors,1,1);
 if(!(total>0))throw Error('Kayıtlı toplam yük pozitif olmalı.');
 const stories=m.floors.map((f,i)=>({
  ...floor18(m,f),name:f.name,E:f.vertical30.E,P:rows[i].P,x:rows[i].x??0,y:rows[i].y??0
 }));
 for(const s of stories)if(s.short.length)issues.push(s.name+' · Kısa perde · '+s.short.join(', '));
 issues.push(...contact20(stories));
 if(issues.length)return {issues};
 const levels=await run18({allowZero:true,stories});
 const balances=floors.map((f,i)=>balance45(f,levels,i,[1,1]));
 if(balances.some(b=>!b.ok))throw Error('Kat kuvvet veya moment dengesi sağlanamadı.');
 return {issues,levels,balances,total,floors};
}

$('trace57').onclick=async()=>{
 const m=clone(M),stamp=JSON.stringify(M);
 managerMode='axisTrim';mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;
 const root=make('section',undefined,mgr);
 root.style.cssText='display:grid;gap:12px;min-width:0;overflow-wrap:anywhere';
 const head=make('div',undefined,root);head.className='floorHead';
 make('h2','Düğüm ve yük denetimi',head);
 make('button','Kapat',head).onclick=()=>mgr.hidden=true;
 make('small','Tüm katlar · Kayıtlı G + Q · Rijit kat ve eksenel mesnet ön hesabı. Yalnız etkin döşeme öz ağırlığı dahil. Kolon, perde ve kiriş öz ağırlıkları, yatay etkiler ve temel etkileşimi hariç. 3B çözüm veya tasarım onayı vermez.',root);
 const status=make('strong','Düğümler denetleniyor…',root),out=make('div',undefined,root);
 const fmt=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:4});
 function note(text,parent=out){make('p',text,parent)}
 function stale(){
  if(!root.isConnected||mgr.hidden)return true;
  if(JSON.stringify(M)===stamp)return false;
  out.replaceChildren();status.textContent='Proje değişti. Denetimi yeniden açın.';status.style.color='#ffbf70';return true;
 }
 try{
  const transfer=await checkNodeTransfer(m);
  if(stale())return;
  const graph=inventory57(m);
  note(transfer.elements+' eleman · '+transfer.count+' koordinat başvurusu eşleşti. Düğüm numaraları kat içinde geçerli. Aks bağlantısı fiziksel mesnet garantisi vermez.');
  for(const g of graph){
   const d=make('details',undefined,out);
   make('summary',g.name+' · '+g.nodes.length+' aks düğümü',d);
   for(const n of g.nodes)note('D'+n.id+' · ('+n.xy.map(fmt).join(' / ')+') cm · '+n.uses.join(', '),d);
   for(const e of g.members)note(e.type+' '+e.name+' · '+(e.refs.map(i=>'D'+i).join(' → ')||'Aks referansı yok'),d);
  }
  status.textContent='Kayıtlı düşey yükler denetleniyor…';
  const r=await trace57(m,graph);
  if(stale())return;
  if(r.issues.length){
   status.textContent='Ön hesap durduruldu';status.style.color='#ffbf70';
   for(const issue of r.issues)note(issue);
   return;
  }
  status.textContent='Düşey denge sağlandı · '+fmt(r.total)+' kN';
  for(const [i,b] of r.balances.entries()){
   const f=r.floors[i],d=make('details',undefined,out);d.open=i===0;
   make('summary',f.name+' · Tepki '+fmt(b.reaction)+' kN',d);
   note('Kat yükü '+fmt(b.local)+' + üstten '+fmt(b.above)+' kN',d);
   for(const e of f.entries)note(e.name+' · G '+fmt(e.G)+' · Q '+fmt(e.Q)+' kN',d);
   f.points.forEach((p,j)=>note((p.beam?p.source:'Nokta '+(j+1))+' · '+p.kind+' '+fmt(p.P)+' kN · ('+fmt(p.x)+' / '+fmt(p.y)+') cm',d));
   for(const row of r.levels[i].rows)note(row.name+' · '+fmt(row.N)+' kN'+(row.N<0?' · Çekme, mesnedi inceleyin':''),d);
   note('Mutlak farklar · Fz '+fmt(b.errors[0])+' kN · Mx '+fmt(b.errors[1])+' · My '+fmt(b.errors[2])+' kN·m',d);
  }
 }catch(err){if(!stale()){status.textContent=err.message;status.style.color='#ffbf70'}}
};

// The same geometric node may host separate end stations. Keep the builder's numbering.
function frame58(){
 const data=amBuild();
 if(!data.elements.length)throw Error('Önce taşıyıcı eleman ekleyin.');
 const frame=mcBuild(data,false);
 const names=new Map(data.elements.map(e=>[e.key,e.floorName+' · '+e.name]));
 return {data,frame,names};
}
function dofIndex58(stations,count){
 const index=new Map();
 for(const n of stations){
  if(n.dofs.length!==6||n.xyzM.length!==3||!n.xyzM.every(Number.isFinite))throw Error('Geçersiz 3B istasyon.');
  n.dofs.forEach((id,j)=>{
   if(index.has(id)||!Number.isSafeInteger(id)||id<1||id>count)throw Error('Serbestlik numarası geçersiz veya yinelenmiş.');
   index.set(id,{station:n,axis:MC_DOF[j]});
  });
 }
 if(index.size!==count)throw Error('Serbestlik listesi eksik.');
 return index;
}

function restraints58(index,foundations,connections){
 const states=new Map();
 function state(id){
  if(!index.has(id))throw Error('Kısıt bilinmeyen serbestliğe bağlı.');
  if(!states.has(id))states.set(id,{ties:0});
  return states.get(id);
 }
 for(const c of connections)for(const row of c.rows)for(const t of row.terms){
  if(t.coef!==0)state(t.dof).ties++;
 }
 for(const f of foundations){
  function assign(id,kind,k){
   const entry=state(id),{station,axis}=index.get(id);
   if(entry.kind||station.element!==f.element||!axis.startsWith('U'))throw Error('Çakışan veya yanlış yönlü temel kısıtı.');
   entry.kind=kind;entry.k=k;
  }
  for(const row of f.rows){
   if(row.terms.length!==1||row.terms[0].coef!==1||row.rhs!==0)throw Error('Beklenmeyen mesnet denklemi.');
   assign(row.terms[0].dof,'fixed');
  }
  for(const s of f.springs){
   if(!Number.isFinite(s.kKNperM)||s.kKNperM<=0)throw Error('Geçersiz yay rijitliği.');
   assign(s.dof,'spring',s.kKNperM);
  }
 }
 return states;
}

function audit58(){
 const {data,frame,names}=frame58();
 const issues=[...data.issues];
 for(const key of data.connectionIntent.orphanRecords)issues.push({element:key,message:"Bağlantı kaydı güncel elemanla eşleşmiyor."});
 let link,ground;
 if((data.surfaces.length||data.foundations.length)&&data.status!=='INCOMPLETE'){
  try{
   const mesh=meshBuild(data);
   issues.push(...mesh.issues);
   if(mesh.status!=='INCOMPLETE'){
    link=link49Build(data,mesh,false);
    ground=ground50Build(data,mesh,false);
   }
  }catch(e){issues.push({message:e.message})}
 }
 const stations=[...frame.stations,...(link?.shellNodes??[])];
 const index=dofIndex58(stations,link?.dofCount??frame.dofCount);
 const connections=link?[...link.frameConstraints,...link.links]:frame.constraints;
 const foundations=ground?.foundations??[];
 const states=restraints58(index,foundations,connections);
 issues.push(...(ground??link??frame).pending);
 if(!foundations.some(f=>f.rows.length||f.springs.length))issues.push({message:'Etkin temel kısıtı veya yayı bulunamadı. Otomatik ankastre atanmadı.'});
 const rank=(ground??link)?.rank;
 if(rank&&(rank.inconsistent||rank.sensitive||rank.dependent))issues.push({message:'Kısıt denklemleri · Bağımlı '+rank.dependent+' · Tutarsız '+rank.inconsistent+' · Toleransa duyarlı '+rank.sensitive});
 return {stations,index,states,names,issues,foundations,connections,frame,link,rank};
}

$('dof58').onclick=()=>{
 managerMode='axisTrim';mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;
 const root=make('section',undefined,mgr);root.style.cssText='display:grid;gap:10px;min-width:0;overflow-wrap:anywhere';
 const head=make('div',undefined,root);head.className='floorHead';
 make('h2','3B düğüm ve mesnetler',head);
 make('button','Kapat',head).onclick=()=>mgr.hidden=true;
 make('small','Tüm katlar · Mekanik bağlantı taslağı. Numaralar bu denetime aittir. Aynı konumdaki uçlar ayrı olabilir. Kısıt sayısı stabiliteyi veya taşıma gücünü kanıtlamaz.',root);
 try{
  const r=audit58(),stamp=JSON.stringify(M),pitch=meshTarget;
  const fmt=n=>Number(n.toPrecision(6)).toLocaleString('tr-TR',{maximumSignificantDigits:6});
  const label=id=>r.names.get(id)??id??'Model';
  const summary=make('strong',r.frame.stations.length+' çubuk istasyonu · '+(r.link?.shellNodes.length??0)+' kabuk düğümü · '+r.index.size+' serbestlik',root);
  const panel=make('div',undefined,root);panel.style.cssText='display:grid;gap:10px;min-width:0';
  function current(){
   if(stamp===JSON.stringify(M)&&pitch===meshTarget)return true;
   summary.textContent='Model veya ağ aralığı değişti. Denetimi yeniden açın.';panel.replaceChildren();return false;
  }
  const values=[...r.states.values()];
  make('div',values.filter(s=>s.kind==='fixed').length+' tutulu öteleme · '+values.filter(s=>s.kind==='spring').length+' yay · '+r.connections.length+' bağlantı',panel);
  for(const f of r.foundations){
   make('div',label(f.element)+' · '+fmt(f.areaM2)+' m² · X/Y/Z yay toplamları '+f.totalKNperM.map(fmt).join(' / ')+' kN/m',panel);
  }
  if(r.issues.length){
   const d=make('details',undefined,panel);
   make('summary','İncelenecek kayıtlar ('+r.issues.length+')',d).style.color='#ffc186';
   let n=0;
   const more=make('button','Daha fazla göster',d);
   more.onclick=()=>{
    if(!current())return;
    for(const issue of r.issues.slice(n,n+25)){
     const p=make('p',label(issue.element)+' · '+issue.message,d);more.before(p);
    }
    n+=25;more.hidden=n>=r.issues.length;
   };
   more.click();
  }
  if(!r.stations.length){make('p','Listelenecek geçerli analitik istasyon yok.',panel);return}
  const select=make('select',undefined,panel);
  select.style.cssText='width:100%;min-width:0';select.setAttribute('aria-label','3B eleman');
  const groups=new Map();
  for(const s of r.stations){
   if(!groups.has(s.element)){
    groups.set(s.element,[]);
    make('option',label(s.element),select).value=s.element;
   }
   groups.get(s.element).push(s);
  }
  const nav=make('div',undefined,panel);nav.style.cssText='display:flex;align-items:center;justify-content:space-between';
  const prev=make('button','Önceki',nav),page=make('span',undefined,nav),next=make('button','Sonraki',nav);
  const card=make('div',undefined,panel);card.style.cssText='background:#102333;color:#edfaff;border-radius:10px;padding:12px;line-height:1.7';
  let i=0;
  function draw(){
   if(!current())return;
   const list=groups.get(select.value),n=list[i];
   prev.disabled=i===0;next.disabled=i===list.length-1;page.textContent=(i+1)+' / '+list.length;
   card.replaceChildren();
   make('b',n.id+' · '+(n.geometricNode??'Ağ '+n.meshNode),card);
   make('div','X / Y / Z · '+n.xyzM.map(fmt).join(' / ')+' m',card);
   for(const id of n.dofs){
    const s=r.states.get(id),axis=r.index.get(id).axis;
    const lines=[];
    if(s?.kind==='fixed')lines.push('Öteleme tutulu');
    if(s?.kind==='spring')lines.push('Yay '+fmt(s.k)+' kN/m');
    if(s?.ties)lines.push(s.ties+' bağ denklemi');
    make('div',axis+' #'+id+' · '+(lines.join(' · ')||'Doğrudan kısıt yok'),card);
   }
  }
  prev.onclick=()=>{i--;draw()};next.onclick=()=>{i++;draw()};select.onchange=()=>{i=0;draw()};draw();
  make('small','U öteleme, R dönme. Doğrudan kısıt bulunmaması mekanizma anlamına gelmez. Yaylar iki yönlü doğrusaldır. Ofset kabulü kapalı. Kesin tasarım ve analiz onayı verilmez.',panel);
 }catch(err){make('p',err.message,root).style.color='#ffc186'}
};

function rank59(k){
 const a=global51Rank(k,true),b=global51Rank(k,true,1e-12),issues=[];
 if(a.state==='DEFERRED_SIZE')issues.push('240 serbestlik sınırı aşıldı. Sayısal rank hesaplanmadı.');
 else {
  if([a,b].some(x=>x.state!=='NUMERICAL_DIAGNOSTIC'))issues.push('Rijitliğin pozitif yarı tanımlılığı doğrulanmadı.');
  if(a.nullity||b.nullity)issues.push('Olası mekanizma veya eksik kısıt. Boş uzay boyutu '+a.nullity+' / '+b.nullity+'.');
  if(a.rank!==b.rank)issues.push('Sonuç toleransa duyarlı.');
 }
 if(k.zeroUnconstrainedDofs.length)issues.push('Rijitliği ve kısıtı olmayan serbestlik sayısı '+k.zeroUnconstrainedDofs.length);
 const c=k.constraintRank;
 if(c&&(c.inconsistent||c.sensitive||c.dependent))issues.push('Kısıt denklemlerini inceleyin.');
 return {a,b,issues};
}
function assembly59(E,nu){
 const {data,frame,names}=frame58();
 if(data.status==='INCOMPLETE')throw Error('Analitik geometri eksik.');
 if(M.floors.some(f=>f.e.some(e=>e.cutProfile)))throw Error('Çokgen kolon için çubuk rijitliği doğrulanmadı.');
 const hasShell=data.surfaces.length||data.foundations.length;
 const mesh=hasShell?meshBuild(data):{revision:data.revision,targetCm:meshTarget,nodes:[],surfaces:[],status:'NOT_SOLVED'};
 const k=global51Build(data,mesh,E,nu,false);
 const stations=[...k.stations,...k.shellNodes];
 dofIndex58(stations,k.dofCount);
 const rank=rank59(k);
 const issues=[...rank.issues,...data.issues,...k.pending,...data.connectionIntent.orphanRecords.map(key=>'Eski bağlantı '+key)]
  .map(x=>typeof x==='string'?x:[names.get(x.element),x.message].filter(Boolean).join(' · '));
 if(!data.foundations.length)issues.push('Temel mesnedi bulunamadı.');
 return {k,data,frame,names,stations,rank,issues};
}

// Isolated member experiment only. Reactions come from the six constrained DOFs.
function equilibrium59(arm,load,reaction){
 if(![arm,load,reaction].every((a,i)=>a.length===(i?6:3)&&a.every(Number.isFinite)))throw Error('Geçersiz denge verisi.');
 const moment=load52Cross(arm,load);
 return load.map((v,i)=>{
  const lever=i<3?0:moment[i-3],net=v+lever+reaction[i];
  const limit=1e-7*Math.max(1,Math.abs(v),Math.abs(lever),Math.abs(reaction[i]));
  return {net,limit,ok:Number.isFinite(net)&&Number.isFinite(limit)&&Math.abs(net)<=limit};
 });
}
function tip59(member,arm,load){
 if(load.length!==6||!load.every(Number.isFinite)||!load.some(Boolean))throw Error('En az bir sıfırdan farklı uç yükü girin.');
 const dofs=Array.from({length:12},(_,j)=>j+1);
 const rows=dofs.slice(0,6).map(dof=>({rhs:0,terms:[{dof,coef:1}]}));
 const k=global51Assemble(12,[{dofs,Kglobal:member.Kglobal}],[],rows);
 const rank=rank59(k);
 if(rank.issues.length)throw Error(rank.issues.join(' '));
 const result=solve53(k,[0,0,0,0,0,0,...load]);
 if(result.status!=='LAB_SOLVED')throw Error('Deneme çözümü doğrulanamadı.');
 const reaction=result.reactionVector.slice(0,6),checks=equilibrium59(arm,load,reaction);
 if(checks.some(c=>!c.ok))throw Error('Altı bileşenli denge sağlanmadı.');
 return {reaction,checks,tip:result.solution.slice(6)};
}

$('stiff59').onclick=()=>{
 managerMode='axisTrim';mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;
 const root=make('section',undefined,mgr);
 root.style.cssText='display:grid;gap:10px;min-width:0;overflow-wrap:anywhere';
 const head=make('div',undefined,root);head.className='floorHead';
 make('h2','Rijitlik ve denge',head);
 make('button','Kapat',head).onclick=()=>mgr.hidden=true;
 make('small','Açık proje · Brüt elastik deneme malzemesini girin. Tüm elemanlarda aynı değerler kullanılır. Projeye kaydedilmez. Tasarım onayı vermez.',root);
 function fields(parent,labels){
  const grid=make('div',undefined,parent);
  grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px';
  return labels.map(label=>{
   const v=make('input',undefined,make('label',label,grid));
   v.type='text';v.setAttribute('aria-label',label);v.style.cssText='width:100%;min-width:0;font-size:16px';
   return v;
  });
 }
 const values=fields(root,['E (MPa)','Poisson oranı']);
 const go=make('button','Global rijitliği denetle',root);
 const out=make('section',undefined,root);out.style.cssText='display:grid;gap:10px;min-width:0';
 for(const v of values)v.oninput=()=>out.replaceChildren();
 const read=v=>v.value.trim()?Number(v.value.replace(',','.')):NaN;
 const fmt=n=>Number(n.toPrecision(5)).toLocaleString('tr-TR',{maximumSignificantDigits:5});
 go.onclick=()=>{
  out.replaceChildren();
  try{
   const [E,nu]=values.map(read);
   if(!(E>0&&Number.isFinite(E)&&nu>-1&&nu<.5))throw Error('E pozitif, Poisson oranı −1 ile 0,5 arasında olmalı.');
   const {data,k,rank,issues,names}=assembly59(E,nu);
   const stamp=JSON.stringify(M),pitch=meshTarget;
   make('strong',k.dofCount+' serbestlik · '+k.stats.frame+' çubuk parçası · '+k.stats.shell+' kabuk üçgeni',out);
   if(rank.a.rank!==undefined)make('div','Kısıtlarla sayısal rank '+rank.a.rank+' / '+k.dofCount+' (10⁻⁹) ve '+rank.b.rank+' / '+k.dofCount+' (10⁻¹²)',out);
   make('small','Sıfır modlar eksik bağlardan veya kabuk dönmelerinden kaynaklanabilir. Tam rank tek başına güvenlik kanıtı değildir.',out);
   if(issues.length){
    make('strong',issues.length+' kayıt incelenmeli',out).style.color='#ffc186';
    const more=make('button','Diğer kayıtları göster',out);
    let pos=0;
    more.onclick=()=>{
     for(const issue of issues.slice(pos,pos+10))more.before(make('div',issue,out));
     pos+=10;more.hidden=pos>=issues.length;
    };
    more.click();
   }else make('div','Bu taramada sayısal rank kaybı saptanmadı.',out);
   if(!k.stats.frame)return;
   make('h3','Bağımsız konsol deneyi',out);
   make('small','Yalnız seçilen parça · İlk uç ankastre, ikinci uç serbest kabul edilir. Proje mesnetleri ve kayıtlı yükler kullanılmaz. Timoshenko çubuğu, global eksenler. Bu sonuç bina dengesini göstermez.',out);
   const select=make('select',undefined,out);select.style.cssText='width:100%;min-width:0';
   const members=frame48Build(data,E,nu,'timoshenko',M).members;
   const coords=new Map(k.stations.map(n=>[n.id,n.xyzM]));
   members.forEach(m=>make('option',names.get(m.element)+' · '+m.from+' → '+m.to+' · '+fmt(m.lengthM)+' m',select));
   const labels=['Fx','Fy','Fz','Mx','My','Mz'],unit=j=>j<3?' kN':' kN·m';
   const inputs=fields(out,labels.map((s,j)=>s+unit(j)));
   for(const v of inputs)v.value='0';
   const solve=make('button','Uç yüküyle dene',out);
   const result=make('div',undefined,out);result.style.lineHeight='1.7';
   select.onchange=()=>result.replaceChildren();
   for(const v of inputs)v.oninput=select.onchange;
   solve.onclick=()=>{
    result.replaceChildren();
    if(stamp!==JSON.stringify(M)||pitch!==meshTarget){out.textContent='Model veya ağ değişti. Yeniden denetleyin.';return}
    try{
     const m=members[select.selectedIndex],arm=coords.get(m.to).map((v,j)=>v-coords.get(m.from)[j]);
     const r=tip59(m,arm,inputs.map(read));
     make('strong','Konsol dengesi · 6/6',result);
     make('div','Ankastre tepkisi · Denge kalanı',result);
     labels.forEach((s,j)=>make('div',s+' '+fmt(r.reaction[j])+unit(j)+' · '+r.checks[j].net.toExponential(2)+unit(j),result));
     make('div','Uç X / Y / Z (mm) · '+r.tip.slice(0,3).map(x=>fmt(1000*x)).join(' / '),result);
    }catch(e){result.textContent=e.message}
   };
  }catch(e){out.textContent=e.message}
 };
};
