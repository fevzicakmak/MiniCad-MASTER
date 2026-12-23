// Guided DATA ENTRY only. A reviewed step is NOT a code-compliance approval.
const ENG_SEQUENCE_ORDER=['identity','soil','hazard','building','material','floors','system','boundary'];
const ENG_SEQUENCE_HELP={
 identity:'Önce projenin kimliği ve zemin raporu referansı belirlenir.',
 soil:'Kimlik ve zemin raporu dayanağı girilmeden yerel zemin verileri açılmaz. Sınıf ve değerler rapordan alınır.',
 hazard:'Zemin sınıfı ve rapor verileri girildikten sonra doğrulanmış konum ve TDTH verilerini girin; spektrum burada otomatik atanmaz.',
 building:'Konum, zemin ve deprem verilerinden sonra kullanım amacı ve BKS beyan edilir.',
 material:'Bina kullanımı belirlendikten sonra malzeme kaynağını ve sınıfları girin.',
 floors:'Proje malzemesi, gerçek kat düzeni, kat bazlı yük ve yük kaynağı birlikte gözden geçirilir.',
 system:'Kat düzeni ve yük girdileri belirlendikten sonra taşıyıcı sistem seçimi gerekçelendirilir.',
 boundary:'Sistem, mesnet ve kat diyaframı kararları ayrı ayrı kaynaklandırılır.'
};
function engSequenceCanonical(v){
 if(v===undefined)return 'null';
 if(v===null||typeof v!=='object')return JSON.stringify(v);
 if(Array.isArray(v))return '['+v.map(engSequenceCanonical).join(',')+']';
 return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+engSequenceCanonical(v[k])).join(',')+'}';
}
function engSequencePayload(m,s,e){
 let pick=(obj,fields)=>fields.map(f=>[f.key,obj?.[f.key]??null]);
 let values=s.path==='floors'?m.floors.map(f=>pick(f.design,s.fields)):pick(e[s.path],s.fields);
 let data={values};
 if(s.path==='identity')data.title=m.title??null;
 if(s.path==='hazard')data.levels=s.levels.map(lv=>[lv,pick(e.hazard.levels[lv],engLevelSpecs())]);
 if(s.path==='floors')data.stories={datum:m.datum??0,floors:m.floors.map(f=>[f.name,f.h,!!f.ground])};
 if(s.path==='system'){
  // Any change to the actual structural model makes the recorded system choice
  // worth reviewing again. Its original input fields remain saved.
  data.geometry={x:m.x,y:m.y,oblique:m.oblique??[],outline:m.outline??null,baseAxisKeys:m.baseAxisKeys??null,
    floors:m.floors.map(f=>({name:f.name,h:f.h,axisKeys:f.axisKeys??null,e:f.e}))};
 }
 if(s.path==='boundary')data.diaphragms=m.floors.map(f=>[f.name,f.design?.diaphragm??null,f.design?.diaphragmSource??null]);
 return data;
}
function engSequenceState(m=M){
 let e=engData(m),specs=engSpecs(m),missing=engMissing(m);
 let rec=e.inputSequence,readable=rec===undefined||(engObject(rec)&&rec.version===1&&engObject(rec.reviewed));
 let past=readable&&rec?.reviewed?rec.reviewed:{},prior=null,firstPending=8;
 let stages=ENG_SEQUENCE_ORDER.map((path,index)=>{
  let specIndex=specs.findIndex(t=>t.path===path);
  if(specIndex<0)throw Error('Girdi sırası mevcut veri şemasıyla uyumsuz: '+path);
  let spec=specs[specIndex],absent=missing[specIndex],signature=hash65a(engSequenceCanonical({version:1,path,prior,data:engSequencePayload(m,spec,e)}));
  prior=signature;
  let locked=firstPending!==8,reviewed=past[path]===signature,complete=!locked&&!absent.length&&reviewed;
  if(!complete&&firstPending===8)firstPending=index;
  return {path,index,specIndex,title:spec.title,missing:absent,signature,locked,complete,
    status:locked?'locked':absent.length?'missing':reviewed?'reviewed':past[path]?'stale':'review'};
 });
 return {stages,firstPending,completed:stages.filter(x=>x.complete).length,readable,complete:firstPending===8};
}
function engSequenceConfirm(m,index){
 let seq=engSequenceState(m),s=seq.stages[index];
 if(!seq.readable)throw Error('Kayıtlı girdi sırası şeması tanınmıyor; mevcut veriler korundu.');
 if(!s||s.locked)throw Error('Önce '+(seq.stages[seq.firstPending]?.title||'önceki adım')+' adımını kaydedip gözden geçirin.');
 if(s.missing.length)throw Error('Eksik veya geçersiz giriş: '+s.missing.join(', '));
 let e=engData(m);e.inputSequence={version:1,reviewed:{...(e.inputSequence?.reviewed||{}),[s.path]:s.signature}};
 return engSequenceState(m);
}
function engSequenceEditorToken(m){
 // Auto-save may stamp a revision while an editor is open. Ignore that stamp,
 // but reject a stale form after any substantive model or input change.
 let model=clone(m);if(model.engineering)delete model.engineering.revision;
 return hash65a(engSequenceCanonical(model));
}

function engineeringWizard(step){
 let e=engData(M),seq=engSequenceState(M);
 let requested=Number.isInteger(step)?step:seq.firstPending;
 step=requested===8?8:Math.max(0,Math.min(7,requested,seq.firstPending));
 managerMode='engineering';mgr.hidden=false;mgr.classList.add('engMode');mgr.replaceChildren();mgr.scrollTop=0;
 let specs=engSpecs(M),sourceModel=M,sourceProject=activeId,sourceToken=engSequenceEditorToken(M);
 let shell=make('div',undefined,mgr);shell.className='engShell';
 let head=make('div',undefined,shell);head.className='engHead';
 make('h2','Proje ve analiz ayarları',head);
 let close=make('button','Kapat',head);close.onclick=()=>leave(()=>{mgr.hidden=true;mgr.classList.remove('engMode')});
 let stat=make('div',undefined,shell);stat.className='engAlert';stat.id='engSequenceStatus';stat.setAttribute('role','status');
 make('strong','ANALİZ KİLİTLİ · '+seq.completed+'/8 giriş adımı gözden geçirildi',stat);
 make('small','Girdileri sırayla kaydedin. Tamamlanmış veri, yönetmelik uygunluğu veya mühendis onayı değildir. Kesin hesap ve tasarım kilidi kaldırılmaz.',stat);
 if(!seq.readable)make('p','Kayıtlı girdi sırası şeması tanınmıyor. Mevcut veriler korunur; bu kayıtla ilerleme kilitlidir.',stat);
 if(requested!==step)make('p','İstenen adım kilitli: önce '+seq.stages[seq.firstPending].title+' adımını tamamlayın.',stat);
 if(seq.firstPending<8)make('p','Sıradaki adım: '+seq.stages[seq.firstPending].title+'. Önceki adımlarda değişiklik yapılırsa bağlı adımları yeniden gözden geçirin.',stat);
 else make('p','Tüm veri giriş adımları gözden geçirildi. Yönetmelik ve kesin tasarım güvenlik kilitleri devam ediyor.',stat);
 let progress=make('div',undefined,stat);progress.className='engProgress';
 let fill=make('div',undefined,progress);fill.style.width=seq.completed/8*100+'%';
 let lock=make('button','Analizi başlat — kilitli',stat);lock.id='engAnalyze';lock.disabled=true;
 let tabs=make('div',undefined,shell);tabs.className='engTabs';tabs.id='engSequenceTabs';
 let form=make('div',undefined,shell);form.id='engForm';let dirty=false,bindings=[],refreshDraft=()=>{};
 function leave(fn){if(!dirty||confirm('Kaydedilmemiş proje girdileri var. Değişiklikler atılsın mı?'))fn()}
 function button(label,fn,parent=shell){let b=make('button',label,parent);b.type='button';b.onclick=fn;return b}
 const labels={reviewed:'Gözden geçirildi',missing:'Eksik',review:'Gözden geçir',stale:'Yeniden gözden geçir',locked:'Kilitli'};
 seq.stages.forEach((s,i)=>{
  let b=button((i+1)+'. '+s.title+' · '+labels[s.status],()=>leave(()=>engineeringWizard(i)),tabs);
  b.dataset.engStep=s.path;b.disabled=s.locked;b.classList.toggle('active',step===i);
  if(s.locked)b.title='Önce '+seq.stages[seq.firstPending].title+' adımını tamamlayın.';
  if(step===i)b.setAttribute('aria-current','step');
 });
 button('Kaynaklar ve analiz durumu',()=>leave(()=>engineeringWizard(8)),tabs).classList.toggle('active',step===8);
 function field(obj,s,key){
  let l=make('label',undefined,form);l.className='engField';
  make('span',s.label+(s.unit?' ('+s.unit+')':'')+(s.required===false?' · isteğe bağlı':''),l);
  let a=make(s.type==='select'?'select':'input',undefined,l);a.id='eng-'+key+'-'+s.key;a.setAttribute('aria-label',s.label);
  if(s.type==='select'){a.add(new Option('Seçiniz',''));for(let v of s.options)a.add(new Option(v,v))}
  else{a.type=s.type;if(s.type==='number'){a.step='any';if(s.min!==undefined)a.min=String(s.min);if(s.max!==undefined)a.max=String(s.max);a.inputMode='decimal'}else if(s.type==='text')a.maxLength=500}
  a.value=obj?.[s.key]??'';a.oninput=a.onchange=()=>{dirty=true;refreshDraft()};bindings.push({a,s,obj,key});return a
 }
 function group(title,obj,fields,key){make('h3',title,form);for(let s of fields)field(obj,s,key)}
 let err=make('p','',shell);err.className='engError';err.setAttribute('role','alert');
 if(step===8){
  let gate=engAnalysisGate();
  make('h3','Analiz ön koşulları',form);button('Analitik ön modeli incele',amPanel,form);
  make('p','Model revizyonu: '+(gate.revision||'Henüz kaydedilmedi'),form);
  make('p','Eksik giriş: '+gate.missing.length+' · Gözden geçirilmiş giriş adımı: '+seq.completed+'/8 · Kesin sonuç: hesaplanmadı',form);
  if(seq.firstPending<8)button('Sıradaki giriş adımını aç — '+seq.stages[seq.firstPending].title,()=>engineeringWizard(seq.firstPending),form);
  for(let s of seq.stages.filter(x=>!x.complete))make('p','• '+s.title+': '+labels[s.status],form);
  for(let v of gate.blockers)make('p','• '+v,form);
  make('h3','Standart kayıt defteri · 0 doğrulanmış kural',form);
  for(let s of engRegistry()){
   let a=make('div',undefined,form);a.className='engReg';make('strong',s.name+' — '+s.scope,a);make('small','Baskı / tadil / madde: doğrulanmadı · hesapta kullanılamaz',a);
   if(s.url){let link=make('a','Resmî yayın sayfası',a);link.href=s.url;link.target='_blank';link.rel='noopener noreferrer'}
  }
  make('h3','Kapsam dışı',form);for(let t of ['Çelik','Ahşap','Yığma','Prefabrik','Mevcut bina performans analizi'])button(t+' — Bu sürümde yok',()=>{},form).disabled=true;
  make('p','Bu hesap, mühendis kontrolü ve onayı olmadan ruhsat ve uygulama için kullanılamaz.',form);return
 }
 let stage=seq.stages[step],t=specs[stage.specIndex];
 make('h3',(step+1)+' / 8 · '+t.title,form);make('p',ENG_SEQUENCE_HELP[t.path],form);
 if(stage.status==='stale')make('p','Önceki bir veri veya geometri değişti. Kayıtlı değerler silinmedi; kaynakları kontrol edip adımı yeniden gözden geçirin.',form);
 if(t.note)make('p',t.note,form);
 if(t.path==='identity'){make('p','Proje adı: '+projectTitle(),form);button('Proje adını / kotunu düzenle',()=>leave(()=>manager('project')),form)}
 let draft=clone(e),floorDraft=M.floors.map(f=>clone(f.design||{}));
 if(t.path==='floors'){
  M.floors.forEach((f,i)=>{make('p',f.name+' · H '+f.h+' cm · taban kotu '+engUnits(floorBase(i),'cm','m').toFixed(2)+' m',form);group('Kat bilgileri',floorDraft[i],t.fields,'floor'+i)});
  button('Kat yüksekliği / kat ekle',()=>leave(()=>manager('kat')),form)
 }else{
  group('Girişler',draft[t.path],t.fields,t.path);
  if(t.path==='hazard')for(let lv of t.levels){draft.hazard.levels[lv]??={};group(lv+' · TDTH verisi',draft.hazard.levels[lv],engLevelSpecs(),lv)}
  if(t.path==='boundary')M.floors.forEach((f,i)=>{
   group(f.name,floorDraft[i],[{key:'diaphragm',label:'Diyafram kabulü',type:'select',options:['Rijit','Yarı rijit','Tanımsız / yok']},{key:'diaphragmSource',label:'Diyafram dayanağı',type:'text'}],'diaphragm'+i);
   if(f.e.some(x=>x.type==='Döşeme'&&holes(x).length))make('p','Döşeme boşluğu var. Diyafram süreksizliği kontrolü henüz hesaplanmadı.',form)
  })
 }
 let missingNotice=make('p','',shell);missingNotice.id='engSequenceMissing';missingNotice.setAttribute('role','status');
 function candidate(){return {...M,engineering:draft,floors:M.floors.map((f,i)=>({...f,design:floorDraft[i]}))}}
 function readDraft(){
  let firstInvalid=null;
  for(let {a,s,obj} of bindings){
   let raw=a.value.trim(),v=raw===''?null:s.type==='number'?Number(raw):raw;
   if(a.validity.badInput||(v!==null&&!engValid(v,s))){if(!firstInvalid)firstInvalid={a,s};continue}
   if(v===null)delete obj[s.key];else obj[s.key]=v
  }
  return firstInvalid
 }
 function commit(advance){
  err.textContent='';
  if(M!==sourceModel||activeId!==sourceProject||engSequenceEditorToken(M)!==sourceToken){err.textContent='Aktif proje veya model değişti. Girdi formunu yeniden açın.';return}
  let bad=readDraft();
  if(bad){err.textContent=bad.s.label+': geçerli değer girin. Birim ve giriş aralığını kontrol edin.';bad.a.focus();return}
  try{
   let nextModel=candidate();
   if(advance)engSequenceConfirm(nextModel,step);
   let before=JSON.stringify([e,M.floors.map(f=>f.design||{})]),after=JSON.stringify([draft,floorDraft]);
   if(before!==after){
    if(!change(()=>{M.engineering=draft;M.floors.forEach((f,i)=>{if(Object.keys(floorDraft[i]).length)f.design=floorDraft[i];else delete f.design})})){
     err.textContent='Veri kaydedilemedi; önce model sorununu kontrol edin.';return
    }
   }
   dirty=false;engineeringWizard(advance?step+1:step);
   if(saveError)msg('Cihaz kaydı başarısız. Projeyi JSON olarak yedekleyin.');
   else msg(advance?'Girdi adımı gözden geçirildi; kesin analiz kilitli.':'Taslak girişler kaydedildi. İlerlemek için adımı gözden geçirin.')
  }catch(error){err.textContent=error.message}
 }
 let actions=make('div',undefined,shell);actions.className='engActions';
 if(step>0)button('Önceki',()=>leave(()=>engineeringWizard(step-1)),actions);
 button('Taslağı kaydet',()=>commit(false),actions);
 let next=button('Kaydet ve ilerle',()=>commit(true),actions);next.className='active';next.id='engSequenceNext';
 refreshDraft=()=>{
  const bad=readDraft();
  const missing=engMissing(candidate())[stage.specIndex];
  next.disabled=!seq.readable||!!bad||missing.length>0;
  missingNotice.textContent=bad?bad.s.label+': geçersiz değer.':missing.length?'İlerleme kilitli · eksik: '+missing.join(' · '):!seq.readable?'Girdi sırası kaydı tanınmıyor.':'Gerekli alanlar dolu. Dayanakları kontrol edip Kaydet ve ilerle ile bu veri adımını gözden geçirin.'
 };
 refreshDraft();
 make('small','Taslak verileri kaydedebilirsiniz; eksik adım tamamlanmadan bağlı adımlar kilitli kalır. Girdi doğruluğu kullanıcı sorumluluğundadır.',shell)
}
