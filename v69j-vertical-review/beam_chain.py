"""Two-click beam chain editor. Invoke after active_floor_view, before Worker slicing."""
from pathlib import Path


def _one(s, old, new):
    if s.count(old) != 1:
        raise ValueError(f'Beam-chain anchor expected once ({s.count(old)}): {old[:100]}')
    return s.replace(old, new, 1)


UI = r'''
let beamChainDraft=null,beamChainModeFloor=null;
function beamChainModeActive(){return tool==='Kiriş'&&view==='form'&&beamChainModeFloor===F()}
function beamChainDraftActive(){return tool==='Kiriş'&&view==='form'&&pending&&beamChainDraft?.token===pending&&beamChainDraft.model===M&&beamChainDraft.floor===fi}
function beamChainCancel(){pending=null;beamChainDraft=null}
function beamChainPick(x,y,d,preferSupport){
 const n=nearest(x,y);if(n&&!preferSupport)return {node:n,point:pt(n),isGrid:true};
 // Explicit endpoint mode allows tapping any existing member body. Project the
 // tap onto its reference line (in screen coordinates) rather than moving it.
 const hits=[];
 for(const e of F().e){
  if(!['Kolon','Kiriş','Perde'].includes(e.type))continue;
  if(e.type==='Perde'&&wallHeight(e,F())-F().h<=-d.h+1e-6)continue;
  const dist=hitDistance([x,y],shape(e).map(xy));if(dist>=9)continue;
  const a=pt(e.a);let p=a;
  if(e.b&&e.type!=='Kolon'){
   const b=pt(e.b),v=sub2(b,a),len2=v[0]*v[0]+v[1]*v[1];
   if(len2<=1e-12)continue;
   const q=[(x-ox)/scale,(y-oy)/scale],w=sub2(q,a),t=Math.max(0,Math.min(1,(v[0]*w[0]+v[1]*w[1])/len2));
   p=[a[0]+v[0]*t,a[1]+v[1]*t];
  }
  hits.push({node:e.a.slice(),point:p,isGrid:false,dist});
 }
 hits.sort((a,b)=>a.dist-b.dist);
 if(hits.length&&hits.some(h=>h.dist-hits[0].dist<2&&Math.hypot(h.point[0]-hits[0].point[0],h.point[1]-hits[0].point[1])>1e-6))
  throw Error('Birden fazla taşıyıcı seçildi; kesin birleşim için yakınlaştırın veya aks düğümünü seçin.');
 return hits[0]||(n?{node:n,point:pt(n),isGrid:true}:null);
}
function beamChainClick(x,y){
 const d=dimensions();if(!d)return;
 if(pending&&!beamChainDraftActive())beamChainCancel();
 let choice;try{choice=beamChainPick(x,y,d,beamChainModeActive())}catch(e){return msg(e.message)}
 if(!choice)return msg('Aks düğümüne veya taşıyıcı birleşimine yaklaşın.');
 if(!beamChainDraftActive()){
  selected=null;pending=choice.node;beamChainDraft={token:pending,model:M,floor:fi,point:choice.point.slice(),isGrid:choice.isGrid};
  setup();return msg('Hattın ikinci ucunu seçin; taşıyıcı birleşimlerinde kirişler otomatik oluşur.');
 }
 let result;try{result=miniCadBeamChain.plan(M,{floorIndex:fi,start:beamChainDraft.point,end:choice.point,dimensions:d,beamGrip:snapGrid(d.w/2,d.w,d.grid),beamKind:beamKindDefault,idFactory:newId})}catch(e){return msg('Kiriş hattı oluşturulmadı: '+e.message)}
 const priorDraft=beamChainDraft,mode=beamChainModeActive(),prevSelected=selected;
 // All generated beams and existing slab reconciliation share one undo record.
 // Clear the temporary token before rendering remapped axes.
 beamChainCancel();selected=null;
 if(!change(()=>{M=result.model})){
   pending=priorDraft.token;beamChainDraft={...priorDraft,model:M};selected=prevSelected;
   if(mode)beamChainModeFloor=F();render();return;
 }
 if(mode)beamChainModeFloor=F();
 selected=result.created.at(-1);axisSel=null;setup();
 msg(result.created.length+' kiriş oluşturuldu'+(result.skippedExisting?' · mevcut kirişler korundu':'')+((result.addedAxes.x.length+result.addedAxes.y.length)?' · birleşim aksları eklendi':'')+'. Tek Geri Al ile geri alınabilir.');
}
function beamChainMarker(){
 if(!beamChainDraftActive()||beamChainDraft.isGrid)return;
 const q=xy(beamChainDraft.point);ctx.beginPath();ctx.arc(...q,8,0,Math.PI*2);ctx.fillStyle='#60ffd1';ctx.fill();ctx.strokeStyle='#effff7';ctx.lineWidth=1.6;ctx.stroke();label('1. uç',[q[0]+10,q[1]-12],'#60ffd1');
}
'''


def apply_beam_chain(html):
    helper = Path(__file__).resolve().parents[1] / 'product-preview' / 'beam_chain.js'
    html = _one(html, 'function click(x,y){',
                '/* MINICAD_BEAM_CHAIN_BEGIN */\n'+helper.read_text(encoding='utf-8')+'\n'+UI+'\n/* MINICAD_BEAM_CHAIN_END */\nfunction click(x,y){')
    html = _one(html,
                "if(tool==='Döşeme')return slabClick(x,y);if(['Kolon','Kiriş','Döşeme','Perde','Temel']",
                "if(tool==='Döşeme')return slabClick(x,y);if(tool==='Kiriş'&&(beamChainModeActive()||pending||nearest(x,y)))return beamChainClick(x,y);if(['Kolon','Kiriş','Döşeme','Perde','Temel']")
    # Preserve existing tap/drag editing unless explicitly choosing member endpoints.
    html = _one(html, 'function grabBeam(x,y){if(pending||nearest(x,y)||',
                'function grabBeam(x,y){if(beamChainModeActive()||pending||nearest(x,y)||')
    html = _one(html,
                "beamNodeTap=(tool==='Kiriş'&&view==='form'||tool==='Perde'&&view!=='3d')?nearest(...p):null;",
                "beamNodeTap=(tool==='Kiriş'&&view==='form'&&!beamChainModeActive()||tool==='Perde'&&view!=='3d')?nearest(...p):null;")
    # Existing pending token is always a real node. For an off-grid endpoint,
    # show only its actual world marker, not the token's representative node.
    html = _one(html, "ctx.fillStyle=pending&&same(pending,n)?'#63ffbf':'#85b4c6';ctx.beginPath();ctx.arc(...p,pending&&same(pending,n)?5:2,0,Math.PI*2)",
                "ctx.fillStyle=pending&&(!beamChainDraftActive()||beamChainDraft.isGrid)&&same(pending,n)?'#63ffbf':'#85b4c6';ctx.beginPath();ctx.arc(...p,pending&&(!beamChainDraftActive()||beamChainDraft.isGrid)&&same(pending,n)?5:2,0,Math.PI*2)")
    html = _one(html, 'const active=pending&&same(pending,n);',
                'const active=pending&&(!beamChainDraftActive()||beamChainDraft.isGrid)&&same(pending,n);')
    html = _one(html, "if(active)label('1. düğüm',[q[0]+10,q[1]-12],'#60ffd1')}}function nearest(",
                "if(active)label('1. düğüm',[q[0]+10,q[1]-12],'#60ffd1')}beamChainMarker()}function nearest(")
    html = _one(html,
                "if(tool==='Kiriş'){kindSelect('beamKind'",
                """if(tool==='Kiriş'){let chainMode=btn(beamChainModeActive()?'Taşıyıcı uçları: açık':'Taşıyıcı uçlarından çiz',()=>{if(view!=='form')return msg('Kalıp görünümüne geçin.');let was=beamChainModeActive();beamChainCancel();selected=null;beamChainModeFloor=was?null:F();setup()});chainMode.classList.toggle('active',beamChainModeActive());chainMode.setAttribute('aria-pressed',String(beamChainModeActive()));if(beamChainDraftActive())btn('Hat iptal',()=>{beamChainCancel();setup()});kindSelect('beamKind'""")
    html = _one(html,
                "tool==='Kiriş'?'İç/dış yeşil düğümleri seçin. Kiriş türü: otomatik, normal veya konsol; gövdesinden düzenleyin.'",
                "tool==='Kiriş'?(beamChainDraftActive()?'Hattın ikinci ucunu seçin.':beamChainModeActive()?'İlk taşıyıcı gövdesini veya düğümü seçin.':'İki yeşil düğüm seçin; taşıyıcı birleşimlerinde kiriş hattı otomatik bölünür. Düzenlemek için gövdeye dokunun.')")
    # Mode is an explicit, floor-local action, reset on selecting another tool.
    html = _one(html, "b.onclick=()=>{clearReviewFocus();tool=n;slabDraft=[];",
                "b.onclick=()=>{clearReviewFocus();beamChainModeFloor=null;beamChainDraft=null;tool=n;slabDraft=[];")
    return html
