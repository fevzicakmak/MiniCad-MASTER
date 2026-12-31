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
 const split=await split60(stories,floors,levels);
 const base={G:base60(floors,split.G.levels,1,0),Q:base60(floors,split.Q.levels,0,1),"G+Q":base60(floors,levels,1,1)};
 return {issues,levels,balances,total,floors,split,base};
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
  panel60(out,r,fmt);
  for(const [i,b] of r.balances.entries()){
   const f=r.floors[i],d=make('details',undefined,out);d.open=i===0;
   make('summary',f.name+' · Tepki '+fmt(b.reaction)+' kN',d);
   note('Kat yükü '+fmt(b.local)+' + üstten '+fmt(b.above)+' kN',d);
   for(const e of f.entries)note(e.name+' · G '+fmt(e.G)+' · Q '+fmt(e.Q)+' kN',d);
   f.points.forEach((p,j)=>note((p.beam?p.source:'Nokta '+(j+1))+' · '+p.kind+' '+fmt(p.P)+' kN · ('+fmt(p.x)+' / '+fmt(p.y)+') cm',d));
   for(const [j,row] of r.levels[i].rows.entries()){
    const values=[r.split.G.levels[i].rows[j].N,r.split.Q.levels[i].rows[j].N,row.N];
    note(row.name+' · '+fmt(row.N)+' kN · G '+fmt(values[0])+' · Q '+fmt(values[1])+' kN',d);
    const tension=['G','Q','G+Q'].filter((_,k)=>values[k]<-1e-7);
    if(tension.length)make('div',row.name+' · Çekme görülen yük durumları '+tension.join(', ')+'. Mesnedi inceleyin.',d).style.color='#ffc186';
   }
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
    for(const f of ground.foundations)f.faces63=mesh.surfaces.find(s=>s.element===f.element&&s.kind==="foundation-midplane")?.triangles;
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
   raftPanel61(panel,f,current,fmt);
   flexPanel64(panel,f,current,fmt);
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

// Independent G and Q solves, preserving support order even with duplicate labels.
async function split60(stories,floors,combined){
 async function solve(g,q){
  const {rows,total}=factors35(floors,g,q);
  const levels=await run18({allowZero:true,stories:stories.map((s,i)=>({
   ...s,P:rows[i].P,x:rows[i].x??0,y:rows[i].y??0
  }))});
  floors.forEach((f,i)=>{
   if(!balance45(f,levels,i,[g,q]).ok)throw Error(f.name+' · Ayrı yük dengesi sağlanamadı.');
  });
  return {total,levels};
 }
 const G=await solve(1,0),Q=await solve(0,1);
 let max=0;
 combined.forEach((level,i)=>level.rows.forEach((r,j)=>{
  const g=G.levels[i].rows[j].N,q=Q.levels[i].rows[j].N;
  const delta=Math.abs(g+q-r.N);
  if(!Number.isFinite(delta)||delta>1e-7*Math.max(1,Math.abs(g),Math.abs(q),Math.abs(r.N)))
   throw Error(floors[i].name+' · '+r.name+' tepki toplamı uyuşmuyor.');
  max=Math.max(max,delta);
 }));
 return {G,Q,max};
}

// External actions only, about the model origin. Positive Fz points up.
function base60(floors,levels,g,q){
 const applied=[0,0,0],support=[0,0,0],scale=[0,0,0];
 function add(target,z,x,y){
  [z,z*y/100,-z*x/100].forEach((a,i)=>{target[i]+=a;scale[i]+=Math.abs(a)});
 }
 for(const f of floors){
  for(const e of f.entries)add(applied,-(g*e.G+q*e.Q),e.x,e.y);
  for(const p of f.points)add(applied,-p.P*(p.kind==='G'?g:q),p.x,p.y);
 }
 for(const r of levels[0].rows)add(support,r.N,r.x,r.y);
 return ['Fz','Mx','My'].map((label,i)=>{
  const net=applied[i]+support[i],limit=Math.max(1,scale[i])*1e-7;
  if(!Number.isFinite(net)||!Number.isFinite(limit)||Math.abs(net)>limit)
   throw Error(label+' · Bina tabanı dengesi sağlanamadı.');
  return {label,applied:applied[i],support:support[i],net,limit};
 });
}

function panel60(out,r,fmt){
 const box=make('section',undefined,out);
 box.style.cssText='margin:12px 0;background:#102333;color:#e6f6ff;border-radius:12px;padding:12px;display:grid;gap:9px;min-width:0';
 make('strong','Bina tabanı · Düşey yükler',box);
 make('div','G sabit '+fmt(r.split.G.total)+' kN · Q hareketli '+fmt(r.split.Q.total)+' kN',box);
 const pick=make('select',undefined,box);pick.setAttribute('aria-label','Taban yük durumu');
 for(const name of ['G+Q','G','Q'])make('option',name,pick);
 const section=make('div',undefined,box);
 pick.onchange=()=>{
  section.replaceChildren();
  make('small','Uygulanan / taban tepkisi / kalan',section);
  for(const c of r.base[pick.value]){
   const unit=c.label==='Fz'?'kN':'kN·m';
   make('p',c.label+' ('+unit+') · '+fmt(c.applied)+' / '+fmt(c.support)+' / '+c.net.toExponential(2),section);
  }
 };
 pick.onchange();
 make('small','Referans plan orijini. Yukarı yön pozitif. Fx, Fy ve Mz hesaplanmadı. Zemin yayı veya temas çözümü içermez.',box);
 make('small','Ayrı G ve Q tepkilerinin toplamıyla birleşik çözüm arasındaki en büyük fark '+r.split.max.toExponential(2)+' kN.',box);
}

// Rigid foundation at its tributary-area centroid, small rotations.
// A translation at r has a generalized force direction [e, r × e].
function raft61(f){
 const sum=f.nodes.reduce((a,n)=>a+n.areaM2,0);
 if(!(sum>0&&Number.isFinite(sum)))throw Error('Temel alanı geçersiz.');
 const center=[0,1,2].map(j=>f.nodes.reduce((a,n)=>a+n.xyzM[j]*n.areaM2,0)/sum);
 const directions=new Map(),upper=[],constraints=[],links=[];
 for(const n of f.nodes){
  const arm=n.xyzM.map((x,j)=>x-center[j]);
  for(let j=0;j<3;j++){
   const e=[0,0,0];e[j]=1;
   directions.set(n.dofs[j],{b:[...e,...load52Cross(arm,e)],node:n.meshNode,axis:j});
  }
 }
 const K=Array.from({length:6},()=>Array(6).fill(0));
 for(const s of f.springs){
  const {b,node,axis}=directions.get(s.dof),k=s.kKNperM;
  if(!(k>0&&Number.isFinite(k)))throw Error('Yay rijitliği geçersiz.');
  links.push({b,node,axis,k});
  for(let i=0;i<6;i++)for(let j=i;j<6;j++)K[i][j]+=k*b[i]*b[j];
 }
 for(const row of f.rows){
  const {b}=directions.get(row.terms[0].dof);
  constraints.push({rhs:0,terms:b.map((coef,i)=>({dof:i+1,coef})).filter(t=>t.coef)});
 }
 for(let i=0;i<6;i++)for(let j=i;j<6;j++)if(K[i][j])upper.push([i+1,j+1,K[i][j]]);
 return {center,links,a:{dofCount:6,upper,constraints,diag:K.map((r,i)=>r[i])}};
}

function solveRaft61(f,load){
 if(load.length!==6||!load.every(Number.isFinite)||!load.some(Boolean))throw Error('En az bir sıfırdan farklı yük girin.');
 const {center,links,a}=raft61(f);
 for(const tol of [1e-9,1e-12]){
  const r=global51Rank(a,true,tol);
  if(r.state!=='NUMERICAL_DIAGNOSTIC'||r.nullity)throw Error('Rijit temel hareketleri yeterince kısıtlanmamış veya sayısal sonuç kararsız.');
 }
 const result=solve53(a,load);
 if(result.status!=='LAB_SOLVED')throw Error(result.message||'Çözüm doğrulanamadı.');
 // K contains only the ground springs. Kq − F is the fixed resultant.
 const fixed=result.reactionVector,spring=Array(6).fill(0);
 const rows=links.map(({b,k,node,axis})=>{
  const u=b.reduce((s,c,j)=>s+c*result.solution[j],0),force=-k*u;
  b.forEach((c,j)=>spring[j]+=force*c);
  return {node,axis,force,u};
 });
 const net=load.map((v,i)=>v+fixed[i]+spring[i]);
 if(net.some((v,i)=>!Number.isFinite(v)||Math.abs(v)>1e-7*Math.max(1,Math.abs(load[i]),Math.abs(fixed[i]),Math.abs(spring[i]))))
  throw Error('Temel denge kalanı sınırı aştı.');
 return {center,fixed,spring,net,rows,q:result.solution};
}

function raftPanel61(parent,f,current,fmt){
 const box=make('details',undefined,parent);
 make('summary','Rijit temel · Yatay ve düşey yük deneyi',box);
 const center=raft61(f).center;
 make('p','Yalnız bu temel ve kayıtlı zemin kısıtları. Üstyapıyla ortak çözüm yapılmaz. Yük ve momentleri global eksenlerde alan merkezine göre girin. X/Y/Z (m) '+center.map(fmt).join(' / '),box);
 make('small','+Z yukarı. Yatay yaylar ayrılmada da etkin kalır. Taşıma gücü ve bina güvenliği kontrol edilmez.',box);
 const source=make('select',undefined,box);
 source.setAttribute('aria-label','Temel yük kaynağı');
 for(const name of ['Elle giriş','G+Q','G','Q'])make('option',name,source);
 source.style.cssText='width:100%;margin-bottom:8px';
 make('small','Kayıtlı yük aktarımı yalnız tek radyede çalışır. Kolon, perde, kiriş ve temel öz ağırlıkları hariç. Döşeme öz ağırlığı yalnız etkinse dahil. Yatay yük aktarılmaz.',box);
 const mode=make('select',undefined,box);
 mode.setAttribute('aria-label','Zemin teması');
 for(const name of ['İki yönlü yay','Düşeyde yalnız basınç'])make('option',name,mode);
 mode.style.cssText='width:100%;margin:8px 0';
 const grid=make('div',undefined,box);grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0';
 const labels=['Fx','Fy','Fz','Mx','My','Mz'],unit=i=>i<3?' kN':' kN·m';
 const fields=labels.map((s,i)=>{
  const v=make('input',undefined,make('label',s+unit(i),grid));
  v.value='0';v.style.cssText='width:100%;min-width:0;font-size:16px';
  return v;
 });
 const go=make('button','Temel tepkilerini hesapla',box),out=make('div',undefined,box);

 let revision=0;
 const clear=()=>{revision++;out.replaceChildren()};
 fields.forEach(v=>v.oninput=clear);
 source.onchange=()=>{clear();grid.style.display=source.selectedIndex?'none':'grid'};
 mode.onchange=clear;
 go.onclick=async()=>{
  const token=++revision;
  if(!current())return;
  out.replaceChildren();
  try{
   const load=source.selectedIndex?await transfer62(f,source.value):fields.map(v=>v.value.trim()?Number(v.value.replace(',','.')):NaN);
   if(token!==revision||!current())return;
   const r=mode.selectedIndex?unilateral62(f,load):solveRaft61(f,load);
   if(source.selectedIndex)make('p',source.value+' · Fz '+fmt(load[2])+' kN · Mx '+fmt(load[3])+' · My '+fmt(load[4])+' kN·m',out);
   if(r.separated){
    make('strong','Ayrılan düğüm '+r.separated.length+' / '+r.count+' · '+r.step+' çözüm',out);
    if(r.separated.length){
     const peak=r.separated.reduce((a,b)=>a.u>b.u?a:b);
     make('p','En büyük açıklık '+fmt(peak.u*1000)+' mm · M'+peak.node+'. Düğüm oranı alan oranı değildir.',out);
     const details=make('details',undefined,out);
     make('summary','Ayrılan düğümler',details);
     make('p',r.separated.map(t=>'M'+t.node).join(', '),details);
    }
   }
   try{map63(out,f,pressure63(f,r),fmt,current)}catch(err){make("p",err.message,out)}
   make('p','Tutulu mesnet / yay / denge kalanı',out);
   labels.forEach((s,i)=>make('p',s+unit(i)+' · '+fmt(r.fixed[i])+' / '+fmt(r.spring[i])+' / '+r.net[i].toExponential(2),out));
   make('p','Merkez X/Y/Z (mm) · '+r.q.slice(0,3).map(v=>fmt(v*1000)).join(' / '),out);
   make('p','Dönme X/Y/Z (rad) · '+r.q.slice(3).map(fmt).join(' / '),out);
   if(r.rows.some(t=>t.axis===2&&t.force< -1e-7))make('strong','Düşey yayda çekme var. Temas kaybını inceleyin.',out).style.color='#ffc186';
   if(!r.rows.length)return;
   let start=0;
   const more=make('button','Yayları göster',out);
   more.onclick=()=>{
    if(!current())return;
    for(const t of r.rows.slice(start,start+20)){
     const p=make('p','M'+t.node+' · '+'XYZ'[t.axis]+' · '+fmt(t.force)+' kN · '+fmt(1000*t.u)+' mm',out);
     more.before(p);
    }
    start+=20;more.hidden=start>=r.rows.length;more.textContent='Sonraki yaylar';
   };
  }catch(err){if(token===revision&&current())out.textContent=err.message}
 };
}

// Transfer vertical actions only after checking a unique base and full section coverage.
async function transfer62(f,kind,asPoints=false){
 const m=clone(M),data=amBuild(),base=m.floors[0];
 const foundations=m.floors.flatMap(l=>l.e.filter(e=>e.type==='Temel'));
 const raft=data.foundations[0];
 if(foundations.length!==1||!base.e.includes(foundations[0])||foundations[0].kind!=='radye'||raft?.element!==f.element)
  throw Error('Aktarım için en alt katta tek radye gerekli.');
 const footprint=[raft.ring.map(p=>p.slice(0,2))];
 const sections=floor18(m,base);
 const keys=data.elements.filter(e=>e.floor===0&&['Kolon','Perde'].includes(e.type));
 if(!keys.length||keys.length!==sections.supports.length)throw Error('Taban mesnetlerini kontrol edin.');
 sections.supports.forEach((s,i)=>{
  if(!data.contacts.some(c=>c.kind==='foundation-contact'&&c.a===keys[i].key&&c.b===f.element)||
     window.polygonClipping.difference(s.pieces,footprint).length)
   throw Error(s.name+' · Kesit bütünüyle radye üzerinde değil veya kot uyumsuz.');
 });
 const r=await trace57(m,inventory57(m));
 if(r.issues.length)throw Error(r.issues.join(' · '));
 const [x,y]=raft61(f).center;
 const [z,mx,my]=r.base[kind].map(c=>c.applied);
 if(!(z<0))throw Error('Seçilen sınıfta düşey yük bulunamadı.');
 if(asPoints)return (kind==='G+Q'?r.levels:r.split[kind].levels)[0].rows.map((row,i)=>{
  const result={x:row.x/100,y:row.y/100,P:row.N};
  if(asPoints==='area'){
   const s=sections.supports[i];
   if(s.name!==row.name)throw Error('Mesnet sırası uyuşmuyor.');
   Object.assign(result,{name:s.name,pieces:s.pieces,A:row.A});
  }
  return result;
 });
 return [0,0,z,mx-y*z,my+x*z,0];
}

// Active set on the original nodes. Removing a spring must not shift the load origin.
function unilateral62(f,load){
 const vertical=new Set(f.nodes.map(n=>n.dofs[2]));
 const z=f.springs.filter(s=>vertical.has(s.dof));
 if(z.length!==vertical.size||new Set(z.map(s=>s.dof)).size!==vertical.size||
    f.rows.some(r=>vertical.has(r.terms[0].dof)))
  throw Error('Tek yönlü temas için her düğümde düşey zemin yayı gerekli.');
 if(!(load[2]<0))throw Error('Temas hesabı için aşağı yönlü bileşke gerekli.');
 const all=raft61(f).links.filter(t=>t.axis===2);
 let open=new Set();
 for(let step=1;step<=40;step++){
  const active=f.springs.filter(s=>!vertical.has(s.dof)||!open.has(s.meshNode));
  const r=solveRaft61({...f,springs:active},load);
  const gaps=all.map(t=>({...t,u:t.b.reduce((v,c,j)=>v+c*r.q[j],0)}));
  const next=new Set(gaps.filter(t=>t.u>1e-11).map(t=>t.node));
  if(next.size===open.size&&[...next].every(n=>open.has(n))){
   if(r.rows.some(t=>t.axis===2&&t.force< -1e-7))throw Error('Düşey yay çekmesi giderilemedi.');
   const separated=gaps.filter(t=>open.has(t.node));
   return {...r,step,separated,count:all.length};
  }
  open=next;
 }
 throw Error('Temas çözümü yakınsamadı. Sonuç gösterilmedi.');
}

// Tributary pressure (kN/m²). Never substitute zero for an unassigned vertical DOF.
function pressure63(f,r){
 const forces=new Map(),open=new Set((r.separated||[]).map(t=>t.node));
 for(const t of r.rows.filter(t=>t.axis===2)){
  if(forces.has(t.node)||open.has(t.node))throw Error('Düşey yay kaydı çakışıyor.');
  forces.set(t.node,t.force);
 }
 let area=0,total=0;
 const points=f.nodes.map(n=>{
  const id=n.meshNode,gap=open.has(id),force=gap?0:forces.get(id),q=force/n.areaM2;
  if(!(n.areaM2>0&&Number.isFinite(q)))throw Error('Harita için tüm düğümlerde düşey yay gerekli.');
  area+=n.areaM2;total+=force;
  return {id,gap,q,force,area:n.areaM2,x:n.xyzM[0],y:n.xyzM[1]};
 });
 if(!points.length||forces.size+open.size!==points.length||!Number.isFinite(total+area)||
   Math.abs(area-f.areaM2)>1e-7*area||Math.abs(total-r.spring[2])>1e-7*Math.max(1,Math.abs(total)))
  throw Error('Basınç alanı veya düşey tepki toplamı uyuşmuyor.');
 const min=points.reduce((a,b)=>a.q<b.q?a:b),max=points.reduce((a,b)=>a.q>b.q?a:b);
 return {points,min,max,mean:total/area};
}

// Each triangle contributes one third of its area to each vertex.
function map63(out,f,p,fmt,current){
 const byId=new Map(p.points.map(n=>[n.id,n]));
 const faces=f.faces63?.map(ids=>ids.map(id=>byId.get(id)));
 if(!faces?.length||faces.some(t=>t.length!==3||t.some(n=>!n)))throw Error('Harita için temel ağı eksik.');
 const contact=zones71(p.points,faces);
 const box=make('section',undefined,out);
 box.style.cssText='display:grid;gap:8px;background:#0b1b29;color:#e2f3fa;padding:10px;border-radius:12px;margin-top:12px';
 make('strong','Zemin basıncı · kPa',box);
 make('div','En düşük '+fmt(p.min.q)+' · En yüksek '+fmt(p.max.q)+' · Tüm alan ortalaması '+fmt(p.mean),box);
 const svg=(tag,attrs,parent)=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  parent.append(el);return el;
 };
 const canvas=svg('svg',{viewBox:'0 0 320 238',width:'100%',role:'img','aria-label':'Temel basınç haritası'},box);
 const range=k=>p.points.reduce(([lo,hi],n)=>[Math.min(lo,n[k]),Math.max(hi,n[k])],[Infinity,-Infinity]);
 const [x0,x1]=range('x'),[y0,y1]=range('y'),scale=Math.min(292/(x1-x0),208/(y1-y0));
 const xy=n=>[160+(n.x-(x0+x1)/2)*scale,119-(n.y-(y0+y1)/2)*scale];
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const palette=['#244f91','#087eb1','#19b8b1','#c2d869','#ffc14d','#f27d37'];
 const color=n=>n.gap?'#526171':n.q< -1e-8?'#de71c4':palette[Math.min(5,Math.floor(Math.max(0,n.q)*6/(p.max.q>0?p.max.q:1)))];
 const paths=new Map();
 for(const t of faces){
  const v=t.map(xy),c=[0,1].map(j=>(v[0][j]+v[1][j]+v[2][j])/3);
  t.forEach((n,i)=>{
   const fill=color(n),a=v[i];
   paths.set(fill,(paths.get(fill)||'')+'M'+[a,mid(a,v[(i+1)%3]),c,mid(a,v[(i+2)%3])].join('L')+'Z');
  });
 }
 for(const [fill,d] of paths)svg('path',{d,fill,stroke:fill,'stroke-width':.35},canvas);
 const marker=svg('circle',{r:5,stroke:'white','stroke-width':2,fill:'#102333'},canvas);
 const legend=make('div',undefined,box);
 legend.style.cssText='display:flex;height:10px';
 for(const col of palette)make('span',undefined,legend).style.cssText='flex:1;background:'+col;
 make('small','0 → '+fmt(Math.max(0,p.max.q))+' kPa · Gri ayrılma · Pembe çekme · +Y yukarı',box);
 make('small','Alan payı için düğüm tepkisi gösterilir. Kesin temas sınırı değildir. Haritaya dokunarak en yakın düğümü seçin.',box);
 const info=make('div',undefined,box);
 const peer=make('small',undefined,box);
 let listener=null,clearZone=()=>{};
 function show(n,notify=true){
  if(notify&&listener)listener(n.id);
  const [x,y]=xy(n);marker.setAttribute('cx',x);marker.setAttribute('cy',y);
  info.textContent='M'+n.id+' · '+fmt(n.q)+' kPa'+(n.gap?' · Ayrıldı':'')+' · '+fmt(n.force)+' kN / '+fmt(n.area)+' m² · X '+fmt(n.x)+' m · Y '+fmt(n.y)+' m';
 }
 show(p.max);
 const {zones,open,total}=contact;
 if(zones.length){
  make('strong','Ayrılan düğümlerin alan payı '+fmt(open)+' m² / '+fmt(total)+' m² · %'+fmt(100*open/total),box);
  const select=make('select',undefined,box);
  select.setAttribute('aria-label','Ayrılma bölgesi');
  select.style.cssText='max-width:100%;min-width:0;font-size:16px';
  make('option','Tepe basıncı göster',select);
  zones.forEach(({nodes,area},i)=>make('option','Bölge '+(i+1)+' · '+fmt(area)+' m² · '+nodes.length+' düğüm',select));
  const highlight=svg('g',{'pointer-events':'none'},canvas);
  clearZone=()=>{select.selectedIndex=-1;highlight.replaceChildren()};
  select.onchange=()=>{
   if(!current())return;
   highlight.replaceChildren();
   const zone=zones[select.selectedIndex-1];
   if(!zone){show(p.max);return}
   for(const n of zone.nodes){
    const [cx,cy]=xy(n);
    svg('circle',{cx,cy,r:3,fill:'none',stroke:'#fff','stroke-width':1.5},highlight);
   }
   show(zone.nodes[0]);
  };
 }else make('small','Ayrılmış düğüm kaydı yok.',box);
 limit63(box,p,fmt,current);
 canvas.onclick=e=>{
  if(!current())return;
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(canvas.getScreenCTM().inverse());
  const dist=n=>{const [x,y]=xy(n);return Math.hypot(pt.x-x,pt.y-y)};
  clearZone();
  show(p.points.reduce((a,b)=>dist(a)<dist(b)?a:b));
 };
 return {
  listen(fn){listener=fn},
  mark(id,other,reset){
   if(reset)clearZone();
   show(byId.get(id),false);
   peer.textContent=other;
  }
 };
}

function limit63(box,p,fmt,current){
 make('small','Aynı yük durumu ve basınç tanımı için zemin raporundaki sınırı girin. Sadece tepe düğüm basıncı karşılaştırılır. Yönetmelik veya taşıma gücü onayı vermez.',box);
 const field=make('input',undefined,make('label','Karşılaştırma sınırı (kPa)',box));
 field.inputMode='decimal';field.style.cssText='width:100%;min-width:0;font-size:16px';
 const result=make('div',undefined,box);
 function update(){
  if(!current())return;
  result.style.color='#ffc186';
  const raw=field.value.trim(),limit=Number(raw.replace(',','.'));
  if(!raw){result.textContent='Sınır girilmedi.';return}
  if(!(limit>0&&Number.isFinite(limit))){result.textContent='Pozitif bir sınır girin.';return}
  if(p.min.q< -1e-8){result.textContent='Çekme var. Düşeyde yalnız basınç seçeneğiyle tekrar çözün.';return}
  if(!(p.max.q>0)){result.textContent='Basınç yok.';return}
  const ratio=p.max.q/limit;
  if(!Number.isFinite(ratio)){result.textContent='Sınır değerini kontrol edin.';return}
  const exceeded=ratio>1+1e-10;
  const count=p.points.filter(n=>n.q/limit>1+1e-10).length;
  result.style.color=exceeded?'#ffb28c':'#deedf5';
  result.textContent='M'+p.max.id+' · Tepe / sınır '+fmt(ratio)+' · '+(exceeded?'Sınırı aşan düğüm '+count+' / '+p.points.length:Math.abs(ratio-1)<=1e-10?'Sınırda':'Sınırın altında');
 }
 field.oninput=update;update();
}

function tributary71(points,faces){
 const shares=new Map(points.map(n=>[n,0]));
 for(const [a,b,c] of faces){
  const third=Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x))/6;
  if(!(third>0))throw Error('Geçersiz temel üçgeni.');
  for(const n of [a,b,c])shares.set(n,shares.get(n)+third);
 }
 let total=0,open=0;
 for(const n of points){
  const area=shares.get(n);
  if(!(area>0&&Math.abs(area-n.area)<=1e-6*area))throw Error('Harita ile düğüm alanları uyuşmuyor.');
  total+=area;
  if(n.gap)open+=area;
 }
 return {open,total};
}

function zones71(points,faces){
 const {open,total}=tributary71(points,faces);
 const links=new Map(points.filter(n=>n.gap).map(n=>[n,[]]));
 for(const face of faces){
  const group=face.filter(n=>n.gap);
  for(const n of group)links.get(n).push(...group);
 }
 const seen=new Set(),zones=[];
 for(const start of links.keys()){
  if(seen.has(start))continue;
  const stack=[start],nodes=[];
  let area=0;
  while(stack.length){
   const n=stack.pop();
   if(seen.has(n))continue;
   seen.add(n);nodes.push(n);area+=n.area;
   for(const m of links.get(n))if(!seen.has(m))stack.push(m);
  }
  zones.push({nodes,area});
 }
 return {open,total,zones:zones.sort((a,b)=>b.area-a.area)};
}
