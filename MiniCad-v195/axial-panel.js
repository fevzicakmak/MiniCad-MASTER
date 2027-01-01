function floor18(m,f){
 const net=wallSolids(m,f,true),supports=[],short=[];
 const pc=window.polygonClipping;
 for(const e of f.e){
  if(!['Kolon','Perde'].includes(e.type))continue;
  if(e.type==='Perde'&&wallHeight(e,f)<f.h-1e-6){short.push(e.name);continue}
  const pieces=e.type==='Kolon'?[[rect(e,m)]]:net.get(e);
  if(!pieces?.length||pieces.length!==1)throw Error(e.name+' kesiti boş veya ayrık. Birleşimi inceleyin.');
  for(const q of supports)if(pc.intersection(pieces,q.pieces).length)throw Error(q.name+' ve '+e.name+' kesitleri çakışıyor.');
  supports.push({name:e.name,type:e.type,pieces});
 }
 return {supports,short,H:f.h};
}
function run18(input){
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(verticalWorkerSource69j);
  let worker,timer;
  function finish(err,data){
   clearTimeout(timer);worker?.terminate();URL.revokeObjectURL(url);
   if(err)reject(Error(err));else resolve(data);
  }
  try{
   worker=new Worker(url);timer=setTimeout(()=>finish('Hesap zaman aşımı.'),15000);
   worker.onmessage=({data})=>finish(data.error,data.result);
   worker.onerror=e=>finish(e.message||'Hesap başlatılamadı.');
   worker.postMessage({kind:'axial18',input});
  }catch(err){finish(err.message)}
 });
}
$('axial18').onclick=()=>{
 const floor=fi,model=JSON.stringify(M),f=F();
 mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;managerMode='axisTrim';
 const root=make('section',undefined,mgr);root.style.cssText='display:grid;gap:10px;min-width:0';
 const head=make('div',undefined,root);head.className='floorHead';
 make('h2','Düşey yük ön hesabı',head);make('button','Kapat',head).onclick=()=>mgr.hidden=true;
 make('strong',f.name+' · '+f.h+' cm',root);
 make('small','Tek kat, düşeyde rijit plaka, alt uçlarda sıfır düşey hareket. Yalnız kesit merkezlerindeki eksenel yaylar. Tüm mesnetlerde aynı E. Öz ağırlık otomatik eklenmez.',root);
 make('small','Döşeme ve kiriş eğilmesi, zemin, deprem ve üst kat yükleri modellenmez. Tam bina çözümü veya tasarım onayı değildir.',root);
 let input;
 try{input=floor18(M,f)}catch(err){make('p',err.message,root);return}
 make('p',input.supports.length+' mesnet'+(input.short.length?' · Kat üstüne ulaşmadığı için dışarıda kalan perdeler ('+input.short.length+') '+input.short.join(', '):''),root);
 const form=make('div',undefined,root);form.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:9px';
 const fields={};let generation=0;
 for(const [k,title] of Object.entries({E:'Elastisite E (MPa)',P:'Toplam yük (kN)',x:'Planda X (cm)',y:'Planda Y (cm)'})){
  const l=make('label',title,form),v=fields[k]=make('input',undefined,l);
  v.type='number';v.step='any';v.style.cssText='width:100%;min-width:0;font-size:16px';
 }
 const example=make('button','Örnek değerleri doldur',root);
 const solve=make('button','Yükü dağıt',root);solve.style.background='#08796e';
 const note=make('strong','Projenizin yükünü ve bileşke konumunu girin.',root),out=make('div',undefined,root);
 out.style.cssText='overflow:auto;min-width:0';
 let demo=false;
 form.oninput=()=>{generation++;out.replaceChildren();note.textContent=demo?'Örnekten düzenlendi. Tüm girdileri kontrol edin.':'Girdiler değişti.'};
 example.onclick=()=>{
  generation++;out.replaceChildren();demo=true;
  if(!input.supports.length){note.textContent='Mesnet bulunamadı.';return}
  const centers=input.supports.map(q=>section18(q.pieces));
  fields.E.value=30000;fields.P.value=1000;
  for(const k of ['x','y'])fields[k].value=(centers.reduce((a,r)=>a+r[k],0)/centers.length).toFixed(3);
  note.textContent='Örnek senaryo · Proje malzemesi ve gerçek yükler doğrulanmadı.';
 };
 solve.onclick=async()=>{
  const id=++generation;out.replaceChildren();
  note.textContent='Hesaplanıyor…';
  try{
   if(model!==JSON.stringify(M)||fi!==floor)throw Error('Model değişti. Paneli yeniden açın.');
   const data=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.valueAsNumber]));
   const result=await run18({...input,...data});
   if(id!==generation||!root.isConnected)return;
   if(model!==JSON.stringify(M)||fi!==floor)throw Error('Model değişti. Paneli yeniden açın.');
   const tension=result.rows.some(r=>r.N < -1e-7*data.P);
   note.textContent=(demo?'Örnek girdiler · ':'Ön hesap · ')+(tension?'Çekme var. Bağlantı ve kalkma kontrolü gerekli.':'Basınç pozitif.');
   note.style.color=tension?'#ffba77':'#72efcf';
   make('p','Toplam tepki '+result.sum.toFixed(3)+' kN · Moment denge farkları '+[result.mx,result.my].map(v=>v.toExponential(1)).join(' / ')+' kNm',out);
   const table=make('table',undefined,out);table.style.cssText='width:100%;white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums';
   function row(values,tag){const tr=make('tr',undefined,table);for(const v of values)make(tag,String(v),tr).style.padding='5px'}
   row(['Eleman','N (kN)','Δ (mm)','A (cm²)','X (cm)','Y (cm)','Ix (cm⁴)','Iy (cm⁴)','Ixy (cm⁴)'],'th');
   for(const r of result.rows)row([r.name,r.N.toFixed(2),r.mm.toFixed(4),...[r.A,r.x,r.y,r.Ix,r.Iy,r.Ixy].map(n=>n.toFixed(2))],'td');
   make('small','Sağa kaydırarak kesit özelliklerini görün. Ataletler merkezden geçen plan eksenlerine göredir. Bu hesap yalnız EA/L kullanır.',out);
  }catch(err){if(id===generation)note.textContent=err.message}
 };
};

// Compare physical contact areas, including holes and split lower supports.
function contact20(stories,plans=[],complete=[]){
 const pc=window.polygonClipping,warnings=[];
 for(let i=1;i<stories.length;i++){
  const lower=stories[i-1],upper=stories[i];
  for(const r of upper.supports){
   const area=section18(r.pieces).A;
   let covered=0;
   const names=[],hits=[],parts=[];
   // floor18 rejects overlapping lower solids, so areas are additive.
   for(const q of lower.supports){
    const hit=pc.intersection(r.pieces,q.pieces);
    if(!hit.length)continue;
    const size=section18(hit).A;
    parts.push({name:q.name,size,hit});
    covered+=size;
    names.push(q.name);hits.push(...hit);
   }
   const ratio=covered/area;
   if(ratio<1-1e-7){
    const pct=Math.min(99.99,100*ratio).toLocaleString('tr-TR',{maximumFractionDigits:2});
    plans.push({upperIndex:i,lower,r,hits,area,covered,parts});
    warnings.push(upper.name+' · '+r.name+' → '+lower.name+' · '+(covered?'Kısmi örtüşme %'+pct+' ('+names.join(', ')+')':'Doğrudan örtüşme yok'));
   }else complete.push({lower,r,hits,area,covered:area,parts,
    title:upper.name+' · '+r.name+' → '+lower.name+' · '+parts.length+' mesnet'});
  }
 }
 return warnings;
}
function examples19(){
 return [
  ['Simetrik · 2 kat',[[800,300,200],[400,300,200]]],
  ['Üç kolon · 3 kat',[[600,200,120],[500,150,160],[350,240,100]]],
  ['L kesit · 4 kat',[[750,310,190],[600,340,180],[500,270,230],[300,320,160]]],
  ['Kolon ve perde · 2 kat',[[900,300,180],[650,280,160]]],
  ['Yer değiştiren perde · 2 kat',[[900,300,180],[650,280,240]]]
 ].map(([title,loads],j)=>{
  const m={x:[0,600],y:[0,400],floors:loads.map(([P,x,y],i)=>({
   name:(i+1)+'. kat',h:j?340-i*10:300,load:{P,x,y,E:30000+i*j*500},
   e:[[0,0],[1,0],[0,1],[1,1]].slice(0,j===1?3:4).map((a,k)=>({
    a,id:i+'s'+k,type:'Kolon',name:'S'+(k+1),w:40,h:j===2?60:40,
    cutProfile:j===2&&!k?[[0,0],[1,0],[1,.5],[.5,.5],[.5,1],[0,1]]:undefined
   }))
  }))};
  if(j>=3)m.floors.forEach((f,i)=>{
   const y=j===4?i:0,w=j===3&&i?30:25;
   f.e.push({id:i+'p1',name:'P1',type:'Perde',a:[0,y],b:[1,y],w,beamGrip:w/2,wallHeight:f.h,grid:5});
  });
  return {title,m};
 });
}
$('axial19').onclick=()=>{
 mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;managerMode='axisTrim';
 const root=make('section',undefined,mgr);root.style.cssText='display:grid;gap:10px;min-width:0';
 const head=make('div',undefined,root);head.className='floorHead';
 make('h2','Kat kat yük aktarımı',head);make('button','Kapat',head).onclick=()=>mgr.hidden=true;
 const demos=examples19(),sel=make('select',undefined,root);
 const slabDemo=structuredClone(demos[0].m);
 slabDemo.floors.length=1;
 slabDemo.floors[0].load={E:30000,q:5};
 slabDemo.floors[0].e.push({type:'Döşeme',name:'D1',id:'d1',a:[0,0],b:[1,1],openings:[{p:[[50,50],[150,50],[150,150],[50,150]]}]});
 demos.push({title:'Boşluklu döşeme · 1 kat',m:slabDemo});
 sel.setAttribute('aria-label','Ön hesap modeli');
 for(const d of demos)make('option','Örnek · '+d.title,sel);
 make('option','Açık proje',sel);
 if(M.floors.some(f=>f.vertical30||f.e.some(e=>e.beam54||e.type==='Döşeme'&&e.gravity29)))sel.selectedIndex=demos.length;
 make('small','Ön hesap · Rijit kat plakaları, sabit taban ve eksenel yaylar. Her kata yalnız o kata eklenen yükü girin. Yalnız döşemede etkinleştirilen öz ağırlık eklenir. Kiriş ve döşeme eğilmesi, zemin ve deprem hesaplanmaz. Katlar arası örtüşme yalnız geometrik bir kontroldür.',root);
 const form=make('div',undefined,root);
 let generation=0;
 sel.onchange=()=>{
  generation++;form.replaceChildren();
  const demo=demos[sel.selectedIndex],m=demo?.m??M;let snapshot=JSON.stringify(m);
  make('strong',demo?'Bağımsız örnek · Açık proje değişmez.':'Açık proje · Noktaları ve kat E değerlerini aşağıdan kaydedin. Yayılı yük değişiklikleri geçicidir.',form);
  const fields=[];
  for(const f of m.floors){
   make('p',f.name+' · '+f.h+' cm',form);
   fields.push(pointFields25(form,f,demo,m));
  }
  if(!demo){
   const save=make('button','Noktaları ve kat E değerlerini kaydet',form);
   save.style.cssText='display:block;background:#08796e;margin:12px 0';
   save.onclick=()=>{
    generation++;out.replaceChildren();
    try{
     check();
     const data=fields.map(field=>field.persist());
     if(!change(()=>M.floors.forEach((f,i)=>{
      const item=data[i];
      if(item.points.length||item.E!=null)f.vertical30=item;
      else delete f.vertical30;
     })))throw Error($('status').textContent);
     snapshot=JSON.stringify(M);
     out.textContent=data.reduce((n,d)=>n+d.points.length,0)+' noktasal yük kaydedildi. Yayılı yükleri döşeme özelliklerinden kaydedin.';
    }catch(err){out.textContent=err.message}
   };
  }
  const inspect=make('button','Yük girmeden örtüşmeyi incele',form);inspect.style.marginTop='12px';
  const start=make('button','Katları hesapla',form);start.style.cssText='margin:12px 0;background:#08796e';
  const out=make('div',undefined,form);out.style.overflow='auto';
  form.oninput=()=>{generation++;out.replaceChildren()};
  function check(){if(!demo&&(m!==M||snapshot!==JSON.stringify(M)))throw Error('Model değişti. Paneli yeniden açın.')}
  inspect.onclick=()=>run(true);
  start.onclick=()=>run(false);
  async function run(geometryOnly){
   const id=++generation;out.textContent='Hesaplanıyor…';
   try{
    check();
    const stories=m.floors.map((f,i)=>({name:f.name,...floor18(m,f),
     ...(geometryOnly?{}:fields[i]())}));
    const plans=[],complete=[],warnings=contact20(stories,plans,complete);
    out.replaceChildren();
    if(warnings.length){
     const box=make('div',undefined,out);box.style.cssText='border:1px solid #ffba77;padding:10px;border-radius:8px;color:#ffca91';
     make('strong','Düşey aktarımı inceleyin',box);
     warnings.forEach((text,i)=>plan21(box,text,plans[i],i===0));
     make('small','Oran üst kesitin örtüşen alanını gösterir. Rijit plaka varsayımıyla hesaplanan yük aktarımını ayrıca doğrulayın.',box);
    }else if(stories.length<2||!stories.slice(1).some(s=>s.supports.length)){
     make('p','Karşılaştırılacak üst kat mesnedi yok.',out);
    }else make('p','Üst kesitler alt kat mesnetleriyle tamamen örtüşüyor. Taşıma kapasitesi kontrol edilmedi.',out);
    if(complete.length){
     const show=make('button','Tam örtüşen kesitler ('+complete.length+')',out);
     const list=make('div',undefined,out);list.hidden=true;
     show.onclick=()=>{
      list.hidden=!list.hidden;
      show.setAttribute('aria-expanded',String(!list.hidden));
      if(list.childElementCount)return;
      for(const item of complete){
       const row=make('button',item.title,list);
       row.style.cssText='display:block;width:100%;margin-top:6px';
       row.onclick=()=>{
        const holder=make('div',undefined,list);row.replaceWith(holder);
        plan21(holder,item.title,item,true);
       };
      }
     };
    }
    for(const s of stories)if(s.short.length)make('p',s.name+' · Kat yüksekliğine ulaşmayan perdeler kapsam dışında — '+s.short.join(', '),out);
    if(geometryOnly)return;
    for(const el of form.querySelectorAll('[role="status"]')){
     if(el.textContent){
      const msg=make('div',el.dataset.floor+' · '+el.innerText,out);
      msg.style.color='#ffbd85';
     }
    }
    const pending=make('p','Hesaplanıyor…',out);
    const levels=await run18({stories});
    if(id!==generation||!out.isConnected)return;
    check();pending.remove();
    if(levels.some(q=>q.rows.some(r=>r.N < -1e-7*q.sum)))make('strong','Çekme oluştu. Kalkma ve bağlantıları kontrol edin.',out).style.color='#ffba77';
    make('p','Basınç pozitif. Δ kat kısalması, u tabana göre düşey hareket. İkisi de mm.',out);
    if(stories.length>1)loadPanel24(out,stories,levels);
    levels.forEach((q,i)=>{
     const s=stories[i];
     make('strong',s.name+' · Toplam '+q.sum.toFixed(2)+' kN',out);
     const t=make('table',undefined,out);t.style.cssText='width:100%;text-align:right;margin:8px 0 16px;font-variant-numeric:tabular-nums';
     for(const values of [['Eleman','N (kN)','Δ','u'],...q.rows.map(r=>[r.name,r.N.toFixed(2),r.mm.toFixed(4),r.totalMM.toFixed(4)])]){
      const tr=make('tr',undefined,t);for(const value of values)make('td',value,tr);
     }
     if(levels[i+1])transfer23(out,s,q,stories[i+1],levels[i+1]);
    });
   }catch(err){if(id===generation)out.textContent=err.message}
  };
 };
 sel.onchange();
};

function plan21(box,title,{lower,r,hits,area,covered,parts},open){
 const card=make('details',undefined,box);
 card.open=open;
 const heading=make('summary',title,card);
 heading.style.cssText='padding:12px 0;cursor:pointer';
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.style.cssText='display:block;width:100%;height:178px;background:#0c1926;border-radius:8px';
 svg.setAttribute('role','img');svg.setAttribute('aria-label',title);
 card.append(svg);
 function layer(pieces,color){
  if(!pieces.length)return;
  const path=document.createElementNS(ns,'path');
  path.setAttribute('d',pieces.flatMap(poly=>poly.map(ring=>'M'+ring.map(p=>p.join(',')).join('L')+'Z')).join(' '));
  path.setAttribute('fill-rule','evenodd');path.setAttribute('fill',color);
  svg.append(path);return path;
 }
 const below=lower.supports.flatMap(q=>q.pieces);
 layer(below,'#647f97');layer(r.pieces,'#ff786e');layer(hits,'#40dcb3');
 const toggle=make('button',undefined,card);
 toggle.style.margin='8px 0';
 let full=false;
 function zoom(){
  let l=Infinity,t=Infinity,b=-Infinity,h=-Infinity;
  for(const [x,y] of (full?[...below,...r.pieces]:r.pieces).flat(2)){
   l=Math.min(l,x);t=Math.min(t,y);b=Math.max(b,x);h=Math.max(h,y);
  }
  const pad=Math.max(b-l,h-t)*.05;
  svg.setAttribute('viewBox',[l-pad,t-pad,b-l+2*pad,h-t+2*pad].join(' '));
  toggle.textContent=full?'Kesite yaklaş':'Alt katı göster';
 }
 toggle.onclick=()=>{full=!full;zoom()};zoom();
 const fmt=v=>v.toLocaleString('tr-TR',{maximumFractionDigits:2});
 for(const [color,text] of [['#40dcb3','Örtüşen alan '+fmt(covered)+' cm²'],['#ff786e','Örtüşmeyen alan '+fmt(area-covered)+' cm²'],['#94b6d2','Mavi gri alanlar alt kat mesnetleri']]){
  make('div',text,card).style.color=color;
 }
 if(parts.length){
  make('p','Alt mesnetlerin üst kesitte kapladığı alan',card);
  const buttons=[];
  let active=null;
  for(const part of parts){
   const btn=make('button',part.name+' · '+fmt(part.size)+' cm² · %'+fmt(100*part.size/area),card);
   buttons.push(btn);btn.setAttribute('aria-pressed','false');
   btn.style.cssText='width:100%;margin:3px 0;min-height:44px';
   btn.onclick=()=>{
    const selected=btn.getAttribute('aria-pressed')==='true';
    active?.remove();
    for(const other of buttons){
     other.setAttribute('aria-pressed','false');other.style.background='';
    }
    if(!selected){
     active=layer(part.hit,'#ffda70');
     btn.style.background='#765819';btn.setAttribute('aria-pressed','true');
    }
   };
  }
  make('small','Mesnede dokununca ortak alan sarı görünür. Yüzdeler yük dağılımını göstermez.',card);
 }
 card.style.paddingBottom='10px';
}

// Signed response of the lower plate to one source, by linear superposition.
function contribution23(story,source){
 const unit=solve18({...story,P:1,x:source.x,y:source.y});
 return unit.rows.map(r=>r.N*source.N);
}
function transfer23(out,s,level,upper,above){
 const panel=make('details',undefined,out);
 panel.style.cssText='border:1px solid #466478;border-radius:10px;padding:10px;margin-bottom:16px';
 make('summary',upper.name+' → '+s.name+' · Kuvvet katkıları',panel);
 make('p','Rijit plaka ön hesabı. Bir kaynak seçerek alt mesnetlerdeki toplam kuvvete katkısını görün.',panel);
 const sources=[{name:'Bu katın ek yükü',N:s.P,x:s.x,y:s.y},...above.rows];
 const pick=make('select',undefined,panel);
 pick.style.cssText='width:100%;min-width:0;font-size:16px';
 pick.setAttribute('aria-label','Kuvvet kaynağı');
 sources.forEach((r,i)=>make('option',(i?upper.name+' · ':'')+r.name+' · '+r.N.toFixed(2)+' kN',pick));
 pick.selectedIndex=1;
 pick.oninput=e=>e.stopPropagation();
 const body=make('div',undefined,panel);
 const draw=()=>{
  body.replaceChildren();
  try{
   const source=sources[pick.selectedIndex],values=contribution23(s,source);
   const table=make('table',undefined,body);
   table.style.cssText='width:100%;text-align:right;font-variant-numeric:tabular-nums;margin:10px 0';
   const row=(items,tag)=>{
    const tr=make('tr',undefined,table);
    for(const v of items)make(tag,v,tr);
   };
   row(['Mesnet','Katkı (kN)','Toplam (kN)'],'th');
   level.rows.forEach((r,j)=>row([r.name,values[j].toFixed(2),r.N.toFixed(2)],'td'));
   row(['Toplam',values.reduce((a,b)=>a+b,0).toFixed(2),level.sum.toFixed(2)],'th');
   make('small','Eksi katkı basıncı azaltır. Çekme için toplam kuvvete bakın. Bu değerler birleşimdeki temas kuvvetini veya kapasiteyi göstermez.',body);
  }catch(err){body.textContent=err.message}
 };
 pick.onchange=draw;
 panel.ontoggle=()=>{if(panel.open&&!body.childElementCount)draw()};
}

// In this linear rigid-plate model the resultant and its global
// moments are conserved through every cut below the source.
function trace24(stories,index){
 const source=stories[index];
 return stories.slice(0,index+1).map(s=>contribution23(s,{N:source.P,x:source.x,y:source.y}));
}
function loadPanel24(out,stories,levels){
 const panel=make('details',undefined,out);
 panel.style.cssText='border:1px solid #398e87;border-radius:10px;padding:10px;margin:12px 0';
 make('summary','Kat yükünü tabana kadar izle',panel);
 const pick=make('select',undefined,panel);
 pick.setAttribute('aria-label','Yükün uygulandığı kat');
 pick.style.cssText='width:100%;margin:10px 0;font-size:16px';
 for(const s of stories)make('option',s.name+' · '+s.P.toFixed(2)+' kN',pick);
 pick.selectedIndex=stories.length-1;
 pick.oninput=e=>e.stopPropagation();
 make('small','Katkı yalnız seçilen katın ek yükünden gelir. Toplam tüm yükleri içerir. Her seviyede aynı yük izlendiği için kat toplamlarını birbirine eklemeyin.',panel);
 const body=make('div',undefined,panel);
 const draw=()=>{
  body.replaceChildren();
  try{
   const index=pick.selectedIndex,trace=trace24(stories,index);
   const fmt=n=>(Math.abs(n)<.005?0:n).toFixed(2);
   for(let i=index;i>=0;i--){
    const values=trace[i],q=levels[i];
    const title=make('h4',stories[i].name+(i===0?' · Sabit taban':''),body);
    title.style.cssText='color:#71e6d1;margin:14px 0 4px';
    const table=make('table',undefined,body);
    table.style.cssText='width:100%;text-align:right;font-variant-numeric:tabular-nums';
    const line=(tag,items)=>{
     const tr=make('tr',undefined,table);
     items.forEach((v,j)=>{
      const cell=make(tag,v,tr);
      if(!j)cell.style.textAlign='left';
      if(j&&Number(v)<0)cell.style.color='#ffba77';
     });
    };
    line('th',['Mesnet','Katkı (kN)','Toplam (kN)']);
    q.rows.forEach((r,j)=>line('td',[r.name,fmt(values[j]),fmt(r.N)]));
    line('th',['Toplam',fmt(values.reduce((a,b)=>a+b,0)),fmt(q.sum)]);
   }
   make('p','Negatif katkı basıncı azaltır. Çekme için toplam kuvveti inceleyin. Rijit plaka ön hesabı temel ve zemin davranışını kapsamaz.',body);
  }catch(err){body.textContent=err.message}
 };
 pick.onchange=draw;
 panel.ontoggle=()=>{if(panel.open&&!body.childElementCount)draw()};
}

function resultant25(points,name){
 let P=0,mx=0,my=0;
 for(const [i,q] of points.entries()){
  if(!(q.P>0)||![q.P,q.x,q.y].every(Number.isFinite))
   throw Error(name+' · '+(i+1)+'. nokta · Pozitif kat yükü ve X, Y koordinatlarını girin.');
  P+=q.P;mx+=q.P*q.x;my+=q.P*q.y;
 }
 const x=mx/P,y=my/P;
 if(![P,x,y].every(Number.isFinite))throw Error(name+' · Bileşke hesaplanamadı.');
 return {P,x,y};
}
function pointFields25(form,f,demo,m){
 const group=make('div',undefined,form),rows=[];
 const list=make('div',undefined,group);
 const add=make('button','+ Noktasal yük ekle',group);
 add.style.margin='8px 0';
 const note=make('div',undefined,group);
 note.style.cssText='font-size:14px;color:#80e2cd';
 const saved=demo?null:f.vertical30;
 const extra=beamLoads54(m,f);
 if(extra.length)make('small','Kayıtlı kiriş ek yükleri dahil · '+extra.reduce((v,p)=>v+p.P,0).toFixed(2)+' kN',group);
 const read=()=>{
  const distributed=[...surface(),...extra];
  const points=rows.filter((r,i)=>i||(!distributed.length&&rows.length===1)||[r.P,r.x,r.y].some(v=>v.value!==''||v.validity.badInput))
   .map(r=>({P:r.P.valueAsNumber,x:r.x.valueAsNumber,y:r.y.valueAsNumber}));
  return {...resultant25([...points,...distributed],f.name),E:rows[0].E.valueAsNumber};
 };
 const slabs=slabs27(m,f);
 const surface=surface28(group,slabs,f.name,demo?f.load.q:undefined);
 group.append(note);
 const alert=make('div',undefined,group);
 alert.style.cssText='color:#ffbd85;font-size:14px;margin:6px 0';
 alert.setAttribute('role','status');alert.dataset.floor=f.name;
 const plan=pointPlan26(m,f,rows,read,slabs,()=>{update();form.oninput()});
 function update(){
  alert.replaceChildren();
  if(slabs.note)make('div',slabs.note,alert);
  rows.forEach((r,i)=>{
   const issue=issue27(slabs,[r.x.valueAsNumber,r.y.valueAsNumber]);
   if(issue)make('div',(i+1)+'. nokta · '+issue+' Yük hesapta kalır.',alert);
  });
  rows.forEach((r,i)=>r.title.textContent=(i+1)+'. nokta');
  plan.refresh();
  try{
   const {P,x,y}=read();
   note.textContent='Bileşke '+P.toFixed(2)+' kN · X '+x.toFixed(2)+' cm · Y '+y.toFixed(2)+' cm';
  }catch(err){note.textContent='Bileşke için yük ve koordinatları tamamlayın.'}
 }
 function append(point){
  const first=!rows.length,box=make('div',undefined,list);
  box.style.cssText='border-left:2px solid #418985;padding:6px 10px;margin-top:6px';
  const row={title:make('strong',undefined,box)};
  const locate=make("button","Planda yerleştir",box);locate.style.marginLeft="10px";
  locate.onclick=()=>plan.open(row,box);
  rows.push(row);
  row.kind=loadKind34(box,point?.kind);
  const grid=make('div',undefined,box);grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px';
  for(const [key,label] of Object.entries({P:'Yük (kN)',E:'Kat E (MPa)',x:'X (cm)',y:'Y (cm)'})){
   if(!first&&key==='E')continue;
   const v=row[key]=make('input',undefined,make('label',label,grid));
   v.type='number';v.step='any';v.style.cssText='width:100%;min-width:0;font-size:16px';
   if(first&&demo)v.value=f.load[key]??'';
   else v.value=(key==='E'?saved?.E:point?.[key])??'';
  }
  if(first&&!demo){
   const clear=make('button','İlk noktayı temizle',box);
   clear.onclick=()=>{row.P.value=row.x.value=row.y.value=row.kind.value='';update();form.oninput()};
  }
  if(!first){
   const remove=make('button','Noktayı kaldır',box);
   remove.onclick=()=>{rows.splice(rows.indexOf(row),1);box.remove();update();form.oninput()};
  }
  update();
 }
 group.oninput=update;
 add.onclick=()=>{append();form.oninput();rows.at(-1).P.focus()};
 if(saved?.points.length)saved.points.forEach(p=>append(p));
 else append();
 read.persist=()=>{
  const input=rows[0].E;
  const E=input.value===''&&!input.validity.badInput?null:input.valueAsNumber;
  const points=rows.filter((r,i)=>i||[r.P,r.x,r.y].some(v=>v.value!==''||v.validity.badInput))
    .map(r=>({P:r.P.valueAsNumber,x:r.x.valueAsNumber,y:r.y.valueAsNumber,...(r.kind.value?{kind:r.kind.value}:{})}));
  const vertical30={E,points};
  validate30({name:f.name,vertical30});
  return vertical30;
 };
 return read;
}

function pointPlan26(m,f,rows,read,slabs,changed){
 const host=document.createElement('div');
 let active,svg,markers,info,unit;
 const node=(parent,tag,attrs)=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  parent.append(el);return el;
 };
 function refresh(){
  if(!active||!rows.includes(active)||!markers)return;
  markers.replaceChildren();
  const i=rows.indexOf(active);
  info.textContent=(i+1)+'. nokta · Plana dokunun. Sarı halka bileşkeyi gösterir.';
  rows.forEach((r,j)=>{
   const x=r.x.valueAsNumber,y=r.y.valueAsNumber;
   if(![x,y].every(Number.isFinite))return;
   node(markers,'circle',{cx:x,cy:y,r:unit*10,fill:issue27(slabs,[x,y])?'#ff906e':r===active?'#55f0cf':'#bfdbfc'});
   node(markers,'text',{x,y:y+unit*4,'font-size':unit*12,'text-anchor':'middle',fill:'#092031'}).textContent=j+1;
  });
  let result;
  try{result=read()}catch{return}
  node(markers,'circle',{cx:result.x,cy:result.y,r:unit*14,fill:'none',stroke:'#ffd56d','stroke-width':unit*2});
 }
 function open(row,box){
  host.replaceChildren();box.append(host);active=row;markers=null;
  const close=make('button','Planı kapat',host);
  close.onclick=()=>{active=null;host.remove()};
  try{
   const pieces=floor18(m,f).supports.flatMap(q=>q.pieces);
   if(!pieces.length&&!slabs.polys.length)throw Error('Plan için tam boy kolon veya perde gerekli.');
   let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
   function include(x,y){
    if(![x,y].every(Number.isFinite))return;
    l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
   }
   for(const [x,y] of [...pieces,...slabs.polys].flat(2))include(x,y);
   for(const p of rows)include(p.x.valueAsNumber,p.y.valueAsNumber);
   unit=Math.max((r-l)/260,(b-t)/180);
   info=make('p','',host);
   svg=node(host,'svg',{viewBox:[(l+r)/2-150*unit,(t+b)/2-110*unit,300*unit,220*unit].join(' '),'aria-label':f.name+' yük planı'});
   svg.style.cssText='display:block;width:100%;height:auto;aspect-ratio:300/220;background:#0c1926;touch-action:manipulation;cursor:crosshair';
   for(const poly of slabs.polys)node(svg,'path',{d:poly.map(ring=>'M'+ring.map(p=>p.join(',')).join('L')+'Z').join(' '),fill:'#154841','fill-rule':'evenodd',stroke:'#53cebd','stroke-width':unit});
   for(const poly of pieces)node(svg,'path',{d:poly.map(ring=>'M'+ring.map(p=>p.join(',')).join('L')+'Z').join(' '),fill:'#6689a1','fill-rule':'evenodd'});
   markers=node(svg,'g',{'pointer-events':'none'});
   svg.onclick=e=>{
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    row.x.value=p.x.toFixed(1);row.y.value=p.y.toFixed(1);changed();
   };
   make('small','Yeşil alan döşeme, mavi gri kesitler kolon ve tam boy perdelerdir. Turuncu noktaların konumunu kontrol edin.',host);
   refresh();
   host.scrollIntoView({block:'nearest'});
  }catch(err){make('p',err.message,host)}
 }
 return {open,refresh};
}

function slabs27(m,f){
 const polys=[],invalid=[],names=[],elements=[];
 for(const e of f.e.filter(q=>q.type==='Döşeme')){
  try{
   const g=slabClearGeometry(e,m,f),cuts=holes(e).map(h=>h.p);
   if(!g.ok||cuts.some(p=>!p||!polygonWorldValid(p)))throw Error();
   polys.push([g.p,...cuts]);names.push(e.name);elements.push(e);
  }catch{invalid.push(e.name||'Döşeme')}
 }
 const note=invalid.length?'Döşeme kontrolü eksik · '+invalid.join(', '):polys.length?'':'Döşeme tanımlı değil. Yük konumları doğrulanamadı.';
 return {polys,note,names,elements};
}
function issue27(slabs,p){
 if(!slabs.polys.length||!p.every(Number.isFinite))return '';
 let opening=false;
 for(const [outer,...cuts] of slabs.polys){
  if(hitDistance(p,outer)>1e-6)continue;
  if(cuts.some(c=>hitDistance(p,c)<=1e-6))opening=true;
  else return '';
 }
 if(opening)return 'Döşeme boşluğunda veya kenarında.';
 return slabs.note?'Geçerli döşemelerde konum doğrulanamadı.':'Net döşeme alanı dışında.';
}

// Uniform vertical load on each net slab. Reject invalid or duplicated areas.
function net28(poly){
 const pc=window.polygonClipping;
 let net=[[poly[0]]];
 for(const cut of poly.slice(1)){
  if(pc.difference([cut],net).length)throw Error('Boşluk sınır dışında veya başka boşlukla çakışıyor.');
  net=pc.difference(net,[cut]);
 }
 if(!net.length)throw Error('Net alan yok.');
 const {A,x,y}=section18(net);
 return {net,m2:A/10000,x,y};
}
function surface28(group,slabs,floorName,initial){
 if(!slabs.polys.length)return ()=>[];
 const block=make('div',undefined,group);
 block.style.cssText='border:1px solid #416277;border-radius:10px;padding:10px;margin:8px 0';
 make('strong','Döşeme yayılı yükleri',block);
 make('p','Yalnız yayılı yük için ilk noktanın yük, X ve Y alanlarını boş bırakın. Kat E değerini girin. Kayıtlı döşeme yükleri q alanına aktarılır. Buradaki değişiklikler geçicidir. Kat yükleri ayrıca eklenmez.',block);
 const items=[];
 slabs.polys.forEach((poly,i)=>{
  const name=slabs.names[i]||'Döşeme '+(i+1);
  try{
   const geom=net28(poly);
   const label=make('label',name+' · '+geom.m2.toFixed(3)+' m² · q (kN/m²)',block);
   const input=make('input',undefined,label);
   input.type='number';input.min='0';input.step='any';input.placeholder='0';
   const e=slabs.elements[i];
   if(e.gravity29){
    const {g,q,self,total}=gravity29(e);
    input.value=total;
    make('small','Projeden · Ek G '+g+' + öz ağırlık '+self.toFixed(3)+' + Q '+q+' kN/m²',block);
   }else if(initial)input.value=initial;
   input.style.cssText='display:block;width:100%;font-size:16px';
   const info=make('div',undefined,block);
   info.style.cssText='color:#80e2cd;margin:5px 0 12px';
   items.push({...geom,name,input,info});
  }catch(err){make('p',name+' · Yayılı yük kullanılamıyor. '+err.message,block)}
 });
 return ()=>{
  const loaded=[];
  let error='';
  for(const item of items){
   const {input,info,m2,x,y,name,net}=item;
   info.textContent='';
   if(!input.validity.valid){
    info.textContent='Geçerli, negatif olmayan bir yük girin.';
    error=floorName+' · '+name+' · '+info.textContent;continue;
   }
   if(!input.valueAsNumber)continue;
   const P=m2*input.valueAsNumber;
   info.textContent=P.toFixed(2)+' kN · X '+x.toFixed(2)+' cm · Y '+y.toFixed(2)+' cm';
   for(const other of loaded)if(window.polygonClipping.intersection(net,other.net).length){
    error=floorName+' · '+name+' ve '+other.name+' yük alanları çakışıyor.';
    info.textContent=error;
   }
   loaded.push({P,x,y,net,name});
  }
  if(error)throw Error(error);
  return loaded;
 };
}

function gravity29(e){
 const v=e.gravity29;
 if(!v||typeof v.include!=='boolean'||![v.g,v.q].every(n=>Number.isFinite(n)&&n>=0)||
    (v.include&&(!Number.isFinite(v.gamma)||v.gamma<=0||!Number.isFinite(e.h)||e.h<=0)))
  throw Error('Ek G ve Q için sıfır veya pozitif değer, öz ağırlık için pozitif birim hacim ağırlığı girin.');
 const self=v.include?v.gamma*e.h/100:0,total=v.g+v.q+self;
 if(!Number.isFinite(total))throw Error('Geçersiz yük toplamı.');
 return {g:v.g,q:v.q,self,total};
}
function slabLoads29(e){
 const saved=e.gravity29;
 managerMode='axisTrim';mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;
 const root=make('section',undefined,mgr);root.style.cssText='display:grid;gap:12px;min-width:0';
 make('h2',e.name+' · Döşeme yükleri',root);
 make('small','Kat kat yük aktarımı ön hesabı için katsayısız G + Q. Ek G değerine beton öz ağırlığını dahil ettiyseniz aşağıdaki seçeneği kapalı bırakın.',root);
 function field(title,value){
  const input=make('input',undefined,make('label',title,root));
  input.type='number';input.step='any';input.min='0';input.value=value??'';
  input.style.cssText='width:100%;font-size:16px;display:block';
  return input;
 }
 const g=field('Ek sabit yük G (kN/m²)',saved?.g),q=field('Hareketli yük Q (kN/m²)',saved?.q);
 const check=make('label','Beton öz ağırlığını ekle · '+e.h+' cm ',root);
 const include=make('input',undefined,check);include.type='checkbox';include.checked=saved?.include??false;
 include.style.cssText='width:22px;height:22px;vertical-align:middle';
 const gamma=field('Beton birim hacim ağırlığı (kN/m³)',saved?.gamma??25);
 const info=make('div',undefined,root);
 const save=make('button','Yükleri projeye kaydet',root);
 save.style.background='#08796e';
 const close=()=>{mgr.hidden=true;setup()};
 make('button','Vazgeç',root).onclick=close;
 const values=()=>({g:g.valueAsNumber,q:q.valueAsNumber,include:include.checked,gamma:include.checked?gamma.valueAsNumber:null});
 function update(){
  gamma.disabled=!include.checked;
  try{
   const {total,self}=gravity29({...e,gravity29:values()});
   info.textContent='Öz ağırlık '+self.toFixed(3)+' · Toplam '+total.toFixed(3)+' kN/m²';
   save.disabled=false;
  }catch(err){info.textContent=err.message;save.disabled=true}
 }
 root.oninput=update;update();
 save.onclick=()=>{
  if(!F().e.includes(e)){info.textContent='Model değişti. Döşemeyi yeniden seçin.';return}
  if(change(()=>{e.gravity29=values()})){
   close();msg(e.name+' yükleri kaydedildi. Analiz → Kat kat yük aktarımı → Açık proje');
  }else info.textContent=$('status').textContent;
 };
}

function validate30(f){
 const data=f.vertical30;
 if(data===undefined)return;
 if(!data||!Array.isArray(data.points)||data.points.some(p=>!p||!Number.isFinite(p.P)||p.P<=0||!Number.isFinite(p.x)||!Number.isFinite(p.y)))
  throw Error(f.name+' · Her yük için pozitif kN ve geçerli X, Y koordinatları girin.');
 if(data.points.some(p=>p.kind!==undefined&&!['G','Q'].includes(p.kind)))throw Error(f.name+' · Geçersiz noktasal yük sınıfı.');
 if(data.E!==null&&(!Number.isFinite(data.E)||data.E<=0))
  throw Error(f.name+' · Kat E değeri pozitif olmalı veya boş bırakılmalı.');
}

var loadMode31=false;
function drawLoads31(){
 if(tool!=='Seç'||!loadMode31)return;
 if(loadMode31==='slabs')return drawSlabs32();
 ctx.save();ctx.setLineDash([]);ctx.font='bold 12px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
 for(const [i,p] of (F().vertical30?.points||[]).entries()){
  const [x,y]=xy([p.x,p.y]),text=(i+1)+' · '+(p.kind||'?')+' '+p.P+' kN',w=ctx.measureText(text).width+10;
  ctx.fillStyle='#ffcd63';ctx.beginPath();ctx.arc(x,y,8,0,2*Math.PI);ctx.fill();
  ctx.strokeStyle='#122130';ctx.lineWidth=2;ctx.stroke();
  const l=x+w+12>W?x-w-12:x+12;
  ctx.fillStyle='#142635';ctx.fillRect(l,y-11,w,22);ctx.fillStyle='#ffdc86';ctx.fillText(text,l+5,y);
 }
 ctx.restore();
}
function pickLoad31(x,y){
 const f=F(),points=f.vertical30?.points||[],near=[];
 points.forEach((p,i)=>{
  const [a,b]=xy([p.x,p.y]),d=Math.hypot(a-x,b-y);
  if(d<=20)near.push({i,d});
 });
 near.sort((a,b)=>a.d-b.d);
 const world=holeWorld([x,y]);
 mgr.hidden=false;managerMode='axisTrim';mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;
 const root=make('section',undefined,mgr);root.style.cssText='display:grid;gap:12px';
 make('h2',f.name+' · Noktasal yük',root);
 const pick=make('select',undefined,root);
 pick.setAttribute('aria-label','Düzenlenecek yük');
 make('option','Yeni yük',pick);
 points.forEach((p,i)=>make('option',(i+1)+'. nokta · '+p.P+' kN',pick));
 pick.selectedIndex=near.length?near[0].i+1:0;
 const kind=loadKind34(root);
 const fields={};
 for(const [key,title] of Object.entries({P:'Yük (kN)',x:'X (cm)',y:'Y (cm)'})){
  const v=fields[key]=make('input',undefined,make('label',title,root));
  v.type='number';v.step='any';v.style.cssText='width:100%;font-size:16px';
 }
 const note=make('div',undefined,root);note.style.color='#ffd388';
 const slabs=slabs27(M,f);
 function warn(){
  note.textContent=[slabs.note,issue27(slabs,[fields.x.valueAsNumber,fields.y.valueAsNumber])].filter(Boolean).join(' · ');
 }
 for(const v of Object.values(fields))v.oninput=warn;
 const save=make('button','Yükü kaydet',root);save.style.background='#08796e';
 const remove=make('button','Yükü sil',root);
 const close=()=>{mgr.hidden=true;setup();render()};
 make('button','Vazgeç',root).onclick=close;
 pick.onchange=()=>{
  const p=points[pick.selectedIndex-1];
  kind.value=p?.kind||'';
  fields.P.value=p?.P??'';fields.x.value=p?.x??world[0].toFixed(1);fields.y.value=p?.y??world[1].toFixed(1);
  remove.hidden=!p;warn();
 };
 pick.onchange();
 function commit(deleting){
  if(f!==F()){note.textContent='Kat değişti. Paneli yeniden açın.';return}
  const next=points.slice(),i=pick.selectedIndex-1;
  if(deleting){if(i<0)return;next.splice(i,1)}
  else{
   const point=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.valueAsNumber]));
   if(kind.value)point.kind=kind.value;
   next[i<0?next.length:i]=point;
  }
  const vertical30={points:next,E:f.vertical30?.E??null};
  try{validate30({name:f.name,vertical30})}catch(err){note.textContent=err.message;return}
  if(change(()=>{
   if(next.length||vertical30.E!==null)f.vertical30=vertical30;
   else delete f.vertical30;
  })){close();msg(deleting?'Yük silindi.':'Yük kaydedildi. Kat kat yük aktarımında kullanılacak.')}
  else note.textContent=$('status').textContent;
 }
 save.onclick=()=>commit(false);remove.onclick=()=>commit(true);
}

function insideSlab32(poly,p){
 return hitDistance(p,poly[0])<=1e-6&&!poly.slice(1).some(r=>hitDistance(p,r)<=1e-6);
}
function pickSlab32(x,y){
 const slabs=slabs27(M,F()),p=holeWorld([x,y]);
 const matches=slabs.elements.filter((e,i)=>insideSlab32(slabs.polys[i],p));
 if(matches.length===1)return slabLoads29(matches[0]);
 msg(matches.length?'Ortak sınırdan uzak bir noktaya dokunun.':slabs.note||'Boşluk dışında, döşemenin içine dokunun.');
}
// Find a label position on a horizontal chord of the visible net slab.
function label32(rings){
 const outer=rings[0];
 let t=H,b=0,best=null;
 for(const [,y] of outer){t=Math.min(t,y);b=Math.max(b,y)}
 t=Math.max(0,t);b=Math.min(H,b);
 if(b<=t)return null;
 for(const f of [.5,.25,.75,.125,.875,.375,.625]){
  const y=t+(b-t)*f,xs=[];
  for(const ring of rings)ring.forEach(([x1,y1],i)=>{
   const [x2,y2]=ring[(i+1)%ring.length];
   if((y1>y)!==(y2>y))xs.push(x1+(y-y1)*(x2-x1)/(y2-y1));
  });
  xs.sort((a,b)=>a-b);
  for(let j=1;j<xs.length;j+=2){
   const l=Math.max(0,xs[j-1]),r=Math.min(W,xs[j]);
   const score=Math.min(r-l,5*Math.min(y-t,b-y));
   if(score>0&&(!best||score>best.score))best={x:(l+r)/2,y,score};
  }
 }
 return best;
}
function drawSlabs32(){
 const slabs=slabs27(M,F());
 ctx.save();ctx.setLineDash([]);ctx.lineWidth=1.5;
 ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 slabs.polys.forEach((poly,i)=>{
  const e=slabs.elements[i],v=e.gravity29?gravity29(e):null;
  const rings=poly.map(r=>r.map(p=>xy(p)));
  ctx.beginPath();
  for(const ring of rings){
   ctx.moveTo(...ring[0]);for(const p of ring.slice(1))ctx.lineTo(...p);ctx.closePath();
  }
  ctx.fillStyle=v?'#078a7866':'#cc90333d';ctx.strokeStyle=v?'#54e2c5':'#ffbc5e';
  ctx.fill('evenodd');ctx.stroke();
  const pos=label32(rings);if(!pos)return;
  const {x,y,score}=pos,fmt=n=>Number(n.toFixed(3));
  const lines=v?[e.name+' · '+fmt(v.total)+' kN/m²','Ek G '+fmt(v.g)+' · Öz '+fmt(v.self)+' · Q '+fmt(v.q)]:[e.name+' · Yük girilmedi'];
  if(score<158)lines.length=1;
  if(score<90)lines[0]=e.name+(v?' · '+fmt(v.total):' · ?');
  const w=Math.max(...lines.map(s=>ctx.measureText(s).width))+14;
  ctx.fillStyle='#0a192af2';ctx.fillRect(x-w/2,y-9*lines.length-3,w,18*lines.length+6);
  ctx.fillStyle=v?'#92ffdf':'#ffd084';
  lines.forEach((s,j)=>ctx.fillText(s,x,y+18*j-9*(lines.length-1)));
 });
 ctx.restore();
}

// Saved gravity inputs only. A missing record is distinct from an explicit zero.
function audit33(m){
 const floors=m.floors.map(f=>{
  const slabs=slabs27(m,f),warnings=[],errors=[],areas=[],entries=[];
  const extra=beamLoads54(m,f);
  const extraG=extra.reduce((v,p)=>v+(p.kind==='G'?p.P:0),0);
  const extraQ=extra.reduce((v,p)=>v+(p.kind==='Q'?p.P:0),0);
  const points=[...(f.vertical30?.points||[]),...extra];
  if(slabs.note)warnings.push(slabs.note);
  if(!f.vertical30?.E)warnings.push('Ön hesap için kat E değeri eksik.');
  let dead=0,self=0,live=0,point=0,pointG=0,pointQ=0;
  slabs.elements.forEach((e,i)=>{
   const name=e.name||'Döşeme '+(i+1);
   if(!e.gravity29)warnings.push(name+' · Yük tanımlanmamış.');
   try{
    const {net,m2,x,y}=net28(slabs.polys[i]);
    for(const a of areas)if(window.polygonClipping.intersection(a.net,net).length)
     errors.push(a.name+' ve '+name+' net alanları çakışıyor.');
    areas.push({name,net});
    if(!e.gravity29)return;
    const v=gravity29(e);
    dead+=m2*v.g;self+=m2*v.self;live+=m2*v.q;
    entries.push({name,m2,x,y,net,thickness:e.h,kot:e.kot??0,gamma:e.gravity29.include?e.gravity29.gamma:0,extra:v.g,G:m2*(v.g+v.self),Q:m2*v.q,total:m2*v.total});
   }catch(err){errors.push(name+' · '+err.message)}
  });
  points.forEach((p,i)=>{
   if(p.beam)return;
   if(p.kind==='G')pointG+=p.P;
   else if(p.kind==='Q')pointQ+=p.P;
   else point+=p.P;
   const issue=issue27(slabs,[p.x,p.y]);
   if(issue)warnings.push((i+1)+'. nokta · '+issue);
  });
  if(point>0)warnings.push('Sınıfı seçilmemiş noktalar · '+points.flatMap((p,i)=>p.kind?[]:[i+1]).join(', '));
  if(!errors.length&&!points.length&&!entries.length)warnings.push('Kayıtlı yük yok.');
  return {name:f.name,points,extraG,extraQ,missing:slabs.elements.length!==entries.length||slabs.elements.length!==f.e.filter(e=>e.type==='Döşeme').length,dead,self,live,point,pointG,pointQ,total:errors.length?null:dead+self+live+point+pointG+pointQ+extraG+extraQ,entries,warnings,errors};
 });
 const sum=k=>floors.reduce((n,f)=>n+f[k],0);
 const totals=floors.some(f=>f.errors.length)?null:{dead:sum('dead'),self:sum('self'),live:sum('live'),point:sum('point'),pointG:sum('pointG'),pointQ:sum('pointQ'),extraG:sum('extraG'),extraQ:sum('extraQ'),total:sum('total')};
 return {floors,totals};
}
$('audit33').onclick=()=>{
 managerMode='axisTrim';mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;
 const root=make('section',undefined,mgr);root.style.cssText='display:grid;gap:12px;min-width:0';
 const head=make('div',undefined,root);head.className='floorHead';
 make('h2','Kat yük özeti',head);
 make('button','Kapat',head).onclick=()=>mgr.hidden=true;
 make('small','Kayıtlı döşeme, nokta ve kiriş ek yükleri. Öz ağırlık yalnız etkinleştirilen döşemelerde eklenir. Sınıfsız noktalar yalnız genel toplama eklenir.',root);
 const fmt=n=>n.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
 const {floors,totals}=audit33(M);
 function breakdown(box,v){
  const grid=make('div',undefined,box);
  grid.style.cssText='display:grid;grid-template-columns:1fr auto;gap:5px 10px;font-variant-numeric:tabular-nums;margin:10px 0';
  for(const [label,value] of [['Ek sabit',v.dead],['Döşeme öz ağırlığı',v.self],['Noktasal G',v.pointG],['Kiriş ek G',v.extraG],['Sabit G toplamı',v.dead+v.self+v.pointG+v.extraG],['Döşeme Q',v.live],['Noktasal Q',v.pointQ],['Kiriş ek Q',v.extraQ],['Hareketli Q toplamı',v.live+v.pointQ+v.extraQ],['Sınıfsız noktalar',v.point]]){
   make('span',label,grid);make('span',fmt(value)+' kN',grid).style.textAlign='right';
  }
 }
 if(totals){
  make('strong','Kayıtlı yük toplamı · '+fmt(totals.total)+' kN',root).style.color='#74e3c6';
  breakdown(root,totals);
 }else make('strong','Alan hatası nedeniyle proje toplamı hesaplanmadı.',root).style.color='#ffa07a';
 if(floors.some(f=>f.warnings.length))make('small','Eksik kayıtlar toplama girmez. Konum uyarısı olan noktalar dahildir.',root);
 for(const f of floors){
  const box=make('details',undefined,root);
  box.style.cssText='border:1px solid #466479;border-radius:10px;padding:12px';
  const n=f.errors.length+f.warnings.length;
  const title=f.name+' · '+(f.total===null?'Alan hatası':fmt(f.total)+' kN');
  make('summary',title+(n?' · '+n+' uyarı':''),box);
  box.open=!!n;
  for(const message of [...f.errors,...f.warnings])make('p',message,box).style.color='#ffbb80';
  if(f.total!==null){
   breakdown(box,f);
   for(const e of f.entries)make('div',e.name+' · '+fmt(e.m2)+' m² · '+fmt(e.total)+' kN',box);
  }
 }
 make('small','Katsayısız yük dökümü. Taşıma kapasitesi veya tasarım yük birleşimi hesabı içermez.',root);
 factorsPanel35(root,floors);
 make('button','Açık projede yük aktarımına geç',root).onclick=()=>{
  $('axial19').click();
  const select=mgr.querySelector('select');
  select.selectedIndex=select.options.length-1;select.onchange();
 };
};

function loadKind34(parent,value){
 const label=make('label','Noktasal yük sınıfı',parent);
 label.style.cssText='display:block;margin:8px 0';
 const select=make('select',undefined,label);
 select.style.cssText='display:block;width:100%;font-size:16px';
 for(const [id,text] of [['','Sınıf seçilmedi'],['G','G · Sabit'],['Q','Q · Hareketli']])
  make('option',text,select).value=id;
 select.value=value||'';
 return select;
}

function factors35(floors,G,Q){
 if(![G,Q].every(v=>Number.isFinite(v)&&v>=0)||!(G||Q))throw Error('Katsayılar negatif olamaz. En az biri pozitif olmalı.');
 const blocked=floors.filter(f=>f.missing||f.point||f.errors.length||(!f.entries.length&&!f.points.length));
 if(blocked.length)throw Error(blocked.map(f=>f.name).join(', ')+' · Kat uyarılarındaki yük sınıfı, kayıt veya alan sorunlarını giderin.');
 let total=0;
 const rows=floors.map(f=>{
  const loads=f.entries.map(e=>({P:G*e.G+Q*e.Q,x:e.x,y:e.y}));
  for(const p of f.points)loads.push({P:p.P*(p.kind==='G'?G:Q),x:p.x,y:p.y});
  const nonzero=loads.filter(p=>p.P!==0);
  const result=nonzero.length?resultant25(nonzero,f.name):{P:0};
  total+=result.P;
  if(!Number.isFinite(total))throw Error('Yük toplamını kontrol edin.');
  return {name:f.name,base:f.total,...result};
 });
 return {rows,total};
}
function factorsPanel35(root,floors){
 const panel=make('details',undefined,root);
 panel.style.cssText='border:1px solid #419887;border-radius:10px;padding:12px';
 make('summary','G ve Q katsayılarını karşılaştır',panel);
 make('p','Başlangıç katsayıları örnektir. Mesnet ön hesabı kayıtlı yükleri kullanır. Katsayılar projeye kaydedilmez.',panel);
 const grid=make('div',undefined,panel);
 grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px';
 const inputs=[['G',1.4],['Q',1.6]].map(([key,value])=>{
  const v=make('input',undefined,make('label',key+' katsayısı',grid));
  v.type='number';v.step='any';v.min='0';v.value=value;v.style.cssText='width:100%;font-size:16px';
  return v;
 });
 const out=make('div',undefined,panel);
 const snapshot=JSON.stringify(M);
 function draw(){
  out.replaceChildren();
  const fmt=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:2,minimumFractionDigits:2});
  try{
   const factors=inputs.map(v=>v.valueAsNumber);
   const {rows,total}=factors35(floors,...factors);
   const base=rows.reduce((a,r)=>a+r.base,0);
   make('p','G + Q → Katsayılı yük (kN)',out);
   make('strong','Toplam '+fmt(base)+' → '+fmt(total),out).style.color='#83edcf';
   for(const r of rows){
    make('p',r.name+' · '+fmt(r.base)+' → '+fmt(r.P),out);
    make('small',r.P?'Katsayılı bileşke · X '+fmt(r.x)+' cm · Y '+fmt(r.y)+' cm':'Bu katta yük sıfır. Bileşke konumu yok.',out);
   }
   const button=make('button','Mesnet kuvvetlerini karşılaştır',out);
   button.style.cssText='margin:12px 0;background:#08796e';
   const result=make('div',undefined,out);
   button.onclick=async()=>{
    button.disabled=true;result.textContent='Hesaplanıyor…';
    try{
     if(snapshot!==JSON.stringify(M))throw Error('Proje değişti. Özeti yeniden açın.');
     const comparison=await compare36(M,floors,rows);
     if(!result.isConnected)return;
     if(snapshot!==JSON.stringify(M))throw Error('Proje değişti. Özeti yeniden açın.');
     const balance=balancePanel46(comparison,floors,factors,fmt);
     show36(result,comparison,fmt);
     const exportBtn=make('button','Mesnet raporunu indir (CSV)',result);
     result.prepend(exportBtn);
     const preview=make("button","Yazdır / PDF önizlemesi",result);result.prepend(preview);
     preview.onclick=()=>{
      if(snapshot!==JSON.stringify(M)){result.textContent="Model değişti. Özeti yeniden açın.";return}
      const win=window.open("","_blank");
      if(!win){preview.textContent="Açılır pencereye izin verip tekrar deneyin";return}
      print43(win,comparison,factors,floors,M.title);
     };
     exportBtn.style.cssText='display:block;margin:12px 0;background:#08796e';
     exportBtn.onclick=()=>{
      if(snapshot!==JSON.stringify(M)){result.textContent='Model değişti. Özeti yeniden açın.';return}
      const csv=report42(comparison,factors,floors);
      const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
      const link=make('a',undefined,result);
      link.href=url;link.download='MiniCad-mesnet-on-hesabi.csv';
      link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
     };
     result.prepend(weightPanel47(comparison,factors,fmt,floors,snapshot));
     result.prepend(balance);
    }catch(err){result.textContent=err.message}
    finally{button.disabled=false}
   };
  }catch(err){make('p',err.message,out).style.color='#ffc186'}
 }
 grid.oninput=draw;draw();
}

async function compare36(m,floors,weighted){
 const stories=m.floors.map(f=>{
  if(!f.vertical30?.E)throw Error(f.name+' · Kat kat yük aktarımında E değerini kaydedin.');
  return {name:f.name,E:f.vertical30.E,...floor18(m,f)};
 });
 const plans=[],warnings=contact20(stories,plans);
 const floorWarnings=stories.map(()=>[]);
 plans.forEach((p,j)=>floorWarnings[p.upperIndex].push(warnings[j]));
 stories.forEach((s,i)=>{
  if(!s.short.length)return;
  const note=s.name+' · Kısa perdeler hariç · '+s.short.join(', ');
  warnings.push(note);floorWarnings[i].push(note);
 });
 const solve=rows=>run18({allowZero:true,stories:stories.map((s,i)=>({
  ...s,P:rows[i].P,x:rows[i].x??0,y:rows[i].y??0
 }))});
 const [base,scaled]=await Promise.all([solve(factors35(floors,1,1).rows),solve(weighted)]);
 return {stories,base,scaled,warnings,floorWarnings};
}
function show36(out,{stories,base,scaled,warnings},fmt){
 out.replaceChildren();
 make('small','Eksenel kuvvetler kN. Basınç pozitif. Rijit kat plakaları ve sabit taban varsayılmıştır. Kat toplamları üst katları da içerir.',out);
 for(const w of warnings)make('p',w,out).style.color='#ffc186';
 if([...base,...scaled].some(q=>q.rows.some(r=>r.N < -1e-7*q.sum)))
  make('p','Çekme oluştu. Kalkma ve bağlantıları ayrıca inceleyin.',out).style.color='#ffc186';
 forcePlan37(out,stories,base,scaled,fmt);
 scaled.forEach((q,i)=>{
  make('h4',stories[i].name,out);
  const table=make('table',undefined,out);
  table.style.cssText='width:100%;text-align:right;font-variant-numeric:tabular-nums';
  const line=(label,a,b,tag)=>{
   const tr=make('tr',undefined,table);
   make(tag,label,tr).style.textAlign='left';
   for(const v of [a,b]){
    const cell=make(tag,typeof v==='number'?fmt(Math.abs(v)<1e-9?0:v):v,tr);
    if(v< -1e-7)cell.style.color='#ffad84';
   }
  };
  line('Mesnet','G + Q','Katsayılı','th');
  q.rows.forEach((r,j)=>line(r.name,base[i].rows[j].N,r.N,'td'));
  line('Toplam',base[i].sum,q.sum,'th');
 });
}

function forcePlan37(out,stories,base,scaled,fmt){
 const box=make('section',undefined,out);
 box.style.cssText='display:grid;gap:9px;margin:14px 0;min-width:0';
 make('strong','Mesnet sonuçları',box);
 function menu(label,options){
  const pick=make('select',undefined,box);
  pick.setAttribute('aria-label',label);
  pick.style.cssText='width:100%;min-width:0;font-size:16px';
  for(const text of options)make('option',text,pick);
  return pick;
 }
 const floor=menu('Kuvvet planı katı',stories.map(s=>s.name));
 floor.selectedIndex=Math.min(Math.max(fi,0),stories.length-1);
 const metric=menu('Plan büyüklüğü',['Eksenel kuvvet · kN','Ortalama eksenel gerilme · MPa','Kat kısalması · mm','Tabana göre düşey hareket · mm']);
 const keys=['N','stressMPa','mm','totalMM'];
 const mm=n=>(Math.abs(n)<.00005?0:n).toLocaleString('tr-TR',{minimumFractionDigits:4,maximumFractionDigits:4});
 const stress=n=>(Math.abs(n)<1e-10?0:n).toLocaleString('tr-TR',{minimumFractionDigits:3,maximumFractionDigits:3});
 const load=menu('Planda gösterilen kuvvet',['Katsayılı','G + Q']);
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.style.cssText='display:block;width:100%;aspect-ratio:4/3;background:#0b1926;border-radius:9px';
 svg.setAttribute('aria-label','Mesnet kuvvet planı');box.append(svg);
 const legend=make('small',undefined,box);
 const member=menu('Plandaki mesnet',[]);
 const peak=make('button','En büyük mutlak değeri seç',box);
 const pin=make('button','Seçili mesnedi referans al',box);
 const extreme=make('button','En büyük hareket farkını bul',box);
 const difference=make('div',undefined,box);
 difference.style.cssText='border-left:3px solid #93bcff;padding:8px;line-height:1.6';
 difference.setAttribute('role','status');
 let ref=null;
 const detail=make('div',undefined,box);
 detail.setAttribute('aria-live','polite');
 detail.style.cssText='padding:10px;border-radius:8px;background:#20384a;line-height:1.6';
 const value=n=>fmt(Math.abs(n)<1e-9?0:n);
 function node(tag,attrs){
  const el=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  svg.append(el);return el;
 }
 function draw(){
  const i=floor.selectedIndex,j=member.selectedIndex;
  const level=(load.selectedIndex?base:scaled)[i],supports=stories[i].supports;
  svg.replaceChildren();
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(const s of supports)for(const [x,y] of s.pieces.flat(2)){
   l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
  }
  const u=Math.max((r-l)/236,(b-t)/180);
  svg.setAttribute('viewBox',[(l+r)/2-160*u,(t+b)/2-120*u,320*u,240*u].join(' '));
  const choose=k=>{member.selectedIndex=k;draw()};
  const order=supports.map((_,k)=>k).filter(k=>k!==j).concat(j);
  const key=keys[metric.selectedIndex];
  const digits=[value,stress,mm,mm][metric.selectedIndex];
  const signs=['basınç · Turuncu çekme','basınç · Turuncu çekme','kısalma · Turuncu uzama','aşağı · Turuncu yukarı'];
  legend.textContent='Turkuaz '+signs[metric.selectedIndex]+' · Gri yaklaşık sıfır. Sarı çerçeve seçimi gösterir. Renkler kapasiteyi belirtmez.';
  const epsilon=[0.005,0.0005,0.00005,0.00005][metric.selectedIndex];
  for(const k of order){
   const n=level.rows[k][key],color=n<=-epsilon?'#ff9563':n>=epsilon?'#40cfbc':'#92a7b8';
   const d=supports[k].pieces.flatMap(poly=>poly.map(ring=>'M'+ring.map(p=>p.join(',')).join('L')+'Z')).join(' ');
   const path=node('path',{d,fill:color,'fill-rule':'evenodd',stroke:k===j?'#ffe07a':'#bfd6e2','stroke-width':u*(k===j?3:1),'data-member':k});
   path.onclick=()=>choose(k);
  }
  pin.textContent=ref===null?'Seçili mesnedi referans al':'Referansı kaldır';
  difference.hidden=ref===null;difference.replaceChildren();
  if(ref!==null){
   const start=level.rows[ref],end=level.rows[j];
   node('line',{x1:start.x,y1:start.y,x2:end.x,y2:end.y,stroke:'#93bcff','stroke-width':2*u,'stroke-dasharray':[5*u,3*u].join(' '),'pointer-events':'none'});
   node('circle',{cx:start.x,cy:start.y,r:7*u,fill:'#143768',stroke:'#93bcff','stroke-width':2*u,'pointer-events':'none'});
   if(j===ref)make('span',start.name+' referans alındı. İkinci mesnede dokunun.',difference);
   else{
    const d=pair40(start,end);
    make('strong',start.name+' → '+end.name+' · '+value(d.cm)+' cm',difference);
    for(const [title,q] of [['G + Q',base[i]],['Katsayılı',scaled[i]]]){
     const v=pair40(q.rows[ref],q.rows[j]);
     make('div',title+' · '+mm(v.delta)+' mm · '+(v.slope===null?'Eğim tanımsız':mm(v.slope)+' ‰'),difference);
    }
    make('small','Pozitif fark, ikinci üst ucun daha fazla aşağı hareket ettiğini gösterir. Eğim, merkezler doğrultusundaki hareket farkından hesaplanır.',difference);
   }
  }
  const used=[];
  for(const k of [...order].reverse()){
   const {x,y}=level.rows[k],text=digits(Math.abs(level.rows[k][key])<epsilon?0:level.rows[k][key]),w=(text.length*7+10)*u;
   const cy=y-19*u;
   if(k!==j&&used.some(a=>Math.abs(a.x-x)<(w+a.w)/2&&Math.abs(a.y-cy)<19*u))continue;
   used.push({x,y:cy,w});
   const rect=node('rect',{x:x-w/2,y:cy-9*u,width:w,height:18*u,rx:4*u,fill:k===j?'#ffe07a':'#30475e'});
   rect.onclick=()=>choose(k);
   node('text',{x,y:cy+4*u,'font-size':12*u,'text-anchor':'middle',fill:k===j?'#102433':'white','pointer-events':'none'}).textContent=text;
  }
  const a=base[i].rows[j],z=scaled[i].rows[j];
  detail.replaceChildren();
  make('strong',z.name+' · '+stories[i].name,detail);
  make('div','G + Q · '+value(a.N)+' kN',detail);
  make('div','Katsayılı · '+value(z.N)+' kN',detail);
  make('div','Fark · '+value(z.N-a.N)+' kN',detail);
  make('div','Net kesit · '+value(z.A)+' cm²',detail);
  make('div','G + Q · '+stress(a.stressMPa)+' MPa',detail);
  make('div','Katsayılı · '+stress(z.stressMPa)+' MPa',detail);
  const movement=make('div',undefined,detail);
  movement.style.cssText='width:100%;font-size:13px;text-align:right;margin:8px 0;font-variant-numeric:tabular-nums';
  for(const cells of [['mm','G + Q','Katsayılı'],['Kısalma',mm(a.mm),mm(z.mm)],['Tabana göre',mm(a.totalMM),mm(z.totalMM)]]){
   const tr=make('div',undefined,movement);tr.style.cssText='display:grid;grid-template-columns:1.4fr 1fr 1fr';
   cells.forEach((v,k)=>make('span',v,tr).style.textAlign=k?'right':'left');
  }
  make('small','Kısalma iki uç arasındaki bağıl harekettir. Tabana göre değer üst ucun düşey hareketidir. Aşağı yön pozitiftir. ',detail);
  make('small','Ortalama gerilme N/A. Eğilme, yerel gerilme dağılımı ve kesit kapasitesi değerlendirilmez.',detail);
 }
 floor.onchange=()=>{
  const rows=scaled[floor.selectedIndex].rows;
  ref=null;member.replaceChildren();
  for(const r of rows)make('option',r.name,member);
  peak.onclick(); 
 };
 peak.onclick=()=>{
  const rows=(load.selectedIndex?base:scaled)[floor.selectedIndex].rows;
  const key=keys[metric.selectedIndex];
  member.selectedIndex=rows.reduce((best,r,k)=>Math.abs(r[key])>Math.abs(rows[best][key])?k:best,0);
  draw();
 };
 pin.onclick=()=>{ref=ref===null?member.selectedIndex:null;metric.selectedIndex=3;draw()};
 extreme.onclick=()=>{
  const rows=(load.selectedIndex?base:scaled)[floor.selectedIndex].rows;
  const pair=range41(rows);
  ref=pair.low;member.selectedIndex=pair.high;metric.selectedIndex=3;draw();
 };
 const summary=make('details',undefined,box);
 box.insertBefore(summary,floor);
 make('summary','Katlara göre en büyük hareket farkı',summary);
 make('p','Her yük durumu için en büyük farkı veren çift ayrı bulunur. Planda görmek için değere dokunun.',summary);
 const grid=make('div',undefined,summary);
 grid.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) repeat(2,minmax(0,1.25fr));gap:5px;align-items:center;text-align:center;font-size:13px;overflow-wrap:anywhere';
 for(const title of ['Kat','G + Q (mm)','Katsayılı (mm)'])make('strong',title,grid);
 const pairs=[base,scaled].map(levels=>levels.map(q=>range41(q.rows)));
 const maxima=pairs.map(col=>col.reduce((v,p)=>Math.max(v,p.delta),0));
 stories.forEach((s,i)=>{
  make('span',s.name,grid);
  pairs.forEach((col,c)=>{
   const p=col[i],rows=(c?scaled:base)[i].rows;
   const name=rows[p.low].name+' → '+rows[p.high].name;
   const btn=make('button',undefined,grid);
   btn.style.cssText='min-width:0;padding:6px 2px;min-height:48px;font-size:13px;white-space:normal';
   btn.setAttribute('aria-label',s.name+' · '+(c?'Katsayılı':'G + Q')+' · '+name);
   make('strong',mm(p.delta),btn);
   make('div',name,btn).style.fontSize='11px';
   if(maxima[c]>=.00005&&p.delta===maxima[c])btn.style.background='#08796e';
   btn.onclick=()=>{
    floor.selectedIndex=i;load.selectedIndex=c?0:1;
    floor.onchange();extreme.onclick();
    summary.open=false;floor.scrollIntoView({block:'start'});
   };
  });
 });
 make('small','Yeşil hücre sütunun en büyük farkını gösterir. Bu değer bir sınır kontrolü değildir.',summary);
 member.onchange=load.onchange=metric.onchange=draw;
 floor.onchange();
}

function pair40(a,b){
 const cm=Math.hypot(b.x-a.x,b.y-a.y),delta=b.totalMM-a.totalMM;
 return {cm,delta,slope:cm>1e-8?100*delta/cm:null};
}

// The largest absolute difference occurs at the two extremes.
function range41(rows){
 let low=0,high=0;
 rows.forEach((r,k)=>{
  if(r.totalMM<rows[low].totalMM)low=k;
  if(r.totalMM>rows[high].totalMM)high=k;
 });
 if(low===high)high=1;
 return {low,high,delta:rows[high].totalMM-rows[low].totalMM};
}

// UTF-8 BOM and Turkish spreadsheet separators. Keep numeric signs, escape text.
function report42({stories,base,scaled,floorWarnings,gamma},factors,floors){
 function cell(v){
  if(typeof v==='number'){
   if(!Number.isFinite(v))throw Error('Geçersiz sayısal sonuç.');
   return String(v).replace('.',',');
  }
  let text=String(v??'').replace(/[\r\n\t]/g,' ');
  if(/^\s*[=+@-]/.test(text))text="'"+text;
  return '"'+text.replaceAll('"','""')+'"';
 }
 const lines=[];
 const write=values=>lines.push(values.map(cell).join(';'));
 write(['Kat','Eleman','Tür','Yük durumu','G katsayısı','Q katsayısı','X (cm)','Y (cm)','Net alan (cm²)','E (MPa)','Kat yüksekliği (cm)',...(gamma?['Kat net kiriş G (kN)','Kat döşeme düzeltmesi (kN)','Birim ağırlık (kN/m³)','Öz ağırlık G (kN)','Üst N (kN)','Alt N (kN)','Alt N/A (MPa)']:['N (kN)','Ortalama gerilme (MPa)']),'Kısalma (mm)','Üst uç hareketi (mm)','Uyarılar','Kapsam']);
 const scope='Rijit plaka ve sabit taban ön hesabı. Basınç ve aşağı hareket pozitif. Kapasite kontrolü yapılmadı.';
 stories.forEach((s,i)=>{
  const notes=[...floors[i].warnings,...floorWarnings[i]].map(t=>'Kat uyarısı · '+t);
  for(const [label,q,g,h] of [['G + Q',base[i],1,1],['Katsayılı',scaled[i],...factors]]){
   const balanced=balance45(floors[i],label==='G + Q'?base:scaled,i,[g,h]).ok;
   q.rows.forEach((r,j)=>{
    const alerts=j===0?notes.slice():[];
    if(!balanced)alerts.push('Sayısal denge sağlanamadı. Sonuçları kullanmayın.');
    if((r.top??r.N) < -1e-7*q.sum)alerts.push('Çekme oluştu. Bağlantı ve kalkmayı inceleyin.');
    write([s.name,r.name,s.supports[j].type,label,g,h,r.x,r.y,r.A,s.E,s.H,...(gamma?[j===0?floors[i].beamG:null,j===0?floors[i].deduct:null,gamma,r.W,r.top,r.N]:[r.N]),r.stressMPa,r.mm,r.totalMM,alerts.join(' | '),scope]);
   });
  }
 });
 return '\uFEFF'+lines.join('\r\n')+'\r\n';
}

function print43(win,{stories,base,scaled,floorWarnings,gamma},factors,floors,title){
 const doc=win.document;
 doc.documentElement.lang='tr';
 doc.title='MiniCad · '+(title||'İsimsiz proje')+' · Düşey ön hesap';
 const add=(tag,text,parent=doc.body)=>{
  const node=doc.createElement(tag);node.textContent=text;parent.append(node);return node;
 };
 const viewport=add('meta','',doc.head);
 viewport.name='viewport';viewport.content='width=device-width, initial-scale=1';
 add('style',`
 @page{size:A4 portrait;margin:14mm}
 body{margin:auto;max-width:840px;padding:18px;color:#173146;font:14px/1.45 Arial,sans-serif;overflow-wrap:anywhere}
 nav{position:sticky;top:0;background:white;padding:8px 0}
 button{color:white;background:#076c63;border:0;border-radius:8px;padding:14px;font-weight:bold}
 header{border-top:4px solid #08766b;padding-top:10px;display:flex;justify-content:space-between;color:#00675f;font-weight:bold}
 h1{margin:6px 0;font-size:24px}h2{font-size:18px;border-bottom:2px solid #288379;margin-bottom:4px}
 p{margin:6px 0}aside{color:#924219;border-left:3px solid #c36627;padding-left:8px;margin:6px 0}
 table{width:100%;border-collapse:collapse;text-align:right;font-variant-numeric:tabular-nums;font-size:13px}
 th,td{padding:6px;border-bottom:1px solid #cddde2}th:first-child,td:first-child{text-align:left}
 th{color:#00675f}tbody:nth-child(even){background:#f1f7f8}
 section{overflow:auto}footer{margin-top:20px;border-top:1px solid #91abb5;padding-top:8px}
 @media print{body{padding:0;font-size:10pt}nav{display:none}section{overflow:visible}
 thead{display:table-header-group}tbody,tr,footer{break-inside:avoid}h2,p,aside{break-after:avoid}
 table{font-size:9pt}th,td{padding:4px}h1{font-size:17pt}}
 `,doc.head);
 const nav=add('nav','');
 add('button','Yazdır / PDF olarak kaydet',nav).onclick=()=>win.print();
 const head=add('header','MiniCad · Düşey yük ön hesabı');
 add('span',new Date().toLocaleDateString('tr-TR'),head);
 add('h1',title||'İsimsiz proje');
 if(gamma)add('strong','Kolon ve perde öz ağırlığı dahil · '+gamma+' kN/m³ · '+(floors[0].beamG!==undefined?'Net kiriş ağırlığı dahil.':'Kiriş ağırlığı hariç.'));
 const fmt=(n,d=2)=>n.toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});
 const [g,q]=factors.map(n=>String(n).replace('.',','));
 add('p',stories.length+' kat · Katsayılı durum '+g+'G + '+q+'Q');
 add('strong','Taban tepkisi · G + Q '+fmt(base[0].sum)+' kN · Katsayılı '+fmt(scaled[0].sum)+' kN');
 add('p','Basınç, kısalma ve aşağı hareket pozitiftir. Kat toplamları üst kat yüklerini içerir.');
 stories.forEach((s,i)=>{
  if(i){
   const next=add('header','MiniCad · '+(title||'İsimsiz proje'));
   next.style.breakBefore='page';
   add('span',g+'G + '+q+'Q',next);
  }
  add('h2',s.name);
  add('p','Kat yüksekliği '+fmt(s.H)+' cm · E '+fmt(s.E,0)+' MPa · Net mesnet sayısı '+s.supports.length);
  const f=floors[i];
  add('p','Bu kata eklenen yükler (kN) · Ek sabit '+fmt(f.dead)+' · Öz ağırlık '+fmt(f.self)+' · Döşeme Q '+fmt(f.live));
  if(f.beamG!==undefined)add('p','Net kiriş öz ağırlığı '+fmt(f.beamG)+' kN · Kat plakasına uygulandı.');
  if(gamma)add('p','Kolon ve perde öz ağırlığı '+fmt(f.verticalW)+' kN · Döşemeden düşülen '+fmt(f.deduct)+' kN · Alt uç tepkileri.');
  if(f.extraG||f.extraQ)add('p','Kiriş ek G '+fmt(f.extraG)+' kN · Kiriş ek Q '+fmt(f.extraQ)+' kN');
  add('p','Noktasal G '+fmt(f.pointG)+' · Noktasal Q '+fmt(f.pointQ)+' · Toplam G '+fmt(f.dead+f.self+f.pointG+f.extraG+(f.beamG||0)+(f.verticalW||0))+' · Toplam Q '+fmt(f.live+f.pointQ+f.extraQ));
  const balance=add('table','',add('section',''));
  balance.style.margin='10px 0';
  const headers=add('tr','',add('thead','',balance));
  for(const h of ['Denge','Yerel kN','Üstten kN','Tepki kN','|ΔF| kN','|ΔMx| kNm','|ΔMy| kNm'])add('th',h,headers);
  const body45=add('tbody','',balance);
  for(const [name,levels,weights] of [['G + Q',base,[1,1]],['Katsayılı',scaled,factors]]){
   const result=balance45(f,levels,i,weights);
   const line=add('tr','',body45);
   const residual=v=>v===0?'0':v.toExponential(2).replace('.',',');
   for(const v of [name,fmt(result.local),fmt(result.above),fmt(result.reaction),...result.errors.map(residual)])add('td',v,line);
   if(!result.ok)add('aside',name+' · Sayısal denge sağlanamadı. Sonuçları kullanmayın.');
  }
  add('small','Mutlak farklar, yuvarlanmamış değerlerle kat mesnetlerinin alan merkezine göre hesaplandı.');
  for(const w of [...floors[i].warnings,...floorWarnings[i]])add('aside',w);
  const figure=add('figure','');
  figure.style.cssText='margin:14px 0;break-inside:avoid';
  add('strong',gamma?'Mesnet planı · Katsayılı alt uç kuvvetleri (kN)':'Mesnet planı · Katsayılı eksenel kuvvetler (kN)',figure);
  plot44(doc,figure,s,scaled[i],fmt);
  add('small','+ Basınç   /   − Çekme   ·   Şematik plan, ölçü alınmaz.',figure);
  const table=add('table','',add('section',''));
  const tr=add('tr','',add('thead','',table));
  for(const t of ['Eleman','Alan cm²','Durum',...(gamma?['Üst kN','Alt kN','Alt MPa']:['N kN','N/A MPa']),'Kısalma mm','Üst uç mm'])add('th',t,tr);
  s.supports.forEach((e,j)=>{
   const body=add('tbody','',table);
   for(const [label,level] of [['G + Q',base[i]],['Katsayılı',scaled[i]]]){
    const r=level.rows[j],row=add('tr','',body);
    const tension=(r.top??r.N) < -1e-7*level.sum;
    for(const v of [e.type+' '+e.name,fmt(r.A),label,...(gamma?[fmt(r.top)+(tension?' (çekme)':''),fmt(r.N)]:[fmt(r.N)+(tension?' (çekme)':'')]),fmt(r.stressMPa,3),fmt(r.mm,4),fmt(r.totalMM,4)])add('td',v,row);
    if(tension)row.style.color='#a33419';
   }
  });
 });
 add('footer','Rijit kat plakaları, eksenel yaylar ve sabit taban kabulüyle ön hesap. Çekme varsa bağlantı ve kalkma kontrolü gerekir. Eğilme, deprem, zemin etkileşimi, kesit kapasitesi ve yönetmelik uygunluğu değerlendirilmemiştir.');
}

function plot44(doc,figure,s,level,fmt){
 const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 720 320');
 svg.setAttribute('aria-label',s.name+' mesnet planı');
 svg.style.cssText='display:block;width:100%;margin:6px 0;border:1px solid #cadbe1;box-sizing:border-box';
 figure.append(svg);
 function node(tag,attrs){
  const el=doc.createElementNS(ns,tag);
  for(const [key,val] of Object.entries(attrs))el.setAttribute(key,val);
  svg.append(el);return el;
 }
 let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
 for(const item of s.supports)for(const [x,y] of item.pieces.flat(2)){
  l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);
 }
 const scale=Math.min(530/(r-l),240/(b-t));
 const xy=([x,y])=>[360+(x-(l+r)/2)*scale,160+(y-(t+b)/2)*scale];
 const labels=[];
 s.supports.forEach((item,i)=>{
  const row=level.rows[i],negative=row.N < -level.sum*1e-7;
  const d=item.pieces.flatMap(poly=>poly.map(ring=>'M'+ring.map(xy).join('L')+'Z')).join(' ');
  const color=negative?'#9b361f':'#095c62';
  node('path',{d,fill:negative?'#ffdecf':'#9cdbd2',stroke:color,'stroke-width':1.5,'fill-rule':'evenodd'});
  const [x,y]=xy([row.x,row.y]);
  const text=item.name+' · '+fmt(Math.abs(row.N)<.005?0:row.N);
  labels.push({x,y,text,color,w:Math.min(240,16+text.length*7.6)});
 });
 const used=[];
 for(const {x,y,w,text,color} of labels){
  let pos;
  for(let radius=24;radius<760&&!pos;radius+=24){
   for(let k=0;k<16;k++){
    const a=k*Math.PI/8;
    const cx=Math.max(w/2+3,Math.min(717-w/2,x+radius*Math.sin(a)));
    const cy=Math.max(14,Math.min(306,y-radius*Math.cos(a)));
    if(used.every(p=>Math.abs(p.y-cy)>23||Math.abs(p.x-cx)>(w+p.w)/2+3)){
     pos={x:cx,y:cy,w};break;
    }
   }
  }
  if(!pos){node('title',{}).textContent=text;continue}
  used.push(pos);
  node('line',{x1:x,y1:y,x2:pos.x,y2:pos.y,stroke:color});
  node('circle',{cx:x,cy:y,r:2.5,fill:color});
  node('rect',{x:pos.x-w/2,y:pos.y-10,width:w,height:20,rx:3,fill:'#f1f7fa'});
  const tag=node('text',{x:pos.x,y:pos.y+4,'text-anchor':'middle','font-size':13,'font-weight':600,fill:color});
  tag.textContent=text;
  if(tag.getComputedTextLength()>w-6){tag.setAttribute('textLength',w-6);tag.setAttribute('lengthAdjust','spacingAndGlyphs')}
 }
 if(used.length<labels.length){
  const note=doc.createElement('aside');
  note.textContent='Plana sığmayan etiketler var. Tüm sonuçlar aşağıdaki tabloda listelenmiştir.';
  figure.append(note);
 }
}

// Free body of one floor, using individual applied loads and upper reactions.
function balance45(f,levels,i,[g,q]){
 const level=levels[i];
 let local=0,above=0,reaction=0,dx=0,dy=0,arm=1;
 function moment(P,x,y){
  const a=(x-level.cx)/100,b=(y-level.cy)/100;
  dx+=P*b;dy-=P*a;
  arm=Math.max(arm,Math.abs(a),Math.abs(b));
 }
 for(const e of f.entries){
  const P=e.G*g+e.Q*q;
  local+=P;moment(P,e.x,e.y);
 }
 for(const p of f.points){
  const P=p.P*(p.kind==='G'?g:q);
  local+=P;moment(P,p.x,p.y);
 }
 for(const r of levels[i+1]?.rows||[]){above+=r.N;moment(r.N,r.x,r.y)}
 for(const r of level.rows){reaction+=r.N;moment(-r.N,r.x,r.y)}
 const errors=[local+above-reaction,dx,dy].map(Math.abs);
 const tolerance=Math.max(1,Math.abs(local)+Math.abs(above))*1e-7;
 const limits=[tolerance,tolerance*arm,tolerance*arm];
 const passed=errors.map((e,k)=>Number.isFinite(e)&&Number.isFinite(limits[k])&&e<=limits[k]);
 return {local,above,reaction,errors,limits,passed,ok:passed.every(Boolean)};
}

function balancePanel46({base,scaled},floors,factors,fmt){
 const panel=document.createElement('details');
 panel.style.cssText='border:1px solid #467d86;border-radius:10px;padding:12px;margin:12px 0';
 const heading=make('summary',undefined,panel);
 const explanation=make('p','Kat yükü + üstten gelen kuvvet = mesnet tepkisi. Momentler mesnetlerin ortak alan merkezine göredir. Denetim yuvarlanmamış değerleri kullanır.',panel);
 const sci=n=>n===0?'0':n.toExponential(3).replace('.',',');
 let failed=0;
 floors.forEach((floor,i)=>{
  make('strong',floor.name,panel);
  for(const [name,levels,weights] of [['G + Q',base,[1,1]],['Katsayılı',scaled,factors]]){
   const r=balance45(floor,levels,i,weights);
   if(!r.ok)failed++;
   const group=make('div',undefined,panel);
   group.style.cssText='padding:10px 0;border-top:1px solid #395568;margin:6px 0;font-variant-numeric:tabular-nums';
   make('strong',name+(r.ok?' · Dengede':' · Denge hatası'),group).style.color=r.ok?'#80e2cd':'#ffae83';
   make('div','Kat '+fmt(r.local)+' · Üstten '+fmt(r.above)+' · Tepki '+fmt(r.reaction)+' kN',group);
   const grid=make('div',undefined,group);
   grid.style.cssText='display:grid;grid-template-columns:1fr 1fr 1fr;text-align:right;gap:5px;font-size:13px;margin-top:8px;overflow-wrap:anywhere';
   for(const v of ['Bileşen','Mutlak fark','Tolerans'])make('strong',v,grid);
   ['F (kN)','Mx (kNm)','My (kNm)'].forEach((label,k)=>{
    for(const v of [label,sci(r.errors[k]),sci(r.limits[k])]){
     const cell=make('span',v,grid);
     if(!r.passed[k])cell.style.color='#ffae83';
    }
   });
  }
 });
 heading.textContent='Kat dengesi · '+(failed?failed+' yük durumunda hata':floors.length+' katta iki yük durumu dengede');
 panel.open=failed>0;
 if(failed){
  heading.style.color='#ffae83';
  explanation.textContent='Sayısal denge sağlanamadı. Sonuçları kullanmayın. '+explanation.textContent;
 }
 make('small','Bu kontrol yalnız hesap dengesini sınar. Eksik yükleri veya taşıma kapasitesini doğrulamaz.',panel);
 return panel;
}

// Uniform axial body force: half of each weight at each end.
// The fixed base takes its half directly. Spring forces are section averages.
async function weight47({stories,base,scaled},gamma,G){
 if(!Number.isFinite(gamma)||gamma<=0)throw Error('Pozitif birim hacim ağırlığı girin.');
 const weights=stories.map(s=>s.supports.map(item=>{
  const {A,x,y}=section18(item.pieces);
  return {x,y,P:A*s.H*gamma/1e6};
 }));
 const input=stories.map((s,i)=>{
  const ends=weights[i].concat(weights[i+1]||[]).map(p=>({...p,P:p.P/2}));
  return {...s,...resultant25(ends,s.name)};
 });
 const extra=await run18({stories:input});
 return stories.map((s,i)=>{
  const rows=extra[i].rows.map((r,j)=>{
   const W=weights[i][j].P;
   function ends(level,k){
    const source=level[i].rows[j],mean=source.N+k*r.N;
    const answer={top:mean-k*W/2,bottom:mean+k*W/2,mm:source.mm+k*r.mm,totalMM:source.totalMM+k*r.totalMM};
    if(!Object.values(answer).every(Number.isFinite))throw Error('Yük değerlerini kontrol edin.');
    return answer;
   }
   return {name:r.name,W,base:ends(base,1),scaled:ends(scaled,G)};
  });
  return {name:s.name,rows,W:rows.reduce((v,r)=>v+r.W,0)};
 });
}
function weightPanel47(comparison,[G,Q],fmt,floors,snapshot){
 const box=make('details',undefined,document.createDocumentFragment());
 box.style.cssText='border:1px solid #438d88;border-radius:10px;padding:12px;margin:12px 0';
 make('summary','Kolon ve perde öz ağırlığını ekle',box);
 make('p','Ayrı ön hesap · Tam boy net kesit × kat yüksekliği kullanılır. Ortak hacim otomatik döşeme öz ağırlığından düşülür. Kirişler isteğe bağlıdır. Bu yükleri önceden girdiyseniz tekrar eklemeyin.',box);
 make('small','Öz ağırlıklı sonuçları bu bölümden indirin. Ana raporlar ek yükü içermez.',box);
 const field=make('input',undefined,make('label','Birim hacim ağırlığı (kN/m³)',box));
 field.type='number';field.step='any';field.value=25;field.style.cssText='width:100%;font-size:16px;display:block;margin:8px 0';
 const label=make('label','Kiriş öz ağırlığını dahil et ',box);
 label.style.cssText='display:block;margin:10px 0';
 const beams=make('input',undefined,label);beams.type='checkbox';beams.style.cssText='width:22px;height:22px;vertical-align:middle';
 const button=make('button','Öz ağırlıkla hesapla',box);
 const out=make('div',undefined,box);
 let version=0;
 field.oninput=beams.oninput=()=>{version++;out.replaceChildren()};
 button.onclick=async()=>{
  const id=++version;out.textContent='Hesaplanıyor…';
  try{
   if(snapshot!==JSON.stringify(M))throw Error('Model değişti. Özeti yeniden açın.');
   const gamma=field.valueAsNumber;
   const adjusted=slabDeduction49(floors,comparison.stories);
   if(beams.checked)beamWeight50(M,floors,adjusted,gamma);
   const beamG=adjusted.reduce((v,f)=>v+(f.beamG||0),0);
   const deduction=adjusted.reduce((v,f)=>v+f.deduct,0);
   const corrected=(deduction||beamG)?await compare36(M,adjusted,factors35(adjusted,G,Q).rows):comparison;
   const data=await weight47(corrected,gamma,G);
   if(id!==version||!box.isConnected)return;
   out.replaceChildren();
   const sum=data.reduce((a,s)=>a+s.W,0);
   export48(out,corrected,data,gamma,[G,Q],adjusted,snapshot);
   make('p','Döşeme öz ağırlığından düşülen '+fmt(deduction)+' kN · Net artış '+fmt(sum+beamG-deduction)+' kN',out);
   if(beams.checked){
    beamPanel51(out,adjusted,fmt);
    make('strong','Net kiriş yükü '+fmt(beamG)+' kN · Kat plakasına uygulandı.',out);
    for(const f of adjusted)for(const note of f.beamNotes)make('div',f.name+' · '+note,out);
   }
   make('p','Ek sabit yük '+fmt(sum+beamG)+' kN · Katsayılı katkı '+fmt(G*(sum+beamG))+' kN',out);
   make('strong','Taban tepkisi · G + Q '+fmt(corrected.base[0].sum+sum)+' kN · Katsayılı '+fmt(corrected.scaled[0].sum+G*sum)+' kN',out);
   make('p','Üst ve alt uç kuvvetleri kN. Basınç pozitif. Katsayılı durum '+G+'G + '+Q+'Q.',out);
   for(const s of data){
    make('strong',s.name+' · Ek G '+fmt(s.W)+' kN',out);
    const table=make('table',undefined,out);table.style.cssText='width:100%;text-align:right;margin:8px 0 16px;font-size:13px';
    const line=(values,tag)=>{
     const tr=make('tr',undefined,table);
     values.forEach(v=>make(tag,v,tr));
    };
    line(['Eleman','Durum','Üst','Alt'],'th');
    for(const r of s.rows)for(const [name,v] of [['G + Q',r.base],['Katsayılı',r.scaled]]){
     line([r.name,name,fmt(v.top),fmt(v.bottom)],'td');
     if(v.top< -1e-7||v.bottom< -1e-7)table.lastChild.style.color='#ffae83';
    }
   }
  }catch(err){if(id===version)out.textContent=err.message}
 };
 return box;
}

// Take each floor cut at column/wall bases. Include its entire body force
// at its plan centroid, so the reactions above are also bottom-end forces.
function export48(out,comparison,data,gamma,factors,floors,snapshot){
 const levels=key=>comparison[key].map((q,i)=>{
  const rows=q.rows.map((r,j)=>{
   const item=data[i].rows[j],v=item[key];
   return {...r,...v,W:item.W,N:v.bottom,stressMPa:10*v.bottom/r.A};
  });
  return {...q,rows,sum:rows.reduce((n,r)=>n+r.N,0)};
 });
 const model={...comparison,base:levels('base'),scaled:levels('scaled'),gamma};
 const loaded=floors.map((f,i)=>({...f,verticalW:data[i].W,entries:[
  ...f.entries,...model.base[i].rows.map(r=>({G:r.W,Q:0,x:r.x,y:r.y}))
 ]}));
 const valid=()=>{
  if(snapshot===JSON.stringify(M))return true;
  out.textContent='Proje değişti. Özeti yeniden açın.';return false;
 };
 const pdf=make('button','Öz ağırlıklı PDF önizlemesi',out);
 pdf.onclick=()=>{
  if(!valid())return;
  const win=window.open('','_blank');
  if(win)print43(win,model,factors,loaded,M.title);
  else pdf.textContent='Açılır pencereye izin verip tekrar deneyin';
 };
 const csv=make('button','Öz ağırlıklı CSV indir',out);
 csv.onclick=()=>{
  if(!valid())return;
  const url=URL.createObjectURL(new Blob([report42(model,factors,loaded)],{type:'text/csv;charset=utf-8'}));
  const a=make('a',undefined,out);a.href=url;a.download='MiniCad-oz-agirlikli.csv';
  a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 };
}

// Integrate the remaining slab in horizontal slices. Keep G finishes
// and Q on their original footprint and preserve their moments.
function slabDeduction49(floors,stories){
 let z=0;
 const zones=stories.map(s=>{
  const bottom=z;z+=s.H;
  return {bottom,top:z,supports:s.supports};
 });
 return floors.map((f,i)=>{
  let deduct=0;
  const entries=[];
  for(const e of f.entries){
   if(!e.gamma){entries.push(e);continue}
   const top=zones[i].top+e.kot,bottom=top-e.thickness;
   let fullDepth=e.thickness;
   entries.push({...e,G:e.extra*e.m2});
   for(const zone of zones){
    const depth=Math.min(top,zone.top)-Math.max(bottom,zone.bottom);
    if(depth<=0)continue;
    fullDepth-=depth;
    let remainder=e.net;
    for(const s of zone.supports){
     remainder=window.polygonClipping.difference(remainder,s.pieces);
     if(!remainder.length)break;
    }
    const section=remainder.length?section18(remainder):null;
    const remaining=section?.A??0;
    deduct+=Math.max(0,e.m2*1e4-remaining)*depth*e.gamma/1e6;
    if(section)entries.push({G:remaining*depth*e.gamma/1e6,Q:0,x:section.x,y:section.y});
   }
   if(fullDepth>1e-8)entries.push({G:e.m2*fullDepth*e.gamma/100,Q:0,x:e.x,y:e.y});
  }
  return {...f,entries,deduct,self:Math.max(0,f.self-deduct),total:f.total-deduct};
 });
}

// Keep slab concrete where automatic slab weight is enabled. Slice each
// already trimmed beam at slab faces, including slabs on offset levels.
function beamWeight50(m,original,adjusted,gamma){
 if(!Number.isFinite(gamma)||gamma<=0)throw Error('Pozitif birim hacim ağırlığı girin.');
 let z=0;
 const slabs=[];
 const bases=m.floors.map((f,i)=>{
  const base=z;z+=f.h;
  for(const e of original[i].entries)if(e.gamma){
   const hi=z+e.kot;
   slabs.push({hi,lo:hi-e.thickness,net:e.net});
  }
  return base;
 });
 m.floors.forEach((f,i)=>{
  const target=adjusted[i],solids=physicalSolids(m,f,true);
  target.beamG=0;target.beamNotes=[];target.beamCases=[];
  for(const e of f.e.filter(e=>e.type==='Kiriş')){
   const layers=solids.layers.get(e);
   if(!layers?.length||e.h>f.h)throw Error(f.name+' · '+e.name+' net kiriş hacmini ve yüksekliğini kontrol edin.');
   let volume=0;const slices=[];
   for(const {low,high,ring} of layers){
    const a=bases[i]+low,b=bases[i]+high;
    const cuts=slabs.filter(s=>s.hi>a&&s.lo<b);
    const levels=[...new Set([a,b,...cuts.flatMap(s=>[Math.max(a,s.lo),Math.min(b,s.hi)])])].sort((x,y)=>x-y);
    for(let k=1;k<levels.length;k++){
     const lo=levels[k-1],hi=levels[k];
     let net=[ring];
     for(const s of cuts)if(s.hi>lo&&s.lo<hi&&net.length)net=window.polygonClipping.difference(net,s.net);
     if(!net.length)continue;
     const {A,x,y}=section18(net),v=A*(hi-lo)/1e6;
     volume+=v;
     slices.push({net,density:gamma*(hi-lo)/100});
     target.entries.push({G:v*gamma,Q:0,x,y});
    }
   }
   target.beamG+=volume*gamma;
   target.beamCases.push({saved:e.beam54,element:e,name:e.name,a:pt(e.a,m),b:pt(e.b,m),kind:beamKind(e,m),slices,W:volume*gamma});
   target.beamNotes.push(e.name+' · '+volume.toFixed(4)+' m³ · '+(volume*gamma).toFixed(3)+' kN');
  }
  target.warnings=[...target.warnings];
  for(const issue of solids.issues){
   const e=f.e[issue.target];
   if(e?.type==='Kiriş'){
    const text=e.name+' · '+issue.reason;
    target.warnings.push(text);target.beamNotes.push(text);
   }
  }
  target.total+=target.beamG;
 });
}

// Integrate signed rings clipped at station x. Internal cut edges cancel
// even when clipping a concave ring yields several disconnected pieces.
function simple51({a,b,kind,slices,W},{q=0,P=0,d=0}={}){
 if(kind!=='Normal')throw Error('Yalnız normal kirişler için basit mesnet örneği kullanılabilir.');
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),L=len/100;
 if(!(L>0&&W>0))throw Error('Açıklık veya net ağırlık sıfır.');
 const rings=[];
 for(const {net,density} of slices)for(const poly of net)poly.forEach((ring,index)=>{
  const points=ring.map(([x,y])=>{
   const u=((x-a[0])*dx+(y-a[1])*dy)/(len*100);
   if(u< -1e-6||u>L+1e-6)throw Error('Net kesit açıklık dışına taşıyor.');
   return [u,((y-a[1])*dx-(x-a[0])*dy)/(len*100)];
  });
  rings.push({points,factor:density*Math.sign(signedArea(points))*(index?-1:1)});
 });
 function left(x){
  let force=0,first=0;
  for(const {points,factor} of rings){
   const cut=[];
   let prev=points.at(-1);
   for(const p of points){
    if((prev[0]<=x)!==(p[0]<=x))cut.push([x,prev[1]+(p[1]-prev[1])*(x-prev[0])/(p[0]-prev[0])]);
    if(p[0]<=x)cut.push(p);
    prev=p;
   }
   let q=cut.at(-1);
   for(const p of cut){
    const cross=(q[0]*p[1]-q[1]*p[0])*factor;
    force+=cross/2;first+=cross*(q[0]+p[0])/6;q=p;
   }
  }
  return {force,first};
 }
 if(![P,q].every(v=>Number.isFinite(v)&&v>=0))throw Error('Ek yükler sıfır veya pozitif olmalı.');
 if(P>0&&!(d>0&&d<L))throw Error('Tekil yük konumu A ve B arasında olmalı.');
 const all=left(L+1e-6),total=W+q*L+P,B=all.first/L+q*L/2+(P?P*d/L:0),A=total-B;
 if(!Number.isFinite(A)||Math.abs(all.force-W)>1e-7*W||Math.min(A,B)<-1e-7*W)throw Error('Kiriş dengesi doğrulanamadı.');
 const at=(x,side=1)=>{
  const {force,first}=left(x);
  const applied=P&&(x>d||(x===d&&side>0))?P:0;
  return {x,V:A-force-q*x-applied,M:(A-force)*x+first-q*x*x/2-(applied?P*(x-d):0)};
 };
 let lo=0,hi=L;
 for(let i=0;i<42;i++){
  const mid=(lo+hi)/2;
  if(at(mid).V>0)lo=mid;else hi=mid;
 }
 const jump=P?[at(d,-1),at(d)]:null;
 const peak=jump&&jump[0].V>=0&&jump[1].V<=0?jump[1]:at((lo+hi)/2);
 return {L,A,B,peak,at,jump,total};
}
function beamPanel51(out,floors,fmt){
 const cases=floors.flatMap(f=>f.beamCases.map(c=>({...c,title:f.name+' · '+c.name})));
 if(!cases.length)return;
 const panel=make('details',undefined,out);
 panel.style.cssText='padding:10px;border:1px solid #498d86;border-radius:10px;margin:10px 0';
 make('summary','Kiriş kesme ve moment ön hesabı',panel);
 make('p','Net öz ağırlığa ek olarak açıklık boyunca düzgün yayılı yük ve bir düşey tekil yük girilebilir. Kayıtlı yükler açılışta gelir. Değişiklikleri kaydedince kat hesabını tekrar çalıştırın. A ve B uç düğümleri basit mesnet kabul edilir. Gerçek mesnetler doğrulanmaz. Süreklilik, ara mesnet, burulma ve diğer yükler hesaba katılmaz.',panel);
 const pick=make('select',undefined,panel);pick.style.width='100%';pick.setAttribute('aria-label','İncelenen kiriş');
 for(const c of cases)make('option',c.title,pick);
 const fields=make('div',undefined,panel);
 fields.style.cssText='display:grid;gap:8px;margin:12px 0';
 const inputs=['Ek yayılı yük (kN/m)','Tekil yük (kN)','A ucundan konum (m)'].map(label=>{
  const v=make('input',undefined,make('label',label,fields));
  v.type='number';v.min='0';v.step='any';v.placeholder='0';v.style.cssText='width:100%;font-size:16px';
  return v;
 });
 const kinds=classes54(fields);
 const drafts=new Map();
 const snapshot=JSON.stringify(M);
 fields.oninput=()=>{drafts.set(pick.selectedIndex,[...inputs,...kinds].map(v=>v.value));draw()};
 const save=make('button','Kiriş ek yüklerini kaydet',panel);
 const status=make('div',undefined,panel);
 save.onclick=()=>{
  try{
   if(snapshot!==JSON.stringify(M))throw Error('Model değişti. Analizi tekrar açın.');
   store54(cases[pick.selectedIndex].element,inputs,kinds);
   $('audit33').click();
  }catch(err){status.textContent=err.message}
 };
 const body=make('div',undefined,panel);
 function draw(){
  body.replaceChildren();
  try{
   const [q,P,d]=inputs.map(v=>v.value===''&&!v.validity.badInput?0:v.valueAsNumber);
   const c=cases[pick.selectedIndex],{L,A,B,peak,at,jump:step,total}=simple51(c,{q,P,d});
   if(P||q)make('p','Öz ağırlık dahil toplam '+fmt(total)+' kN',body);
   if(step)make('p','Tekil yükte V sol '+fmt(step[0].V)+' kN · V sağ '+fmt(step[1].V)+' kN',body);
   make('p','Açıklık '+fmt(L)+' m · Net G '+fmt(c.W)+' kN',body);
   make('p','A tepkisi '+fmt(A)+' kN · B tepkisi '+fmt(B)+' kN',body);
   make('strong','Maksimum moment '+fmt(peak.M)+' kNm · A’dan '+fmt(peak.x)+' m',body);
   const slider=make('input',undefined,body);slider.type='range';slider.min=0;slider.max=1000;slider.value=500;slider.style.width='100%';slider.setAttribute('aria-label','Kiriş kesiti');
   const text=make('div',undefined,body);
   const chart=diagram52(body,{L,A,B,peak,at,jump:step},fmt,x=>{
    slider.value=1000*x/L;show(x);
   });
   body.insertBefore(chart.svg,slider);
   const jump=make('button','Maksimum momente git',body);
   jump.onclick=()=>{slider.value=1000*peak.x/L;show(peak.x)};
   if(step)make('button','Tekil yüke git',body).onclick=()=>{slider.value=1000*d/L;show(d)};
   function show(pos){
    const {x,V,M}=at(pos);
    chart.mark(x,V,M);
    text.textContent='A’dan '+fmt(x)+' m · V '+fmt(Math.abs(V)<1e-9?0:V)+' kN · M '+fmt(Math.abs(M)<1e-9?0:M)+' kNm';
   };
   slider.oninput=()=>show(L*slider.valueAsNumber/1000);
   slider.oninput();
  }catch(err){body.textContent=err.message}
 }
 pick.onchange=()=>{
  const s=cases[pick.selectedIndex].saved;
  const values=drafts.get(pick.selectedIndex)??[s?.q,s?.P,s?.d,s?.qKind,s?.pKind];
  [...inputs,...kinds].forEach((v,i)=>v.value=values[i]??'');
  status.textContent='';
  draw();
 };
 panel.ontoggle=()=>{if(panel.open&&!body.childElementCount)pick.onchange()};
}

function diagram52(body,{L,A,B,peak,at,jump},fmt,select){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 320 270');
 svg.setAttribute('aria-label','Kiriş kesme ve moment diyagramları');
 svg.style.cssText='display:block;width:100%;background:#0d1d2c;border-radius:10px;margin:12px 0;cursor:crosshair;touch-action:pan-y';
 function node(tag,attrs,text){
  const el=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  if(text!==undefined)el.textContent=text;
  svg.append(el);return el;
 }
 const label=(x,y,s,fill='#b7cfdf',anchor='start')=>node('text',{x,y,fill,'font-size':13,'text-anchor':anchor},s);
 const X=x=>20+280*x/L;
 const V=n=>78-42*n/Math.max(A,B,1e-12);
 const M=n=>235-66*n/Math.max(peak.M,1e-12);
 const samples=Array.from({length:161},(_,i)=>at(L*i/160)).filter(p=>!jump||p.x!==jump[0].x);
 if(jump){
  samples.push(...jump);
  const x=X(jump[0].x);
  node('line',{x1:x,x2:x,y1:28,y2:235,stroke:'#ee9970','stroke-dasharray':'2 4'});
 }
 if(!jump||peak.x!==jump[0].x)samples.push(peak);
 samples.sort((a,b)=>a.x-b.x);
 for(let i=0;i<=4;i++)node('line',{x1:20+i*70,x2:20+i*70,y1:30,y2:235,stroke:'#304656','stroke-dasharray':'3 4'});
 function curve(key,y,color,title){
  const d=samples.map((p,i)=>(i?'L':'M')+X(p.x)+' '+y(p[key])).join(' ');
  node('path',{d:d+' L300 '+y(0)+' L20 '+y(0)+' Z',fill:color,'fill-opacity':.15});
  node('line',{x1:20,x2:300,y1:y(0),y2:y(0),stroke:'#92aaba'});
  node('path',{d,fill:'none',stroke:color,'stroke-width':2.3});
  label(12,y(0)+4,'0','#acc5d5','middle');
  const h=key==='V'?19:150;
  label(16,h,title,color);
  return {value:label(304,h,'',color,'end'),dot:node('circle',{r:4.5,fill:'#ffdf77',stroke:'#102536'})};
 }
 const shear=curve('V',V,'#55dec7','V · Kesme');
 const moment=curve('M',M,'#8abaff','M · Moment');
 label(20,258,'A');label(300,258,'B','#b7cfdf','end');
 const pos=label(160,258,'','#ffdf77','middle');
 const guide=node('line',{y1:29,y2:236,stroke:'#ffdf77','stroke-dasharray':'4 3'});
 function mark(x,v,m){
  const px=X(x);
  guide.setAttribute('x1',px);guide.setAttribute('x2',px);
  pos.textContent=fmt(x)+' m';
  for(const [item,y,n,unit] of [[shear,V,v,'kN'],[moment,M,m,'kNm']]){
   item.dot.setAttribute('cx',px);item.dot.setAttribute('cy',y(n));
   item.value.textContent=fmt(Math.abs(n)<1e-9?0:n)+' '+unit;
  }
 }
 svg.onclick=e=>{
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  select(Math.max(0,Math.min(1,(p.x-20)/280))*L);
 };
 make('small','Kesit seçmek için grafiğe dokunun veya kaydırıcıyı kullanın. Pozitif değerler sıfır çizgisinin üstündedir.',body);
 return {svg,mark};
}

function beamLoads54(m,f){
 const loads=[];
 for(const e of f.e){
  if(e.type!=='Kiriş'||e.beam54===undefined)continue;
  const {q,P,d,qKind,pKind}=e.beam54;
  const [x,y]=pt(e.a,m),[u,v]=pt(e.b,m),L=Math.hypot(u-x,v-y)/100;
  if(![q,P,L,q*L].every(n=>Number.isFinite(n)&&n>=0)||!L||P&&!(Number.isFinite(d)&&d>0&&d<L))
   throw Error(e.name+' · Yükleri ve A ucundan tekil yük mesafesini kontrol edin.');
  function add(force,t,kind){
   if(!['G','Q'].includes(kind))throw Error(e.name+' · Her etkin kiriş yükü için G veya Q seçin.');
   loads.push({beam:true,source:e.name,P:force,x:x+t*(u-x),y:y+t*(v-y),kind});
  }
  if(q)add(q*L,.5,qKind);
  if(P)add(P,d/L,pKind);
 }
 return loads;
}
function classes54(parent){
 return ['Yayılı yük sınıfı','Tekil yük sınıfı'].map(label=>{
  const v=loadKind34(parent);
  v.parentNode.firstChild.textContent=label;
  return v;
 });
}
function store54(e,inputs,kinds){
 const [q,P,d]=inputs.map(v=>v.value===''&&!v.validity.badInput?0:v.valueAsNumber);
 const beam54={q,P,d:P?d:0,qKind:kinds[0].value,pKind:kinds[1].value};
 beamLoads54(M,{e:[{...e,beam54}]});
 if(!change(()=>{if(q||P)e.beam54=beam54;else delete e.beam54}))throw Error($('status').textContent);
}
function edit54(e){
 managerMode='axisTrim';mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;
 const box=make('section',undefined,mgr);box.style.cssText='display:grid;gap:10px';
 make('h2',e.name+' · Kiriş yükleri',box);
 const a=pt(e.a,M),b=pt(e.b,M);
 make('p','A ('+a.join(', ')+') → B ('+b.join(', ')+') cm · Ek yükler açıklık boyunca ve A ucundan ölçülür. Kaydı silmek için yükleri sıfırlayın.',box);
 const inputs=['Ek yayılı yük (kN/m)','Tekil yük (kN)','A ucundan konum (m)'].map((label,i)=>{
  const v=make('input',undefined,make('label',label,box));v.type='number';v.step='any';v.min='0';
  v.style.cssText='width:100%;font-size:16px';v.value=e.beam54?.[['q','P','d'][i]]??'';return v;
 });
 const kinds=classes54(box);
 kinds[0].value=e.beam54?.qKind??'';kinds[1].value=e.beam54?.pKind??'';
 const status=make('div',undefined,box);
 const close=()=>{mgr.hidden=true;setup()};
 make('button','Kiriş ek yüklerini kaydet',box).onclick=()=>{
  try{store54(e,inputs,kinds);close();msg('Kiriş yükleri güncellendi.')}catch(err){status.textContent=err.message}
 };
 make('button','Vazgeç',box).onclick=close;
}

// Clapeyron, sabit E. İlk moment için iki açıklıkta da dış uç referans alınır.
function continuous55(spans){
 let numerator=0,denominator=0;
 spans.forEach(({L,b,h,q,P,d},i)=>{
  if(![L,b,h,q,P,d].every(Number.isFinite)||Math.min(L,b,h)<=0||Math.min(q,P)<0||P>0&&!(d>0&&d<L))
   throw Error((i?'BC':'AB')+' ölçüleri pozitif, yükler sıfır veya pozitif olmalı. Tekil yük açıklık içinde olmalı.');
  const I=b*h**3/12,a=P?(i?L-d:d):0;
  numerator+=(q*L**3/24+P*a*(L-a)*(L+a)/(6*L))/I;
  denominator+=L/I;
 });
 const MB=-3*numerator/denominator;
 const parts=spans.map(({L,q,P,d},i)=>{
  if(!P)d=0;
  const start=i?MB:0,left=q*L/2+P*(L-d)/L+(i?-MB:MB)/L;
  const moment=x=>start+left*x-q*x*x/2-P*Math.max(x-d,0);
  const xs=[0,L,d,...(q?[left/q,(left-P)/q]:[])].filter(x=>x>=0&&x<=L);
  const x=xs.sort((a,b)=>moment(b)-moment(a))[0];
  return {left,right:q*L+P-left,x,peak:Math.max(0,moment(x))};
 });
 const R=[parts[0].left,parts[0].right+parts[1].left,parts[1].right];
 if(![MB,...R,...parts.flatMap(Object.values)].every(Number.isFinite))throw Error('Sayısal aralık aşıldı.');
 return {MB,R,parts};
}

function pairs55(beams,m){
 const byNode=new Map(),pairs=[];
 for(const e of beams){
  const a=pt(e.a,m),b=pt(e.b,m);
  for(const [joint,end,fromA] of [[a,b,true],[b,a,false]]){
   const key=joint.join(','),near=byNode.get(key)||[];
   const x=end[0]-joint[0],y=end[1]-joint[1],length=Math.hypot(x,y);
   if(!length)continue;
   const current={e,x,y,length,fromA};
   for(const other of near){
    if(x*other.x+y*other.y>=0||Math.abs(x*other.y-y*other.x)>1e-7*length*other.length)continue;
    const spans=[other,current].map(({e,length,fromA},i)=>{
     const L=length/100,{q=0,P=0,d=0}=e.beam54||{};
     return {L,b:e.w,h:e.h,q,P,d:P&&fromA!==Boolean(i)?L-d:d};
    });
    pairs.push({name:other.e.name+' → '+e.name+' · B ('+key+') cm',spans});
   }
   near.push(current);byNode.set(key,near);
  }
 }
 return pairs;
}

$('continuous55').onclick=()=>{
 managerMode='axisTrim';mgr.hidden=false;mgr.classList.remove('engMode');mgr.replaceChildren();mgr.scrollTop=0;
 const root=make('section',undefined,mgr);root.style.cssText='display:grid;gap:10px;min-width:0';
 const head=make('div',undefined,root);head.className='floorHead';
 make('h2','Sürekli kiriş',head);
 make('button','Kapat',head).onclick=()=>mgr.hidden=true;
 make('small','A ve C mafsallı, B üzerinde kiriş sürekli. Mesnet çökmesi yok. Aynı E ve her açıklıkta sabit brüt dikdörtgen kesit varsayılır. Gerçek mesnetleri ve sürekliliği ayrıca doğrulayın.',root);
 const sources=[{name:'Bağımsız örnek · 2 × 6 m',spans:[0,1].map(()=>({L:6,b:30,h:60,q:10,P:0,d:0}))},
  ...pairs55(F().e.filter(e=>e.type==='Kiriş'&&beamKind(e,M)==='Normal'),M)];
 const select=make('select',undefined,root);select.style.cssText='width:100%;min-width:0';
 sources.forEach(s=>make('option',s.name,select));
 if(sources.length===1)make('small','Aktif katta ortak uçlu, doğrusal normal kiriş çifti bulunamadı.',root);
 make('small','Projeden yalnız kayıtlı ek yükler katsayısız alınır. Öz ağırlık ve döşeme yüklerini q toplamına elle ekleyin. P aşağı yönlüdür. d, AB için A’dan, BC için B’den ölçülür. Denemeler projeye kaydedilmez.',root);
 const grid=make('div',undefined,root);grid.style.cssText='display:grid;grid-template-columns:auto repeat(2,minmax(0,1fr));gap:6px;align-items:center';
 for(const title of ['Girdi','AB','BC'])make('b',title,grid);
 const inputs=[{},{}],out=make('div',undefined,root);out.style.lineHeight='1.65';
 const fmt=x=>x.toLocaleString('tr-TR',{maximumFractionDigits:4});
 function update(){
  out.replaceChildren();
  try{
   const spans=inputs.map(row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,v.value.trim()?Number(v.value.replace(',','.')):NaN])));
   const {MB,R,parts}=continuous55(spans);
   make('strong','B mesnet momenti '+fmt(MB)+' kN·m',out);
   make('div',R.map((r,i)=>'ABC'[i]+' '+fmt(r)+' kN').join(' · '),out);
   if(R.some(r=>r<0))make('strong','Negatif tepki var. Mesnet kalkmasını kontrol edin.',out);
   parts.forEach(({peak,x},i)=>make('div',(i?'BC':'AB')+' · '+(peak>1e-9?'M⁺ '+fmt(peak)+' kN·m · '+(i?'B':'A')+' noktasından '+fmt(x)+' m':'Pozitif moment yok'),out));
   diagrams56(out,spans,parts,MB,fmt);
  }catch(err){make('div',err.message,out)}
 }
 for(const [k,label] of Object.entries({L:'L (m)',b:'b (cm)',h:'h (cm)',q:'q (kN/m)',P:'P (kN)',d:'d (m)'})){
  make('span',label,grid);
  inputs.forEach((row,i)=>{
   const v=row[k]=make('input',undefined,grid);v.inputMode='decimal';v.style.cssText='min-width:0;width:100%;font-size:16px';
   v.setAttribute('aria-label',(i?'BC ':'AB ')+label);v.oninput=update;
  });
 }
 select.onchange=()=>{
  sources[select.selectedIndex].spans.forEach((s,i)=>Object.entries(s).forEach(([k,val])=>inputs[i][k].value=val));
  update();
 };
 select.onchange();
 make('small','Elastik ön hesap. Donatı, dayanım ve yönetmelik uygunluğu kontrol edilmez.',root);
};

// Each interval has linear shear and quadratic moment, with separate limits at jumps.
function sections56(spans,parts,MB){
 const intervals=[];
 spans.forEach(({L,q,P,d},i)=>{
  const offset=i?spans[0].L:0, left=parts[i].left;
  const cuts=P?[0,d,L]:[0,L];
  cuts.slice(1).forEach((end,j)=>{
   const start=cuts[j];
   const at=x=>({x:offset+x,V:left-q*x-(j?P:0),
    M:(i?MB:0)+left*x-q*x*x/2-(j?P*(x-d):0)});
   intervals.push({a:at(start),b:at(end),at:X=>at(X-offset)});
  });
 });
 return intervals;
}

function diagrams56(out,spans,parts,MB,fmt){
 const pieces=sections56(spans,parts,MB),B=spans[0].L,L=B+spans[1].L;
 const stops=[0,...pieces.map(p=>p.b.x)];
 const X=x=>12+296*x/L;
 const box=make('div',undefined,out);
 box.style.cssText='margin-top:12px;padding:10px;background:#101e2c;color:#e1eff9;border-radius:12px;display:grid;gap:6px';
 make('small','Pozitif değerler yukarıda · x, A’dan ölçülür',box);
 const cursors=[];
 for(const [key,title,color] of [['M','Moment (kN·m)','#5ce5ca'],['V','Kesme kuvveti (kN)','#ffbf70']]){
  const max=key==='M'?Math.max(Math.abs(MB),...parts.map(p=>p.peak)):Math.max(...pieces.flatMap(p=>[Math.abs(p.a.V),Math.abs(p.b.V)]));
  const Y=v=>58-45*v/(max||1);
  make('b',title+' · |'+key+'| maks. '+fmt(max),box);
  function draw(parent,tag,attrs){
   const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
   for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
   parent.append(node);return node;
  }
  const svg=draw(box,'svg',{viewBox:'0 0 320 128',width:'100%',role:'img','aria-label':title});
  draw(svg,'path',{d:'M12 58H308',stroke:'#8298ad'});
  [0,B,L].forEach((x,i)=>{
   draw(svg,'line',{x1:X(x),x2:X(x),y1:6,y2:106,stroke:'#536b80','stroke-dasharray':'3 3'});
   draw(svg,'text',{x:X(x),y:123,'text-anchor':'middle',fill:'#cee2ef','font-size':13}).textContent='ABC'[i];
  });
  let path='M12 58';
  for(const {a,b} of pieces){
   path+=' L'+X(a.x)+' '+Y(a[key]);
   // Quadratic control ordinate follows the initial tangent dM/dx = V.
   if(key==='M')path+=' Q'+X((a.x+b.x)/2)+' '+Y(a.M+a.V*(b.x-a.x)/2)+' ';
   else path+=' L';
   path+=X(b.x)+' '+Y(b[key]);
  }
  draw(svg,'path',{d:path+' L308 58',stroke:color,'stroke-width':2,fill:color,'fill-opacity':0.13});
  cursors.push(draw(svg,'line',{y1:2,y2:107,stroke:'white','stroke-width':1.5}));
  svg.onclick=e=>{
   const r=svg.getBoundingClientRect(),x=((e.clientX-r.left)*320/r.width-12)*L/296;
   const nearest=stops.reduce((a,b)=>Math.abs(x-a)<Math.abs(x-b)?a:b);
   show(Math.abs(nearest-x)<L/40?nearest:Math.max(0,Math.min(L,x)));
  };
 }
 const slider=make('input',undefined,box);
 slider.type='range';slider.min=0;slider.max=L;slider.step='any';slider.style.cssText='width:100%;padding:0;accent-color:#5ce5ca';
 slider.setAttribute('aria-label','A’dan kesit uzaklığı (m)');
 slider.oninput=()=>show(+slider.value);
 const buttons=make('div',undefined,box);buttons.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
 for(const x of stops){
  const name=x===0?'A':x===B?'B':x===L?'C':x<B?'P (AB)':'P (BC)';
  make('button',name,buttons).onclick=()=>show(x);
 }
 const read=make('div',undefined,box);read.style.minHeight='3.4em';
 function show(x){
  slider.value=x;
  cursors.forEach(c=>{c.setAttribute('x1',X(x));c.setAttribute('x2',X(x))});
  const limits=pieces.filter(p=>x>=p.a.x&&x<=p.b.x).map(p=>x===p.a.x?p.a:x===p.b.x?p.b:p.at(x));
  const shear=limits.length===2?'V sol '+fmt(limits[0].V)+' · V sağ '+fmt(limits[1].V):'V '+fmt(limits[0].V);
  read.replaceChildren();
  make('div','x '+fmt(x)+' m · M '+fmt(limits[0].M)+' kN·m',read);
  make('div',shear+' kN',read);
 }
 show(B);
}
