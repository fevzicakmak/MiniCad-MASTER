"""Install the editable kitle/radye tools into the generated legacy UI."""
from pathlib import Path

def apply_boundary_editor(s):
    root=Path(__file__).resolve().parents[1]
    helper=(root/'product-preview/boundary_geometry.js').read_text()
    ui=(root/'product-preview/boundary_editor_ui.js').read_text()
    start='/* MINICAD_BOUNDARY_EDITOR_BEGIN */\n'
    end='/* MINICAD_BOUNDARY_EDITOR_END */\n'
    snippet=start+helper+'\n'+ui+'\n'+end
    if start in s:
     i=s.index(start);j=s.index(end,i)+len(end);s=s[:i]+snippet+s[j:]
    else:
     assert s.count('function setup(){resetHoleScope();')==1
     s=s.replace('function setup(){resetHoleScope();',snippet+'function setup(){resetHoleScope();',1)
     # Use the normal existing creation only when no outline exists; existing outline now has a safe edit path.
     old="if(tool==='Aks'){let kb=btn(outlineDraft?'Kitle iptal':'Kitle oluştur',()=>{outlineDraft=outlineDraft?null:[];setup();if(outlineDraft)msg('Kitle köşelerini sırayla seçin; ilk düğüme dönerek kapatın.')});kb.classList.toggle('active',!!outlineDraft);if(M.outline)btn('Kitle sil',deleteOutline);"
     new="if(tool==='Aks'){if(!M.outline||outlineDraft){let kb=btn(outlineDraft?'Kitle iptal':'Kitle oluştur',()=>{outlineDraft=outlineDraft?null:[];setup();if(outlineDraft)msg('Kitle köşelerini sırayla seçin; ilk düğüme dönerek kapatın.')});kb.classList.toggle('active',!!outlineDraft)}if(M.outline){btn('Kitleyi düzenle',()=>openBoundaryEditor('outline'));btn('Kitle sil',deleteOutline)}"
     assert old in s;s=s.replace(old,new,1)
     # Always show an edit and guarded deletion for the current existing raft, even without a canvas selection.
     old="if(isRadye(e)){let l=document.createElement('label');l.textContent=(areaOf(shape(e))/10000).toFixed(2)+' m²';p.append(l)}deleteButton(btn,F().e.find(q=>q.id===selected&&isRadye(q)));msg('Radye için kapalı kitle alanının içine dokunun.');render();return"
     new="if(isRadye(e)){let l=document.createElement('label');l.textContent=(areaOf(shape(e))/10000).toFixed(2)+' m²';p.append(l);btn('Radye temeli düzenle',()=>openBoundaryEditor('raft',e.id));let del=btn('Radye temeli sil',()=>deleteElement(F().e.find(q=>q.id===e.id&&isRadye(q))));del.className='deleteSelected';del.setAttribute('aria-label','Radye temeli sil')}if(M.outline)btn('Kitleyi düzenle',()=>openBoundaryEditor('outline'));msg(isRadye(e)?'Radye sınırı ve kalınlığı mevcut elemanlar korunarak düzenlenebilir.':'Radye için kapalı kitle alanının içine dokunun.');render();return"
     assert old in s;s=s.replace(old,new,1)
     s=s.replace("Bu katta radye mevcut; kalınlığını düzenleyebilirsiniz.", "Bu katta radye mevcut; sınırını veya kalınlığını düzenleyebilirsiniz.",1)
    return s
