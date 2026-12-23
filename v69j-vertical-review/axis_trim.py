"""Axis trim editor. Apply after beam_chain and before Worker slicing."""
from pathlib import Path

UI=r'''
// Selected-element-only axis trim. No analytical approval is assigned.
function openAxisTrim(elementId){
 const e=F().e.find(q=>q.id===elementId);
 if(!e||view==='3d'||!visible2DElement(e)||!miniCadAxisTrim.supports(e))return msg('Plan/Kalıp üzerinde trimlenecek elemanı seçin.');
 const floorIndex=fi,source=clone(M),sourceKey=JSON.stringify(M),scope=projectScopeToken(),available=floorAxes(M,F());
 managerMode='axisTrim';mgr.classList.remove('engMode');mgr.hidden=false;mgr.replaceChildren();mgr.scrollTop=0;
 const root=make('section',undefined,mgr);root.dataset.axisTrim='';root.style.cssText='display:grid;gap:10px;min-width:0';
 const row=make('div',undefined,root);row.className='floorHead';
 const heading=make('div',undefined,row);make('h2','Aksa göre trimle',heading);make('small',F().name+' · '+e.name+' · '+e.type,heading);
 const close=make('button','×',row);close.setAttribute('aria-label','Kapat');close.onclick=()=>{mgr.hidden=true};
 make('p','Bir aks ve korunacak yarıyı seçin. Kırmızı alan kesilecek, yeşil alan kalacak. Aks uzatılmaz veya taşınmaz.',root);
 const l=make('label','Kesim aksı ',root),axSelect=make('select',undefined,l);axSelect.dataset.trimAxis='';axSelect.setAttribute('aria-label','Kesim aksı');axSelect.style.cssText='width:100%;min-height:40px';
 let zero=make('option','Aks seçin',axSelect);zero.value='';
 available.forEach((ax,i)=>{const name=ax.k==='x'?axname(ax.i)+' · Düşey':ax.k==='y'?(ax.i+1)+' · Yatay':'E'+(ax.i+1)+' · Eğik';let o=make('option',name+' ('+ax.d.toFixed(2)+' cm)',axSelect);o.value=String(i)});
 const k=make('label','Korunacak taraf ',root),keepSelect=make('select',undefined,k);keepSelect.dataset.trimKeep='';keepSelect.setAttribute('aria-label','Korunacak taraf');keepSelect.style.cssText='width:100%;min-height:40px';
 const left=make('option','− taraf',keepSelect),right=make('option','+ taraf',keepSelect);left.value='-1';right.value='1';
 const preview=make('canvas',undefined,root);preview.width=620;preview.height=300;preview.dataset.trimPreview='';preview.setAttribute('aria-label','Seçilen aks, mevcut, korunacak ve kesilecek izlerin önizlemesi');preview.style.cssText='display:block;width:100%;max-height:180px;object-fit:contain;background:#101c28;border:1px solid #526475;border-radius:6px';
 const stat=make('p','Aks seçin.',root);stat.dataset.trimStatus='';stat.setAttribute('role','status');stat.style.cssText='margin:0;font-size:13px;overflow-wrap:anywhere';
 const actions=make('div',undefined,root);actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
 const cancel=make('button','Vazgeç',actions),apply=make('button','Trim uygula',actions);apply.dataset.trimApply='';apply.disabled=true;apply.style.cssText='flex:1;min-height:44px;background:#24564d;border-color:#65c9b4';cancel.style.minHeight='44px';
 const old=shape(e),c=preview.getContext('2d');
 function draw(ax,result){
  if(!c)return;const w=preview.width,h=preview.height,xs=old.map(p=>p[0]),ys=old.map(p=>p[1]),lo=[Math.min(...xs),Math.min(...ys)],hi=[Math.max(...xs),Math.max(...ys)],mid=lo.map((v,i)=>(v+hi[i])/2),factor=Math.min((w-96)/Math.max(1,hi[0]-lo[0]),(h-62)/Math.max(1,hi[1]-lo[1]));
  const to=p=>[w/2+(p[0]-mid[0])*factor,h/2+(p[1]-mid[1])*factor];
  c.clearRect(0,0,w,h);
  function stroke(p,edge,dash,fill){c.beginPath();p.forEach((q,i)=>i?c.lineTo(...to(q)):c.moveTo(...to(q)));c.closePath();if(fill){c.fillStyle=fill;c.fill()}c.strokeStyle=edge;c.lineWidth=2.5;c.setLineDash(dash);c.stroke();c.setLineDash([])}
  if(result){stroke(result.removed,'#ff998b',[],'#63392e');stroke(result.nextPoly,'#72edba',[],'#24534b')}stroke(old,'#bbc9d1',[6,4]);
  if(ax){
   const bounds=[[mid[0]-w/2/factor,mid[0]+w/2/factor],[mid[1]-h/2/factor,mid[1]+h/2/factor]],linePoints=clipAxisToBox(ax,bounds);
   if(linePoints){c.beginPath();c.moveTo(...to(linePoints[0]));c.lineTo(...to(linePoints[1]));c.setLineDash([7,5]);c.lineWidth=3;c.strokeStyle='#ffd17a';c.stroke();c.setLineDash([])}
   c.font='bold 19px system-ui';c.textAlign='center';c.textBaseline='middle';
   const offset=Math.max(hi[0]-lo[0],hi[1]-lo[1])*0.18;
   let p=[mid[0]+ax.nx*(ax.d-ax.nx*mid[0]-ax.ny*mid[1]),mid[1]+ax.ny*(ax.d-ax.nx*mid[0]-ax.ny*mid[1])];
   for(const sign of [-1,1]){let q=to([p[0]+sign*ax.nx*offset,p[1]+sign*ax.ny*offset]);if(q.every(Number.isFinite)){c.fillStyle='#fff3cb';c.fillText(sign===1?'+':'−',Math.max(15,Math.min(w-15,q[0])),Math.max(15,Math.min(h-15,q[1])))}}
  }
 }
 function proposal(){
  if(fi!==floorIndex||!scopeStillCurrent(scope)||JSON.stringify(M)!==sourceKey)throw Error('Proje/kat değişti; paneli yeniden açın.');
  const ax=available[Number(axSelect.value)];if(!axSelect.value||!ax)throw Error('Kesim aksı seçin.');
  const result=miniCadAxisTrim.plan(source,{floorIndex,elementId,axis:ax,keep:Number(keepSelect.value)});
  // Existing slab reconstruction must not alter unrelated IDs or boundaries.
  // Preview uses a separate clone and rejects the entire operation on split.
  const test=clone(result.model);validateProject(test,true);
  if(reconcileSlabSplits(test,source).length)throw Error('Kesim mevcut döşeme gözünü değiştiriyor; önce ilgili döşemeyi düzenleyin.');
  validateProject(test);checkParapets(test,source);
  return result;
 }
 function refresh(){const ax=axSelect.value?available[Number(axSelect.value)]:null;
  left.textContent=ax?.k==='x'?'− Sol (x küçük)':ax?.k==='y'?'− Üst (y küçük)':'− Normalin tersi';right.textContent=ax?.k==='x'?'+ Sağ (x büyük)':ax?.k==='y'?'+ Alt (y büyük)':'+ Normal yönü';
  try{const result=proposal();draw(ax,result);const b=result.before,a=result.after,added=result.addedAxes.x.length+result.addedAxes.y.length;
   stat.textContent=(result.mode==='length'?'Boy '+b.length.toFixed(2)+' → '+a.length.toFixed(2)+' cm':result.mode==='raft'?'Alan '+(b.area/10000).toFixed(2)+' → '+(a.area/10000).toFixed(2)+' m²':'Kesit '+b.w.toFixed(2)+' × '+b.h.toFixed(2)+' → '+a.w.toFixed(2)+' × '+a.h.toFixed(2)+' cm')+(added?' · '+added+' kesin kesim aksı eklenecek.':'')+' Geometri değişir; statik çözüm ve tasarım yeniden doğrulanmalıdır.';apply.disabled=false;
  }catch(err){draw(ax,null);stat.textContent=err.message||'Geometri doğrulanamadı.';apply.disabled=true}}
 axSelect.onchange=keepSelect.onchange=refresh;
 cancel.onclick=()=>{mgr.hidden=true;msg('Trim iptal edildi; model değişmedi.')};
 apply.onclick=()=>{try{
  const r=proposal();if(!confirm(e.name+' için gösterilen geometri kesilsin mi? Kesit/bağlantı açısından yönetmelik onayı değildir; statik çözüm yeniden doğrulanmalıdır.'))return;
  if(!change(()=>{M=r.model})){stat.textContent=$('status').textContent;return}
  clearGesture();pending=null;axisSel=null;selected=elementId;mgr.hidden=true;setup();fit();msg(e.name+' seçilen aksa göre trimlendi. Tek Geri Al ile eski geometri döner. Statik çözümü yeniden doğrulayın.');
  window.Kutuk.record('aks_trim',{floorIndex,elementId,axis:r.axis,keep:r.keep,mode:r.mode,addedAxes:r.addedAxes},true);
 }catch(err){stat.textContent='Kesim yapılmadı: '+(err.message||'Geometri geçersiz.')}}
 refresh();
}
'''

def apply_axis_trim(html):
    path=Path(__file__).resolve().parents[1]/'product-preview'/'axis_trim.js'
    anchor='function click(x,y){'
    if html.count(anchor)!=1:raise ValueError('Axis trim click anchor unexpectedly changed')
    html=html.replace(anchor,'/* MINICAD_AXIS_TRIM_BEGIN */\n'+path.read_text(encoding='utf-8')+'\n'+UI+'\n/* MINICAD_AXIS_TRIM_END */\n'+anchor,1)
    anchor="function btn(t,fn){let b=document.createElement('button');b.textContent=t;b.onclick=fn;p.append(b);return b}"
    if html.count(anchor)!=1:raise ValueError('Axis trim property panel anchor unexpectedly changed')
    html=html.replace(anchor,anchor+"if(view!=='3d'&&miniCadAxisTrim.supports(picked)&&visible2DElement(picked)){let b=btn('Aksa göre trimle',()=>openAxisTrim(picked.id));b.dataset.trimOpen=''}",1)
    return html
