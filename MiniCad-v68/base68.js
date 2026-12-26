
function actions68(a,c,raw){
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
 for(const row of audit.constraints){
  const terms=row.terms.filter(t=>t.coef!==0);
  const ids=terms.filter(t=>index.get(t.dof).station.element===raft.element);
  if(!ids.length)continue;
  const keys=new Set(terms.map(t=>index.get(t.dof).station.element).filter(k=>k!==raft.element));
  if(!keys.size&&row.kind==='diagnostic-shell-normal-gauge')continue;
  if(keys.size!==1||!bottom.some(e=>keys.has(e.key)))throw Error('Radye bağı tek mesnete atanamadı.');
  const key=[...keys][0];
  for(const {dof} of ids){
   if(owners.has(dof)&&owners.get(dof)!==key)throw Error('Ortak temel serbestliği ayrıştırılamadı.');
   owners.set(dof,key);
  }
 }
 for(const n of nodes)if(n.element===raft.element)for(const id of n.dofs)
  if(!owners.has(id)&&Math.abs(react[id-1])>1e-6)throw Error('Atanmamış radye tepkisi.');
 const points=bottom.map((e,i)=>{
  const {pieces,name}=sections[i],{A,x,y}=section18(pieces);
  if(e.name!==name||!data.contacts.some(o=>o.a===e.key&&o.b===raft.element&&o.kind==='foundation-contact')||
    window.polygonClipping.difference(pieces,[raft.ring.map(p=>p.slice(0,2))]).length)throw Error(name+' · Radye teması eksik.');
  const ends=nodes.filter(n=>n.element===raft.element&&n.dofs.some(id=>owners.get(id)===e.key));
  if(!ends.length)throw Error(name+' · Radye bağlantısı yok.');
  const action=Array(6).fill(0);
  for(const n of ends){
   const v=n.dofs.map(id=>owners.get(id)===e.key?react[id-1]:0);
   const arm=[n.xyzM[0],n.xyzM[1],n.xyzM[2]-mid];
   accumulate(sum,v.map(t=>-t),arm);
   accumulate(action,v,[arm[0]-x/100,arm[1]-y/100,arm[2]]);
  }
  return {name,pieces,A,x:x/100,y:y/100,P:-action[2],Mx:action[3],My:action[4],action};
 });
 if(sum.some((v,i)=>!Number.isFinite(v)||Math.abs(v)>1e-6*Math.max(1,scale[i])))throw Error('Taban etkileri dış yüklerle dengede değil. '+sum.map(v=>v.toExponential(2)).join(' '));
 return {points,sum,raft,h};
}

function replay68(a,c,raw){
 const {points,raft,h,sum}=actions68(a,c,raw);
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
 make('small','Deneysel tek radye çözümü. Yalnız bu formdaki yükler ve brüt öz ağırlık kullanılır. Kayıtlı nokta, döşeme ve kiriş ek yükleri aktarılmaz. Geçici girdiler projeye kaydedilmez. Perde aktarımı doğrulanmadı. Tasarım kilitli.',root);
 const t=live65d.template();
 if(t.foundations.length!==1){make('p','Tek radye gerekli.',root);return}
 function input(label,parent=root,value=''){
  const v=make('input',undefined,make('label',label,parent));
  v.style.cssText='width:100%;min-width:0;font-size:16px';v.value=value;return v;
 }
 const source=input('Malzeme, yük ve zemin verilerinin kaynağı');
 const fields=['Ortak E (MPa)','Poisson oranı','Birim ağırlık (kN/m³)','Yatak katsayısı (kN/m³)','Toplam Kx (kN/m)','Toplam Ky (kN/m)','Kütle Q katsayısı','Ağ aralığı (cm)'].map((s,i)=>input(s,root,i===7?'100':''));
 make('small','Her eleman için öz ağırlık hariç düzgün düşey ek yükleri girin. Boş değer kabul edilmez. G ve Q kütleye katılır.',root);
 const grid=make('div',undefined,root);grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px';
 const loads=t.elements.map(e=>['G','Q'].map(k=>input(e.label+' '+k+' (kN/'+(e.kind==='line'?'m':'m²')+')',grid)));
 const confirm=input('Girdileri ve deney kapsamını kontrol ettim');confirm.type='checkbox';confirm.style.width='24px';
 const go=make('button','3B çöz ve radyeye aktar',root),out=make('div',undefined,root);
 const read=v=>v.value.trim()?Number(v.value.replace(',','.')):NaN;
 const fmt=v=>v.toLocaleString('tr-TR',{maximumFractionDigits:5});
 let rev=0;
 root.oninput=e=>{if(!out.contains(e.target)){rev++;out.replaceChildren()}};
 go.onclick=async()=>{
  const token=++rev;
  go.disabled=true;out.textContent='Aktif proje çözülüyor…';
  try{
   await new Promise(done=>setTimeout(done,40));
   if(token!==rev||!root.isConnected||mgr.hidden)return;
   const [E,nu,gamma,ks,kx,ky,psi,h]=fields.map(read),src=source.value.trim();
   const raw={...t,source:src,confirm:confirm.checked,h,psi,
    elements:t.elements.map((e,i)=>({...e,E,nu,gamma,g:read(loads[i][0]),q:read(loads[i][1]),massG:true,massQ:true,source:src})),
    foundations:[{...t.foundations[0],ks,kx,ky,source:src}]};
   const a=live65d.run(raw,()=>{},true);
   const current=()=>{if(token===rev&&live65d.current(a,raw))return true;out.textContent='Girdiler değişti. Yeniden çözün.';return false};
   if(!current())return;
   out.replaceChildren();
   make('p','Tek yönlü yeniden çözüm · Net kesite N, Mx ve My aktarılır. Fx, Fy ve Mz yalnız dengede izlenir. Radye öz ağırlığı ve ek yükleri bir kez eklenir. Üstyapıya geri besleme yoktur.',out);
   for(const c of a.solutions){
    const d=make('details',undefined,out);d.open=c===a.solutions[0];
    make('summary',c.name,d);
    try{
     const {points,result,uniform}=replay68(a,c,raw);
     make('strong','Radye tepkisi '+fmt(result.reaction)+' kN',d);
     make('p','Radye yayılı yükü '+fmt(uniform)+' kPa · En büyük oturma '+fmt(result.peak)+' mm',d);
     for(const p of points)make('p',p.name+' · N '+fmt(p.P)+' kN · Mx '+fmt(p.Mx)+' · My '+fmt(p.My)+' kN·m',d);
     if(result.transfers.some(x=>x.bounds[0]< -1e-7))make('strong','Kesitte çekme var. Ankrajı inceleyin.',d);
     map63(d,result.foundation,result.pressure,fmt,current);
    }catch(err){make('p','Aktarım durdu. '+err.message,d)}
   }
  }catch(err){out.textContent=err.message}
  finally{go.disabled=false}
 };
};
