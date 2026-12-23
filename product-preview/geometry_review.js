/* Model-only geometry diagnostics. Numeric tolerances are geometric, not code limits.
 * IDs, references, elevations, sections and supports are never auto-repaired.
 */
const GEO_REVIEW_PREFIX={Kolon:'S',Kiriş:'K',Perde:'P',Döşeme:'D',Temel:'T',Parapet:'PP'};
const geoLabelKey=v=>typeof v==='string'?v.trim().toLocaleUpperCase('tr-TR'):'';
const geoFloorScope=(m,active,scope)=>scope==='all'?m.floors.map((_,i)=>i):m.floors[active]?[active]:[];
function geoIdCounts(m){
 let counts=new Map();for(let f of m.floors)for(let e of f.e)if(typeof e.id==='string'&&e.id.trim())counts.set(e.id,(counts.get(e.id)||0)+1);
 return counts;
}
function geometryLabelPlan(m,floorIndices){
 let ids=geoIdCounts(m),entries=[];
 for(let floor of floorIndices){
  let f=m.floors[floor];if(!f)continue;
  let reserved=new Set(f.e.map(e=>geoLabelKey(e.name)).filter(Boolean)),seen=new Set();
  f.e.forEach((e,sourceIndex)=>{
   const key=geoLabelKey(e.name),duplicate=key&&seen.has(key);if(key)seen.add(key);
   // First occurrence stays; ambiguous identifiers require human review.
   if((key&&!duplicate)||ids.get(e.id)!==1||!GEO_REVIEW_PREFIX[e.type])return;
   let prefix=GEO_REVIEW_PREFIX[e.type],n=1,name;
   do{name=prefix+n++}while(reserved.has(geoLabelKey(name)));reserved.add(geoLabelKey(name));
   entries.push({floor,sourceIndex,id:e.id,from:e.name??null,to:name,reason:key?'DUPLICATE_LABEL':'EMPTY_LABEL'});
  });
 }
 return {snapshot:JSON.stringify(m),floors:[...floorIndices],entries};
}
function geometryApplyLabelPlan(m,plan){
 if(!plan||plan.snapshot!==JSON.stringify(m))return false;
 // Recompute the allowlist: this operation cannot rename unique/unspecified labels.
 let expected=geometryLabelPlan(m,plan.floors);
 if(!expected.entries.length||JSON.stringify(expected.entries)!==JSON.stringify(plan.entries))return false;
 for(let item of expected.entries)m.floors[item.floor].e[item.sourceIndex].name=item.to;
 return true;
}
const geoIssueNames={
 DUPLICATE_ID:'Tekrarlanan eleman kimliği',MISSING_ID:'Eleman kimliği yok',EMPTY_LABEL:'Eleman adı boş',
 DUPLICATE_LABEL:'Tekrarlanan eleman adı',DUPLICATE_GEOMETRY:'Aynı konum ve kesit izi',
 MIN_LENGTH:'Seçilen asgari boyun altında',INVALID_REFERENCE:'Geçersiz aks veya eleman referansı',
 AXIS_MEMBERSHIP:'Kat aks üyeliği',SLAB_BARRIER:'Döşeme referansı içinden geçen taşıyıcı',SLAB_PARTIAL_SUPPORT:'Döşeme içindeki kısmi taşıyıcı',SLAB_GEOMETRY:'Döşeme net alanı',
 SLAB_DETAILS:'Döşeme net alanı ve boşluklar',PARAPET:'Taşıyıcı olmayan parapet',
 CANTILEVER:'Konsol geometrisi',CHECK_INCOMPLETE:'Tarama tamamlanamadı',NO_ELEMENTS:'Seçili kapsam boş'
};
function geoPolygonSignature(p){
 if(!Array.isArray(p)||p.length<3||!p.every(q=>Array.isArray(q)&&q.length===2&&q.every(Number.isFinite)))return null;
 // Ring orientation and starting vertex do not change the geometric fingerprint.
 let q=p.map(x=>x.map(v=>Math.round(v/SEPS)).join(','));
 return [q,[...q].reverse()].flatMap(a=>a.map((_,i)=>[...a.slice(i),...a.slice(0,i)].join(';'))).sort()[0];
}
function geoElementGeometryKey(e,m,f){
 let p=e.type==='Döşeme'?slabReferencePolygon(e,m,f):isRadye(e)?e.nodes.map(n=>pt(n,m)):e.b?supportFootprint(e,m):rect(e,m);
 let key=geoPolygonSignature(p);if(!key)return null;
 let z=e.type==='Kolon'?[0,f.h]:e.type==='Perde'?[0,wallHeight(e,f)]:e.type==='Temel'?[-e.thickness,0]:e.type==='Parapet'?[f.h+(e.kot??0),f.h+(e.kot??0)+e.h]:[f.h+(e.type==='Döşeme'?e.kot??0:0)-e.h,f.h+(e.type==='Döşeme'?e.kot??0:0)];
 if(!z.every(Number.isFinite))return null;
 return JSON.stringify([e.type,z.map(v=>Math.round(v/SEPS)),key]);
}
function geoSegmentInteriorKind(a,b,p){
 // A full chord is distinct from a member terminating inside the slab.
 // Grazing and coincident reference edges do not count as interior spans.
 let u=sub2(b,a),len=Math.hypot(...u);if(!Number.isFinite(len)||!(len>SEPS))return 'none';
 let ts=[0,1],onBoundary=x=>p.some((c,i)=>onSeg2(x,c,p[(i+1)%p.length]));
 for(let i=0;i<p.length;i++){
  let c=p[i],d=p[(i+1)%p.length],v=sub2(d,c),w=sub2(c,a),den=segCross(u,v);
  if(Math.abs(den)<=1e-10*len*Math.hypot(...v)){
   if(Math.abs(segCross(u,w))/len<=SEPS)for(let x of [c,d]){let t=dot2(sub2(x,a),u)/(len*len);if(t>0&&t<1)ts.push(t)}
   continue;
  }
  let t=segCross(w,v)/den,k=segCross(w,u)/den;
  if(t>=-SEPS/len&&t<=1+SEPS/len&&k>=-SEPS&&k<=1+SEPS)ts.push(Math.min(1,Math.max(0,t)));
 }
 let unique=ts.sort((a,b)=>a-b).filter((t,i,x)=>!i||Math.abs(t-x[i-1])*len>SEPS),partial=false;
 for(let i=1;i<unique.length;i++){
  const a0=lerp2(a,b,unique[i-1]),b0=lerp2(a,b,unique[i]),mid=lerp2(a0,b0,.5);
  if(inside(mid,p)&&!onBoundary(mid)){
   if(onBoundary(a0)&&onBoundary(b0))return 'full';
   partial=true;
  }
 }
 return partial?'partial':'none';
}
function geoSegmentTraversesPolygon(a,b,p){return geoSegmentInteriorKind(a,b,p)==='full'}
function geometryReviewScan(m,{active=0,scope='all',minLength=0}={},analysis=null){
 let floorIndices=geoFloorScope(m,active,scope),target=new Set(floorIndices),labels=geometryLabelPlan(m,floorIndices),ids=geoIdCounts(m),issues=[],count=0,volume=0,complete=true;
 const add=(floor,sourceIndex,code,text,kind='manual',severity='review',related=null)=>{
  let e=m.floors[floor]?.e[sourceIndex],item={floor,sourceIndex,id:e?.id??null,name:e?.name??'',type:e?.type??'',code,text,kind,severity,related,selectable:!!e&&!!e.id&&ids.get(e.id)===1};
  issues.push(item);return item;
 };
 const byIndex=new Map(labels.entries.map(e=>[e.floor+':'+e.sourceIndex,e]));
 for(let floor of floorIndices){
  let f=m.floors[floor],seenNames=new Set(),seenShapes=new Map();
  for(let [sourceIndex,e] of f.e.entries()){
   count++;let name=geoLabelKey(e.name),duplicate=!!name&&seenNames.has(name);if(name)seenNames.add(name);
   if(typeof e.id!=='string'||!e.id.trim())add(floor,sourceIndex,'MISSING_ID','Kimlik eksik; referanslar etkilenebilir. Yedek alıp eleman bağlantılarını inceleyin.','manual','blocker');
   else if(ids.get(e.id)!==1)add(floor,sourceIndex,'DUPLICATE_ID','Bu kimlik birden fazla elemana ait. Bağlantıların hangi elemana ait olduğu belirlenmeden değiştirilmez.','manual','blocker');
   if(!name||duplicate){
    let plan=byIndex.get(floor+':'+sourceIndex);
    add(floor,sourceIndex,name?'DUPLICATE_LABEL':'EMPTY_LABEL',plan?'Yalnızca görünen ad: '+(String(e.name??'').trim()||'(boş)')+' → '+plan.to:'Otomatik ad düzeltmesi için benzersiz kimlik gerekli.',plan?'auto':'manual');
   }
   try{
    const axisKeys=elementAxisKeys(e),available=new Set(axes(m).map(a=>axisKey(a.k,a.i))),missing=axisKeys.filter(k=>!available.has(k));
    if(missing.length)add(floor,sourceIndex,'INVALID_REFERENCE','Geçersiz aks başvurusu: '+[...new Set(missing)].join(', ')+'. Geometriyi elle doğrulayın.','manual','blocker');
    else if(Array.isArray(f.axisKeys)&&axisKeys.some(k=>!f.axisKeys.includes(k)))add(floor,sourceIndex,'AXIS_MEMBERSHIP','Eleman aksı kat listesinde yok. Kat akslarını ve referansları inceleyin.');
    if(e.boundary?.some(r=>r.kind==='beam'&&!f.e.some(q=>['Kiriş','Perde'].includes(q.type)&&q.id===r.id)))add(floor,sourceIndex,'INVALID_REFERENCE','Döşeme sınırında karşılık gelen kiriş/perde kimliği yok. Geometrik yedek başvuru mevcut olsa bile doğrulayın.');
    let signature=geoElementGeometryKey(e,m,f);
    if(signature&&seenShapes.has(signature)){
     let prior=seenShapes.get(signature);
     add(floor,sourceIndex,'DUPLICATE_GEOMETRY','Aynı tip, kot aralığı ve plan izi: '+(f.e[prior].name||'adsız eleman')+'. Çakışan elemanları doğrulayın; otomatik silinmez.','manual','blocker',prior);
    }else if(signature)seenShapes.set(signature,sourceIndex);
    let l=e.b?Math.hypot(...sub2(pt(e.a,m),pt(e.b,m))):0;
    if(['Kiriş','Perde','Parapet'].includes(e.type)&&Number.isFinite(minLength)&&minLength>0&&l<minLength-SEPS)add(floor,sourceIndex,'MIN_LENGTH','Hat boyu '+l.toFixed(2)+' cm; seçilen '+minLength+' cm uyarı sınırının altında. Bu bir yönetmelik limiti değildir.');
    if(e.type==='Kolon')volume+=e.w*e.h*f.h;
    else if(e.type==='Kiriş'){
     volume+=e.w*e.h*l;
     if(beamKind(e,m)==='Konsol')add(floor,sourceIndex,'CANTILEVER','Konsol adayı: kök bağlantısı ve taşıyıcılık doğrulanmadı.');
    }else if(e.type==='Perde')volume+=e.w*l*wallHeight(e,f);
    else if(e.type==='Parapet'){
     volume+=e.w*e.h*l;add(floor,sourceIndex,'PARAPET','Taşıyıcı mesnet olarak alınmaz; yük ve bağlantı doğrulanmadı.','info');
    }else if(e.type==='Temel')volume+=(isRadye(e)?areaOf(e.nodes.map(n=>pt(n,m))):e.w*e.h)*e.thickness;
    else if(e.type==='Döşeme'){
     let v=slabEdgeInfo(e,m,f);volume+=(v.netArea??0)*e.h;
     if(!v.g.ok)add(floor,sourceIndex,'SLAB_GEOMETRY',v.g.reason+'. Net hacme dahil edilmedi; döşeme gözünü inceleyin.','manual','blocker');
     let p=slabReferencePolygon(e,m,f),barriers=[],partial=[];
     for(let [j,q] of f.e.entries()){
      if(!['Kiriş','Perde'].includes(q.type)||!supportAt(q,f,e))continue;
      let kind=geoSegmentInteriorKind(pt(q.a,m),pt(q.b,m),p),entry={index:j,name:q.name||q.type};
      if(kind==='full')barriers.push(entry);else if(kind==='partial')partial.push(entry);
     }
     if(barriers.length)add(floor,sourceIndex,'SLAB_BARRIER','Döşeme referansını '+barriers.map(x=>x.name).join(', ')+' taşıyıcı eksenleri kesintisiz geçiyor. Kat, kot, gerçek kesit izleri ve ayrı döşeme gözlerini inceleyin; otomatik bölünmez.','manual',v.g.ok?'review':'blocker',barriers.map(x=>x.index));
     if(partial.length)add(floor,sourceIndex,'SLAB_PARTIAL_SUPPORT','Döşeme referans alanında biten veya yalnız bir bölümünden geçen taşıyıcı: '+partial.map(x=>x.name).join(', ')+'. Tasarım gereği olabilir; gözleri ve bağlantıyı elle doğrulayın.','manual','review',partial.map(x=>x.index));
     if(!barriers.length&&!v.g.ok&&v.g.reason.includes('parçalı'))add(floor,sourceIndex,'SLAB_BARRIER','Net alan tek göz oluşturmuyor. Birleşik kiriş/perde sınırları veya iç alanlar nedeniyle ayrı döşeme gözleri gerekebilir.','manual','review');
     add(floor,sourceIndex,'SLAB_DETAILS',(v.g.ok?'Net '+(v.netArea/10000).toFixed(2)+' m² / referans '+(v.refArea/10000).toFixed(2)+' m²':'Net alan üretilemedi')+(holes(e).length?' · '+holes(e).length+' boşluk, '+(holeArea(e)/10000).toFixed(2)+' m²':'')+(e.extensionKind?' · '+e.extensionKind:'')+(e.extensionKind==='Kapalı çıkma'?' · cephe yük girdisi '+(e.facadeLoad??0)+' kN/m (analize uygulanmadı)':''),'info');
    }
   }catch(_){
    complete=false;add(floor,sourceIndex,'CHECK_INCOMPLETE','Eleman geometrisi okunamadı; bu elemanın taraması tamamlanamadı.','manual','blocker');
   }
  }
 }
 if(analysis&&Array.isArray(analysis.issues)&&Array.isArray(analysis.elements)){
  let refs=new Map(analysis.elements.map(x=>[x.key,x]));
  if(analysis.status==='INCOMPLETE')complete=false;
  for(let q of analysis.issues){
   let record=refs.get(q.element);
   if(record&&!target.has(record.floor))continue;
   if(!record&&q.code==='EMPTY'&&count===0)continue;
   add(record?.floor??null,record?.sourceIndex??null,q.code,q.message,'manual',q.severity||'review');
  }
 }else{
  complete=false;add(null,null,'CHECK_INCOMPLETE','Bağlantı, çakışma ve düşey süreklilik taraması tamamlanamadı.','manual','blocker');
 }
 if(!count)add(null,null,'NO_ELEMENTS','Bu kapsamda kontrol edilecek eleman yok.','info');
 return {scope,floorIndices,labels,issues,count,volume,complete};
}

/* Original MiniCad panel integration. No engineering approval is implied. */
let geoReviewScope='all',geoReviewMinLength=0,geoReviewFilter='all';
function report(){
 const r=$('report');r.hidden=false;
 let analytical=null;try{analytical=amBuild()}catch(err){window.Kutuk.error('GEOMETRI_TARAMASI',{message:String(err)})}
 const data=geometryReviewScan(M,{active:fi,scope:geoReviewScope,minLength:geoReviewMinLength},analytical),model=M,project=activeId,activeFloor=fi;
 r.replaceChildren();
 const button=(title,fn,parent=r)=>{let b=make('button',title,parent);b.onclick=fn;return b};
 let top=make('div',undefined,r);top.className='reviewActions';
 button('Kapat',()=>r.hidden=true,top);button('Yeniden kontrol',report,top);
 let undo=button('Son işlemi geri al',()=>$('undo').click(),top);undo.disabled=!history.length;
 make('h2','Geometri kontrolü',r);
 let options=make('div',undefined,r);options.className='reviewActions';
 function choice(parent,id,label,values,value,onchange){
  let wrap=make('label',label+' ',parent),s=make('select',undefined,wrap);s.id=id;
  for(let [v,t] of values){let opt=make('option',t,s);opt.value=v}
  s.value=value;s.onchange=()=>onchange(s.value);return s;
 }
 choice(options,'geoReviewScope','Kapsam',[['active','Aktif kat'],['all','Tüm katlar']],geoReviewScope,v=>{geoReviewScope=v;report()});
 let lenLabel=make('label','Asgari hat boyu (cm) ',options),len=make('input',undefined,lenLabel);len.type='number';len.id='geoReviewMinLength';len.min='0';len.step='1';len.value=geoReviewMinLength;len.style.maxWidth='7em';len.title='0 = kapalı; kullanıcı uyarı sınırı, yönetmelik değeri değildir.';
 len.onchange=()=>{geoReviewMinLength=Number.isFinite(len.valueAsNumber)?Math.max(0,len.valueAsNumber):0;report()};
 const manual=data.issues.filter(x=>x.kind==='manual'),auto=data.issues.filter(x=>x.kind==='auto'),info=data.issues.filter(x=>x.kind==='info');
 let summary=make('p',(data.complete?'Geometrik tarama tamamlandı':'Tarama eksik; aşağıdaki uyarıları inceleyin')+' · '+data.floorIndices.length+' kat · '+data.count+' eleman · '+manual.length+' elle inceleme · '+auto.length+' ad düzeltme',r);summary.id='geoReviewSummary';
 make('p','Yaklaşık geometrik beton hacmi: '+(data.volume/1e6).toFixed(2)+' m³. Döşeme-kiriş/perde çakışmaları ve boşluklar net alanda düşülür; diğer birleşimler düşülmemiştir.' ,r);
 make('p','Bu ön kontrol, deprem, dayanım, donatı, zemin, yük aktarımı veya yönetmelik uygunluk onayı değildir. Asgari boy kullanıcı uyarısıdır. Otomatik işlem yalnız boş/tekrarlanan eleman adlarını değiştirir; konum, kesit, kot, kimlik ve mesnetlere dokunmaz.',r);
 if(data.labels.entries.length){
  const preview=make('div',undefined,r);preview.className='reviewItem';preview.id='geoRepairPreview';preview.hidden=true;
  const show=button('Ad düzeltmesini önizle ('+data.labels.entries.length+')',()=>{preview.hidden=!preview.hidden;show.textContent=(preview.hidden?'Ad düzeltmesini önizle':'Önizlemeyi kapat')+' ('+data.labels.entries.length+')'},r);
  // Insert the toggle before preview.
  r.insertBefore(show,preview);
  make('strong','Önerilen ad değişiklikleri · tek geri alma işlemi',preview);
  for(let item of data.labels.entries)make('p',M.floors[item.floor].name+' / '+M.floors[item.floor].e[item.sourceIndex].type+': '+(String(item.from??'').trim()||'(boş)')+' → '+item.to,preview);
  let apply=button('Ad değişikliklerini uygula ('+data.labels.entries.length+')',()=>{
   if(M!==model||activeId!==project||(geoReviewScope==='active'&&fi!==activeFloor)||data.labels.snapshot!==JSON.stringify(M))return msg('Model veya kat değişti. Kontrolü yeniden çalıştırın.');
   let before=clone(M);
   if(!geometryApplyLabelPlan(M,data.labels))return msg('Önizleme artık geçerli değil; kontrolü yeniden çalıştırın.');
   // Metadata-only transaction. Do not invoke remeshing or geometric normalization.
   try{render()}catch(err){M=before;render();return msg('Ad düzeltmesi uygulanamadı; model geri alındı.')}
   history.push(before);if(history.length>80)history.shift();store();setup();
   window.Kutuk.record('geometri_ad_duzeltmesi',{count:data.labels.entries.length},true);msg(data.labels.entries.length+' eleman adı düzeltildi. Geri al ile tersine çevirebilirsiniz.');
  },preview);apply.id='geoRepairApply';
 }
 choice(r,'geoReviewFilter','Göster',[['all','Tümü'],['manual','Elle inceleme ('+manual.length+')'],['auto','Ad düzeltmesi ('+auto.length+')'],['info','Bilgi ('+info.length+')']],geoReviewFilter,v=>{geoReviewFilter=v;report()});
 if(!manual.length&&!auto.length&&data.complete&&data.count)make('p','Çalıştırılan geometrik kontrollerde ek hata/inceleme uyarısı bulunmadı; mühendislik uygunluğu denetlenmedi.',r);
 for(let item of data.issues.filter(x=>geoReviewFilter==='all'||geoReviewFilter===x.kind)){
  let card=make('div',undefined,r);card.className='reviewItem';card.dataset.geometryIssue=item.code;card.dataset.geometryKind=item.kind;
  make('strong',(item.kind==='auto'?'Otomatik ad düzeltme':item.kind==='info'?'Bilgi':item.severity==='blocker'?'Öncelikli inceleme':'Elle inceleme')+' · '+(geoIssueNames[item.code]||AM_ISSUE_LABELS[item.code]||item.code),card);
  if(item.floor!==null)make('p',M.floors[item.floor].name+' / '+(item.name||'(adsız)')+' · '+item.type,card);
  make('p',item.text,card);
  if(item.selectable){
   let row=make('div',undefined,card);row.className='reviewActions';
   let valid=()=>M===model&&activeId===project&&data.labels.snapshot===JSON.stringify(M);
   let b=button('3B göster',()=>valid()?focus3D(item,'report',item.severity,item.text):msg('Model değişti; kontrolü yeniden açın.'),row);b.className='focus3';
   button('Planda göster',()=>valid()?amJump(item):msg('Model değişti; kontrolü yeniden açın.'),row);
  }
 }
}
