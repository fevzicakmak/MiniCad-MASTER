"""Approved MiniCad modelling shell, applied before Worker slices are calculated.
The input is the existing reviewed engine; only UI markup and UI handlers change.
"""
def apply_ui_layout(html):
    def swap(old, new):
        nonlocal html
        assert html.count(old)==1, f'Unexpected UI anchor: {old[:90]} ({html.count(old)})'
        html=html.replace(old,new,1)
    css="""/* MiniCad — approved responsive modelling layout */
body{background:#101923;color:#e9f0f6}
header{order:0;display:flex;flex-wrap:wrap;overflow:visible;padding:max(8px,env(safe-area-inset-top)) 10px 8px;gap:7px;background:#1b2a39;border-bottom:1px solid #314352;position:relative;z-index:9}
#brand{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:1px}
#brand b{font-size:20px;line-height:1.15;letter-spacing:.2px;color:#eef5fa;margin:0}
#projectTitle{font-size:11px;color:#a4b8c6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
header>button{font-size:13px;min-height:40px;padding:8px 12px;background:#263a4a}
#workspaceBar{order:1;display:flex;flex-direction:column;background:#172532;flex-shrink:0;min-width:0}#floorBar{display:flex;gap:7px;align-items:stretch;min-width:0;padding:5px 10px}
#floorWrap{display:flex;flex-direction:column;flex:1 1 0;min-width:0;gap:2px;padding:4px 8px;border:1px solid #3c5264;border-radius:8px;background:#263a4a}
#floorWrap small{font-size:10px;color:#9eb7c6}
#floor{border:0;background:transparent;padding:2px 0;font-size:13px;font-weight:600;min-width:0;width:100%}
#addfloor{flex:0 0 36%;min-width:110px;font-size:13px}
#analysisActions{position:absolute;right:10px;top:49px;z-index:25;min-width:190px;max-width:calc(100vw - 20px);background:#203448;border:1px solid #4d687d;border-radius:10px;padding:7px;box-shadow:0 8px 24px #0008;display:grid;gap:5px}
#analysisActions[hidden]{display:none}#analysisActions button{text-align:left;min-height:40px;font-size:13px;white-space:normal}
#views{order:1;padding:5px 10px;gap:5px;background:#172532;overflow:visible}
#views button{min-width:0;padding:8px 5px;min-height:39px;font-size:12px;flex:1 1 0}
#views #fit,#views #undo{flex:0 0 44px;font-size:17px;line-height:1}
#sceneControls{order:2}
#drawingArea{order:3;display:flex;flex:1;flex-direction:column;min-height:0;min-width:0}
#modelArea{flex:1;display:flex;flex-direction:column;min-height:0;min-width:0}
#status{background:#1b2a39;font-size:12px;line-height:1.35;min-height:24px;max-height:46px;overflow:auto;padding:5px 10px}
#propertyArea{background:#1b2a39;border-top:1px solid #314352;min-width:0;flex-shrink:0}
#propertyTitle{color:#9ee2d2;font-size:12px;font-weight:600;padding:6px 10px 2px}
#panel{background:transparent;padding:5px 10px;min-height:34px;gap:6px;align-items:flex-end;overflow-x:auto;scrollbar-width:thin}
#panel label{font-size:11px;color:#adc5d3;display:inline-flex;flex-direction:column;align-items:flex-start;gap:3px}
#panel label[hidden]{display:none}#panel input,#panel select{font-size:16px;height:44px;min-height:44px;padding:5px 6px;background:#273a4c;width:68px;border-radius:6px}
#panel #offset,#panel #axisMove,#panel #grid{width:68px}
#panel select{width:132px;max-width:150px}#panel button{font-size:12px;height:44px;min-height:44px;min-width:44px;padding:6px 8px;flex:0 0 auto;white-space:nowrap}
#panel button[hidden]{display:none}
#tools{order:4;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:5px 8px 6px;background:#1b2a39;border-top:1px solid #314352;overflow:visible;flex-shrink:0}
#tools button{min-width:0;height:48px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2px;border:1px solid transparent;background:transparent;color:#b9d2df;font-size:11px;padding:3px 1px;line-height:1.1}
#tools button svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
#tools button.active{background:#254d49;border-color:#65c9b4;color:#a5f1db;font-weight:600}
#tools button:focus-visible,button:focus-visible{outline:2px solid #80dcc6;outline-offset:1px}
footer{order:5;background:#14212d;padding:5px 10px max(5px,env(safe-area-inset-bottom));font-size:10px;min-height:24px;white-space:normal;gap:8px}
footer>span:first-child{font-size:10px;text-align:right;line-height:1.2;order:2}
#saveState{order:1;font-size:10px;white-space:nowrap}
#manager:has(.floorHead){position:fixed;inset:max(5px,env(safe-area-inset-top)) 5px max(5px,env(safe-area-inset-bottom));z-index:30;background:#121e2a;padding:12px;max-width:680px;margin:auto;border:1px solid #354b5c}
#manager .floorHead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
#manager .floorHead h2{font-size:20px;margin:0}#manager .floorHead small{display:block;color:#9eb7c6;margin-top:3px}
#manager .floorHead button{font-size:15px;min-width:42px;min-height:42px}
#manager .floorTabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:3px;border:1px solid #384e60;border-radius:8px;background:#1c2d3b;margin-bottom:12px}
#manager .floorTabs button{font-size:14px;min-height:40px;border:1px solid transparent;background:transparent}
#manager .floorTabs button.active{background:#254d49;border-color:#65c9b4;color:#a5f1db}
#manager .floorList{display:grid;gap:6px;margin-bottom:10px}
#manager .floorCard{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:10px;align-items:center;text-align:left;padding:11px;min-height:58px;background:#25394a;border:1px solid #3a5062}
#manager .floorCard.active{background:#224740;border-color:#65c9b4}
#manager .floorCard strong,#manager .floorCard small{display:block}
#manager .floorCard strong{font-size:14px;overflow-wrap:anywhere}
#manager .floorCard small{font-size:10px;color:#b3c6d2;margin-top:3px}
#manager .floorCard .floorMetric{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
#manager .floorControls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
#manager .floorControls button{min-height:40px;font-size:13px;padding:6px 3px}
#manager .floorFields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#manager .floorFields label{display:grid;gap:4px;min-width:0;font-size:12px;color:#b4cbd7}
#manager .floorFields label:first-child{grid-column:1/-1}
#manager .floorFields input{width:100%;min-width:0;font-size:16px;min-height:40px;background:#25394a}
#manager .floorFlags{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:8px 0}
#manager .floorFlags label{display:flex;align-items:center;gap:5px;min-height:35px}
#manager .floorFlags input{width:21px;height:21px;accent-color:#65d9bf}
#manager .floorReturn{width:100%;min-height:44px;background:#254d49;border-color:#65c9b4;color:#a5f1db;font-size:14px}
#manager .copyFlow{gap:8px}#manager .copyBox{background:#162635;padding:9px}#manager .copyBox h3{font-size:14px;color:#e9f0f6}#manager .copyBox small{font-size:12px}
#manager .copyBox .bar button{flex:1;min-height:38px;padding:4px;white-space:normal}
#manager .copyTypes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
#manager .copyCheck strong{font-size:13px;overflow-wrap:anywhere}
#manager .copySummary{background:#224740;border-color:#65c9b4}
@media(min-width:840px) and (min-height:510px){
header{padding:10px 14px}#brand b{font-size:23px}#workspaceBar{flex-direction:row;align-items:stretch;padding:4px 14px;gap:10px}#floorBar{flex:0 1 400px;padding:0;min-width:275px}#floorWrap{min-width:125px}#addfloor{flex:0 0 135px}#workspaceBar #views{flex:1;padding:0;justify-content:flex-start;align-items:center}#analysisActions{top:55px;right:14px}
#views{justify-content:flex-start;padding:6px 14px}#views button{max-width:130px;flex:0 1 100px}#views #fit,#views #undo{flex:0 0 52px;max-width:52px}
#tools{order:3;grid-template-columns:repeat(10,minmax(0,1fr));padding:8px 14px;gap:5px}
#tools button{height:62px;font-size:13px;gap:4px}#tools button svg{width:26px;height:26px}
#drawingArea{order:4;flex-direction:row}#propertyArea{flex:0 0 clamp(205px,24vw,300px);border-left:1px solid #314352;border-top:0;overflow:auto;scrollbar-width:thin}
#propertyTitle{padding:14px 12px 6px;font-size:15px}
#panel{display:flex;flex-wrap:wrap;overflow:visible;align-content:flex-start;align-items:flex-end;padding:8px 12px}
#panel label{flex:1 1 80px;min-width:0;font-size:12px}#panel input,#panel #offset,#panel #axisMove,#panel #grid{width:100%}
#panel select{max-width:100%;width:100%}#panel button{flex:1 1 auto;white-space:normal}
#panel .deleteSelected{flex:1 1 100%}
#manager:has(.floorHead){inset:14px 10px;max-width:720px}
}
@media(max-height:470px) and (max-width:839px){#tools button{height:36px;flex-direction:row}#tools button svg{width:17px;height:17px}#brand b{font-size:16px}#status{max-height:30px}}
@media(max-height:470px) and (min-width:650px){#tools{grid-template-columns:repeat(10,minmax(0,1fr))}#tools button{height:44px;flex-direction:column}#tools button svg{width:18px;height:18px}}
"""
    swap('</style>\n<header>',css+'</style>\n<header>')
    start=html.index('<header>')
    end=html.index('<div id="sceneControls"',start)
    html=html[:start]+'''<header><div id="brand"><b>MiniCad</b><span id="projectTitle">Yeni proje</span></div><button id="projectMenu">Proje</button><button id="analysisMenu" aria-expanded="false" aria-controls="analysisActions">Analiz</button><div id="analysisActions" hidden><button id="engOpen">Analiz ayarları</button><button id="amOpen">Analitik model</button><button id="controlOpen">Kontrol</button><button id="logOpen">Kütük</button></div></header><div id="workspaceBar"><div id="floorBar"><label id="floorWrap"><small>Aktif kat</small><select id="floor" aria-label="Aktif kat"></select></label><button id="addfloor">Kat yönetimi</button></div><nav id="views" aria-label="Görünüm"><button data-view="plan">Plan</button><button data-view="form" class="active">Kalıp</button><button data-view="3d">3B</button><button id="fit" title="Sığdır" aria-label="Sığdır">⛶</button><button id="undo" title="Geri al" aria-label="Geri al">↶</button></nav></div>'''+html[end:]
    swap('</div><main><canvas id="c">','</div><div id="drawingArea"><div id="modelArea"><main><canvas id="c">')
    swap('<div id="status"></div><nav id="tools"></nav><div id="panel"></div><footer><span>v0.61d • Ön modelleme • Statik analiz değildir</span><span id="saveState" role="status">Kayıt hazırlanıyor</span><button id="logOpen">Kütük</button><button id="save">Kaydet</button><button id="load">Aç</button><input type="file" id="file" accept=".json" hidden></footer>', '<div id="status"></div></div><section id="propertyArea" aria-label="Eleman özellikleri"><div id="propertyTitle">Eleman özellikleri</div><div id="panel"></div></section></div><nav id="tools" aria-label="Modelleme araçları"></nav><footer><span>Analiz doğrulaması gerekli</span><span id="saveState" role="status">Kayıt hazırlanıyor</span><input type="file" id="file" accept=".json" hidden></footer>')
    icons="""const toolIcons={'Seç':'<path d="m5 3 14 10-7 1-3 7z"/>','Aks':'<path d="M8 3v18M16 3v18M3 8h18M3 16h18" stroke-dasharray="3 2"/>','Kolon':'<path d="m8 5 7-2 4 3v14l-7 2-4-3z M8 5l4 3 7-2M12 8v14"/>','Kiriş':'<path d="m3 10 14-7 4 3v8L7 21l-4-3z M3 10l4 3 14-7M7 13v8"/>','Perde':'<path d="m3 9 15-6 3 2v14L6 23l-3-2z M3 9l3 2 15-6M6 11v12"/>','Döşeme':'<path d="m2 12 13-8 7 5-13 8z M2 12v4l7 5 13-8V9M9 17v4"/>','Boşluk':'<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M8 8l8 8M16 8l-8 8"/>','Çıkma':'<path d="M3 4h10v16H3zM13 9h8v8h-8M16 9v8M19 9v8"/>','Temel':'<path d="M9 3h6v9H9zM6 12h12l3 7H3z M3 19v2h18v-2"/>','Parapet':'<path d="M3 7h18v4H3zM3 18h18v3H3zM5 11v7M12 11v7M19 11v7"/>'};function toolIcon(n){let i=document.createElementNS('http://www.w3.org/2000/svg','svg');i.setAttribute('viewBox','0 0 24 24');i.setAttribute('aria-hidden','true');i.innerHTML=toolIcons[n];return i}"""
    swap("const names=['Seç','Aks','Kolon','Kiriş','Döşeme','Boşluk','Perde','Temel','Parapet','Sil','Kontrol'];","const names=['Seç','Aks','Kolon','Kiriş','Perde','Döşeme','Boşluk','Çıkma','Temel','Parapet'];"+icons)
    swap("let b=document.createElement('button');b.textContent=n;b.className=n===tool?'active':'';b.onclick=()=>{clearReviewFocus();tool=n;", "let b=document.createElement('button');b.append(toolIcon(n),document.createTextNode(n));b.className=n===tool?'active':'';b.setAttribute('aria-pressed',String(n===tool));b.onclick=()=>{clearReviewFocus();tool=n;")
    swap("if(n==='Kontrol')report();else $('report').hidden=true","$('report').hidden=true")
    swap("let p=$('panel');p.innerHTML='';function field","let p=$('panel');p.innerHTML='';let picked=F().e.find(e=>e.id===selected);$('propertyTitle').textContent=picked?picked.type+' · '+picked.name:tool==='Seç'?'Eleman özellikleri':tool;function field")
    swap("btn('Boşluk',()=>{tool='Boşluk';holeState=null;setup()});deleteButton(btn,e);","deleteButton(btn,e);")
    swap('function deleteButton(btn,e){let b=btn("Sil",()=>deleteElement(F().e.find(q=>q.id===selected)));b.className="deleteSelected";b.disabled=!e;b.setAttribute("aria-label","Seçili elemanı sil");return b}', 'function deleteButton(btn,e){let b=btn("Seçili elemanı sil",()=>deleteElement(F().e.find(q=>q.id===selected)));b.className="deleteSelected";b.disabled=!e;b.hidden=!e;b.setAttribute("aria-label","Seçili elemanı sil");return b}')
    swap("else msg('Seçim veya silme için elemanın üzerine dokunun.');","else msg('Elemanı seçmek veya düzenlemek için üzerine dokunun.');")
    swap("if(['Seç','Sil'].includes(tool)){","if(tool==='Seç'){")
    swap("let del=tool==='Sil';tool='Boşluk';resetHoleScope();holeSelect(hh.e,hh.h);if(del)holeDelete();return","tool='Boşluk';resetHoleScope();holeSelect(hh.e,hh.h);return")
    swap("if(tool==='Sil'){selected=e.id;deleteElement(e);return}","")
    swap("let del=btn('Sil',holeDelete);","let del=btn('Boşluğu sil',holeDelete);")
    swap("if(b)b.disabled=!axisSel||!!outlineDraft||!!obDraft","if(b){b.disabled=!axisSel||!!outlineDraft||!!obDraft;b.hidden=b.disabled}")
    # Retire obsolete, overridden prompt handlers, not their validated replacement flows.
    i=html.index("$('addfloor').onclick=()=>{")
    j=html.index("$('fit').onclick=fit",i)
    html=html[:i]+html[j:]
    swap("$('addfloor').onclick=()=>manager('kat');$('copy').onclick=()=>manager('copy');$('projectMenu').onclick=()=>manager('project');","$('addfloor').onclick=()=>manager('kat');")
    swap("$('projectMenu').onclick=projectLibrary;$('save').onclick=()=>{if(saveProject('manual'))msg('Proje kaydedildi.')};$('load').onclick=projectLibrary;","$('projectMenu').onclick=projectLibrary;")
    swap("button('JSON yedekle',()=>$('save').click(),mgr);button('JSON aç',()=>$('load').click(),mgr);","button('JSON yedekle',exportProject,mgr);button('JSON aç',()=>$('file').click(),mgr);")
    swap("button('Analiz ayarları',()=>engineeringWizard(),mgr);","")
    swap("button('Model kontrolü',()=>{mgr.hidden=true;report()},mgr);","")
    swap("btn('Analiz ayarları',()=>engineeringWizard());","")
    swap("if(mode==='project'){for(let b of mgr.querySelectorAll('button')){if(b.textContent==='JSON yedekle')b.onclick=exportProject;if(b.textContent==='JSON aç')b.onclick=()=>$('file').click()}}","")
    swap("function projectLibrary(){managerMode='library';mgr.hidden=false;","function projectLibrary(){managerMode='library';mgr.classList.remove('engMode');mgr.hidden=false;")
    swap("$('projectMenu').textContent='Proje · '+model.title;","$('projectTitle').textContent=model.title;")
    swap("$('projectMenu').textContent='Proje · '+projectTitle();","$('projectTitle').textContent=projectTitle();")
    swap("button('Kapat',()=>mgr.hidden=true);button('Kat ayarları',()=>manager('kat'));button('Kat kopyala',()=>manager('copy'));button('Proje ayarları',()=>manager('project'));","""if(mode==='kat'||mode==='copy'){bar.className='floorHead';let title=make('div',undefined,bar);make('h2','Kat yönetimi',title);make('small',projectTitle(),title);let close=button('×',()=>mgr.hidden=true);close.setAttribute('aria-label','Kapat');let tabs=make('div',undefined,mgr);tabs.className='floorTabs';for(let [key,label] of [['kat','Katlar'],['copy','Kat kopyala']]){let t=button(label,()=>manager(key),tabs);t.classList.toggle('active',mode===key);t.setAttribute('aria-pressed',String(mode===key))}}else{button('Kapat',()=>mgr.hidden=true);button('Proje menüsüne dön',projectLibrary)}""")
    # Preserve the existing floor-copy implementation (including dependency checks).
    for old,new in [('1 · Kaynak kat — nereden?','Kaynak kat'),('2 · Hedef katlar — nereye?','Hedef katlar'),('3 · Kopyalanacak elemanlar','Kopyalanacak elemanlar'),('4 · Hedefteki mevcut elemanlar','Hedefteki mevcut elemanlar'),('Önce Kat ayarları bölümünden yeni kat ekleyin.','Önce Katlar bölümünden yeni kat ekleyin.'),('Kopyala · ','Katları kopyala · ')]:
        swap(old,new)
    swap("for(let t of kinds)check(c,t,counts[t]+' adet kaynakta',chosen.has(t)&&counts[t]>0,counts[t]===0,v=>{v?chosen.add(t):chosen.delete(t);drawCopy()});","let types=make('div',undefined,c);types.className='copyTypes';for(let t of ['Akslar','Kolon','Kiriş','Perde','Döşeme','Temel','Parapet'])check(types,t,counts[t]+' adet kaynakta',chosen.has(t)&&counts[t]>0,counts[t]===0,v=>{v?chosen.add(t):chosen.delete(t);drawCopy()});")
    swap("let e=section('Kopyalama özeti');","let e=section('Kopyalama özeti');e.classList.add('copySummary');")
    i=html.index("make('h3','Kat genel ayarları',mgr);")
    j=html.index("}$('addfloor').onclick=()=>manager('kat');",i)
    html=html[:i]+"""let top=make('div',undefined,mgr);top.className='bar';let count=make('strong',M.floors.length+' kat',top);count.style.marginRight='auto';button(structuralKot?'Statik kot · Tavan':'Mimari kot · Taban',()=>{structuralKot=!structuralKot;manager(mode)},top);let list=make('div',undefined,mgr);list.className='floorList';
M.floors.map((f,i)=>({f,i})).reverse().forEach(({f,i})=>{let card=button('',()=>{fi=i;selected=null;pending=null;axisSel=null;outlineDraft=null;obDraft=null;setup();manager(mode)},list);card.className='floorCard'+(i===fi?' active':'');card.setAttribute('aria-pressed',String(i===fi));let name=make('div',undefined,card);make('strong',f.name,name);make('small',i===fi?'Aktif':f.ground?'Zemin':'Kat',name);let z=make('div',undefined,card);z.className='floorMetric';make('strong',fmtZ(floorBase(i)+(structuralKot?f.h:0))+' m',z);make('small',structuralKot?'Tavan kotu':'Taban kotu',z);let h=make('div',undefined,card);h.className='floorMetric';make('strong',f.h+' cm',h);make('small','Yükseklik',h)});
let controls=make('div',undefined,mgr);controls.className='floorControls';function add(delta){update(()=>{let i=fi+(delta>0?1:0),g=baseIndex(),n={name:delta<0&&fi<=g?'Bodrum kat':'Yeni kat',h:F().h,e:[],llf:.3,index:'',rigidX:false,rigidY:false};M.floors.splice(i,0,n);fi=i;selected=null;pending=null;axisSel=null;outlineDraft=null;obDraft=null})}button('Üste ekle',()=>add(1),controls);button('Alta ekle',()=>add(-1),controls);let del=button('Katı sil',deleteFloor,controls);del.className='deleteSelected';del.disabled=!!F().ground;
let f=F();make('h3',f.name+' özellikleri',mgr);let fields=make('div',undefined,mgr);fields.className='floorFields';function labelled(p,t,v,fn,type='number'){let l=make('label',t,p);return field(l,v,fn,type)}labelled(fields,'Kat adı',f.name,v=>{if(v.trim())update(()=>f.name=v)},'text');let height=labelled(fields,'Yükseklik (cm)',f.h,v=>{if(+v>0&&+v<=2000)update(()=>f.h=+v)});height.min='1';height.max='2000';labelled(fields,'İndis',f.index??(fi-baseIndex()||'Z'),v=>update(()=>f.index=v),'text');let llf=labelled(fields,'HYK',f.llf??.3,v=>{if(+v>=0&&+v<=1)update(()=>f.llf=+v)});llf.min='0';llf.max='1';llf.step='0.01';make('h3','Kat niteliği',mgr);let flags=make('div',undefined,mgr);flags.className='floorFlags';for(let [k,t] of [['rigidX','Rijit X'],['rigidY','Rijit Y'],['machine','Makine katı'],['roof','Çatı katı']])labelled(flags,t,f[k],v=>update(()=>f[k]=v),'checkbox');make('p','Kat yüksekliği değişince kotlar otomatik hesaplanır. HYK ve rijitlik alanları şimdilik yalnızca proje verisidir.',mgr);let back=button('Çizime dön',()=>mgr.hidden=true,mgr);back.className='floorReturn'"""+html[j:]
    # Menu closes on action, on outside click and on Escape. Keep all existing entry IDs.
    swap("$('engOpen').onclick=()=>engineeringWizard();","""$('engOpen').onclick=()=>engineeringWizard();
function setAnalysisMenu(open){$('analysisActions').hidden=!open;$('analysisMenu').setAttribute('aria-expanded',String(open))}
$('analysisMenu').onclick=()=>setAnalysisMenu($('analysisActions').hidden);
$('controlOpen').onclick=()=>{mgr.hidden=true;report()};
document.addEventListener('click',e=>{if(e.target.closest('#analysisActions button')||!e.target.closest('#analysisActions,#analysisMenu'))setAnalysisMenu(false)},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('analysisActions').hidden){setAnalysisMenu(false);$('analysisMenu').focus()}});""")
    return html
