"""Keep project identity and view per tab and prevent stale library writes."""
from pathlib import Path

def apply_project_scope(s):
    def replace(old,new):
        nonlocal s
        if s.count(old)!=1:raise ValueError('Project scope anchor: '+old[:110])
        s=s.replace(old,new,1)
    def region(a,b,new):
        nonlocal s
        i=s.index(a);j=s.index(b,i)
        s=s[:i]+new+'\n'+s[j:]
    replace("let library={version:1,active:null,projects:[]},activeId=null,saveError=false,lastSaved='',lastModel='',recoveryLocked=false,recoveryRaw={},startupWarning='';",
            """let library={version:1,active:null,projects:[]},activeId=null,saveError=false,lastSaved='',lastModel='',recoveryLocked=false,recoveryRaw={},startupWarning='';
let projectEpoch=0,projectBaseline=null,lastDiskRaw=null,projectOpenedExplicitly=false;
const PROJECT_TAB_KEY='statik-mini-active-project-tab-v1';
function projectScopeToken(){return {id:activeId,epoch:projectEpoch}}
function scopeStillCurrent(t){return t?.id===activeId&&t.epoch===projectEpoch}
function projectTabRead(){try{const t=JSON.parse(sessionStorage.getItem(PROJECT_TAB_KEY)||'null');return t&&typeof t.id==='string'?t:null}catch(_){return null}}
function rememberProjectView(){if(!activeId)return;try{sessionStorage.setItem(PROJECT_TAB_KEY,JSON.stringify({id:activeId,fi,view,all3}))}catch(_){}}
function entryStamp(e){return e?JSON.stringify([e.id,e.updated,e.floor,e.name,e.model]):null}
function latestLibrary(){
 const raw=localStorage.getItem(LIBKEY);
 if(raw===null){if(lastDiskRaw!==null)throw Error('Cihazdaki proje kütüphanesi başka bir oturumda kaldırıldı.');return {raw,next:library}}
 if(raw===lastDiskRaw)return {raw,next:library};
 const d=JSON.parse(raw);
 if(d?.version!==1||!Array.isArray(d.projects)||d.projects.some(e=>!e||typeof e.id!=='string'||!e.id||!e.model||!Array.isArray(e.model.floors)||!e.model.floors.length)||new Set(d.projects.map(e=>e.id)).size!==d.projects.length)throw Error('Cihazdaki proje kütüphanesi geçersiz.');
 return {raw,next:d};
}
function projectWriteBlocked(message){saveError=true;saveIndicator('Kayıt durduruldu · Yedek al',true);window.Kutuk.record('PROJE_KAPSAM_ENGELI',{reason:message,activeProjectId:activeId},true);msg(message+' Proje menüsünden dosyaya yedekleyin.');return false}
""")
    region("function persistLibrary(next){","function blankProject(","""function persistLibrary(next,expectedRaw=lastDiskRaw){
 if(recoveryLocked){saveError=true;saveIndicator('Kurtarma modu · Dosyaya yedekle',true);return false}
 try{const current=localStorage.getItem(LIBKEY);if(current!==expectedRaw)return projectWriteBlocked('Başka bir oturum proje kütüphanesini değiştirdi.');
  const raw=JSON.stringify(next);localStorage.setItem(LIBKEY,raw);lastDiskRaw=localStorage.getItem(LIBKEY);library=next;saveError=false;return true
 }catch(e){saveError=true;saveIndicator('Kayıt başarısız · Yedek al',true);window.Kutuk.error('KAYIT_HATASI',{message:String(e),stack:e.stack});return false}
}
function saveProject(reason='auto'){
 if(!activeId)return false;
 try{
  const {raw,next:latest}=latestLibrary(),existing=latest.projects.find(p=>p.id===activeId);
  if(entryStamp(existing)!==projectBaseline)return projectWriteBlocked('Aynı proje başka bir oturumda değiştirildi veya silindi; eski oturum üzerine yazamaz.');
  engSyncRevision();const model=clone(M);model.title=projectTitle();const serial=JSON.stringify(model);
  if(!projectOpenedExplicitly&&existing&&serial===lastModel&&existing.floor===fi&&!saveError){rememberProjectView();saveIndicator('Kaydedildi '+lastSaved);return true}
  const entry={id:activeId,name:model.title,updated:Date.now(),floor:fi,model};
  const active=projectOpenedExplicitly||!latest.active?activeId:latest.active;
  const next={...latest,version:1,active,projects:[entry,...latest.projects.filter(p=>p.id!==activeId)]};
  if(!persistLibrary(next,raw))return false;
  projectBaseline=entryStamp(entry);projectOpenedExplicitly=false;lastModel=serial;lastSaved=new Date(entry.updated).toLocaleTimeString('tr-TR');saveIndicator('Kaydedildi '+lastSaved);$('projectTitle').textContent=model.title;rememberProjectView();return true
 }catch(e){return projectWriteBlocked(e.message||'Proje kaydedilemedi.')}
}
""")
    region("function activateProject(","function allowSwitch(","""function activateProject(model,id,floor=0){
 const old=activeId;projectEpoch++;clearReviewFocus();clearGesture();pointers.clear();
 M=clone(model);ensureFloorAxes(M);activeId=id;projectBaseline=entryStamp(library.projects.find(e=>e.id===id));projectOpenedExplicitly=true;
 fi=Math.max(0,Math.min(Number(floor)||0,M.floors.length-1));history=[];pending=null;selected=null;outlineDraft=null;obDraft=null;axisSel=null;slabDraft=[];holeState=null;extensionFirst2=null;lastModel='';mgr.hidden=true;$('report').hidden=true;
 view='form';document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===view));$('sceneControls').hidden=true;
 setup();fit();rememberProjectView();saveProject('manual');window.Kutuk.record('proje_acildi',{previousProjectId:old,activeProjectId:id,epoch:projectEpoch},true)
}""")
    replace("function projectLibrary(){managerMode='library';","function projectLibrary(){try{const q=latestLibrary();library=q.next;lastDiskRaw=q.raw}catch(e){projectWriteBlocked(e.message)}managerMode='library';")
    replace("if(!allowSwitch())return;activateProject(entry.model,entry.id,entry.floor);msg('Proje açıldı: '+entry.name)",
            "if(!allowSwitch())return;try{const q=latestLibrary(),current=q.next.projects.find(p=>p.id===entry.id);if(!current||entryStamp(current)!==entryStamp(entry)){msg('Proje bu sırada değişti; yeniden seçin.');return projectLibrary()}library=q.next;lastDiskRaw=q.raw;activateProject(current.model,current.id,current.floor);msg('Proje açıldı: '+current.name)}catch(e){projectWriteBlocked(e.message)}")
    # Delete uses fresh library / compare-and-check, never an old captured full library.
    replace("if(confirm(entry.name+' projesi cihazdan silinsin mi?')&&persistLibrary({...library,projects:library.projects.filter(p=>p.id!==entry.id)}))projectLibrary()",
            """if(!confirm(entry.name+' projesi cihazdan silinsin mi?'))return;try{const q=latestLibrary();if(entryStamp(q.next.projects.find(p=>p.id===entry.id))!==entryStamp(entry))return projectWriteBlocked('Silinecek proje bu sırada değişti.');if(persistLibrary({...q.next,projects:q.next.projects.filter(p=>p.id!==entry.id),active:q.next.active===entry.id?activeId:q.next.active},q.raw))projectLibrary()}catch(e){projectWriteBlocked(e.message)}""")
    replace("if(parsed.version!==1||!Array.isArray(parsed.projects))throw Error('Proje kütüphanesi biçimi geçersiz');","if(parsed.version!==1||!Array.isArray(parsed.projects)||parsed.projects.some(e=>!e||typeof e.id!=='string'||!e.id)||new Set(parsed.projects.map(e=>e.id)).size!==parsed.projects.length)throw Error('Proje kütüphanesi biçimi geçersiz');")
    # Preserve on-disk baseline before validateProject normalizes any older model.
    replace("for(let e of parsed.projects)validateProject(e.model);library=parsed;let e=library.projects.find(p=>p.id===library.active);if(e){M=clone(e.model);activeId=e.id;fi=Math.max(0,Math.min(Number(e.floor)||0,M.floors.length-1));lastModel=JSON.stringify(M);lastSaved=new Date(e.updated).toLocaleTimeString('tr-TR')}}",
            """for(let e of parsed.projects)validateProject(clone(e.model));library=parsed;lastDiskRaw=raw;const tab=projectTabRead();let e=library.projects.find(p=>p.id===(tab?.id||library.active));if(tab&&!e)throw Error('Bu sekmenin açık projesi artık kütüphanede yok; başka projeye geçiş yapılmadı.');if(e){M=validateProject(clone(e.model));activeId=e.id;projectBaseline=entryStamp(e);fi=Math.max(0,Math.min(Number(tab?.id===e.id?tab.fi:e.floor)||0,M.floors.length-1));if(tab?.id===e.id&&['plan','form','3d'].includes(tab.view)){view=tab.view;if(typeof tab.all3==='boolean')all3=tab.all3}lastModel=JSON.stringify(M);lastSaved=new Date(e.updated).toLocaleTimeString('tr-TR')}}""")
    replace("}else{let old=localStorage.getItem('statik-mini-v1');if(old)", "}else{if(projectTabRead())throw Error('Bu sekmenin proje kütüphanesi yok; başka projeye geçiş yapılmadı.');let old=localStorage.getItem('statik-mini-v1');if(old)")
    replace("all3=!all3;$('allFloors').textContent=all3?'Tüm katlar':'Aktif kat';render()", "all3=!all3;$('allFloors').textContent=all3?'Tüm katlar':'Aktif kat';render();rememberProjectView()")
    replace("if(!activeId)activeId=newId();M.title=projectTitle();","if(!activeId){activeId=newId();projectOpenedExplicitly=!recoveryLocked}M.title=projectTitle();")
    replace("$('file').onchange=async()=>{let f=$('file').files[0];try{if(!f)return;let m=validateProject(JSON.parse(await f.text()));if(!allowSwitch())return;",
            "$('file').onchange=async()=>{let f=$('file').files[0],scope=projectScopeToken();try{if(!f)return;let m=validateProject(JSON.parse(await f.text()));if(!scopeStillCurrent(scope))return msg('Dosya okunurken proje değişti; içe aktarma iptal edildi.');if(!allowSwitch()||!scopeStillCurrent(scope))return;")
    replace("managerMode,project:projectTitle(),saveError,lastSaved,counts:", "managerMode,project:projectTitle(),activeProjectId:activeId,projectEpoch,saveError,lastSaved,counts:")
    # Legacy no-confirm repair on load could change a model just by opening it.
    replace("let notes=recoveryLocked?[]:repairSlabsOnLoad();setup();resize();if(!recoveryLocked){saveProject('manual');recordSlabSplits(notes)}",
            "document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view===view));$('sceneControls').hidden=view!=='3d';setup();resize();if(!recoveryLocked){rememberProjectView();saveProject('manual')}")
    replace("obDraft=null;setup();if(view!=='3d')fit()};$('fit').onclick", "obDraft=null;setup();if(view!=='3d')fit();rememberProjectView();window.Kutuk.record('aktif_kat',{activeProjectId:activeId,fi})};$('fit').onclick")
    replace("if(previousView==='3d'&&view!=='3d')fit();else render()});function report()", "if(previousView==='3d'&&view!=='3d')fit();else render();rememberProjectView();window.Kutuk.record('görünüm_değişti',{activeProjectId:activeId,view,fi})});function report()")
    return s
