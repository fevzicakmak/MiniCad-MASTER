from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for name,depth in [('R2',65)]:
  data=p.evaluate("""([name,h])=>{
   const m=reference68a.project(name);
   M=validateProject(m);fi=0;
   const raw=reference68a.inputs();window.test68={raw};
   const model=modal84(raw,true);
   const {G,Q}=model.mesh89.b61.loads.loadVectors;
   window.ref172=[G,Q].map(v=>[...model.system90.stations,...model.system90.shellNodes].reduce((s,n)=>s+v[n.dofs[2]-1],0));
   return [0,1].map(q=>{
    const g=gravity118(model,{name:q?'G+Q':'G',g:1,q}),r=g.supports121();
    const result=contributions124(g.frames,r);
    const bad=contributions124(g.frames,r.map(x=>({...x,other:x.other.map((v,i)=>i===4?v+1:v)})));
    if(bad.some(x=>x.ok||x.axes))throw Error('balance');
    return result;
   });
  }""",[name,depth])
  for rows in data:
   assert len(rows)==(8 if name=='R2' else 4)
   for g in rows:
    assert g['ok'] and not g['realDesignAllowed']
    for a in g['axes']:
     assert len(a['rows'])==2
     np.testing.assert_allclose(sum(r['direct']+r['added'] for r in a['rows']),a['net'],atol=1e-8)
     np.testing.assert_allclose(a['net']+a['other']+a['point'],a['total'],atol=1e-7)
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 p.evaluate("""()=>{
 const {raw}=test68;
 const m=raw.elements[0],f=raw.foundations[0];
 const vals=['sentetik',30000,.2,25,f.ks,f.kx,f.ky,raw.psi,raw.h,...raw.elements.flatMap(e=>[e.g,e.q])];
 const fields=document.querySelectorAll('#manager input');
 vals.forEach((x,i)=>fields[i].value=x);
 fields[vals.length].checked=true;
 }""")
 p.evaluate("""()=>{const solve=gravity118;window.runs183=0;gravity118=(...args)=>{runs183++;return solve(...args)}}""")
 p.get_by_text('Statik ön incelemeyi başlat',exact=False).tap()
 area=p.locator('[data-batch181]')
 area.wait_for(timeout=30000)
 assert '85 temel yayı' in area.inner_text()
 area.get_by_text('Temel teması · G ve G+Q',exact=True).tap()
 text=area.locator('[data-connection]').inner_text()
 assert text.count('Denge tolerans içinde')==2
 with p.expect_download() as dl:
  area.get_by_text('Raporu indir (.txt)').tap()
 assert dl.value.path().read_text()==text
 area.get_by_text('Kat sınırında düşey aktarım',exact=True).tap()
 assert area.get_by_label('Aktarım sınırı').is_visible()
 for key,v in [('G','157.29'),('G+Q','180.97')]:
  details=area.locator(f'[data-cross209="{key}"]').all_inner_texts()
  assert len(details)==2 and all(s in text for s in details)
  box=area.locator(f'[data-members210="{key}"]')
  box.locator("summary").tap()
  rows=box.locator("p").all_inner_texts()
  assert len(rows)==9 and all(x in text for x in rows)
  for side in ["Üst","Alt"]:
   assert sum(" · "+side+" · " in x and "Kimlik " in x for x in rows)==4
  assert "Kolon sürekliliği · 4 kısıt" in details[0] and "Kısıt toplamı uyumlu" in details[1]
  line=area.locator(f'[data-cut208="{key}"]').inner_text()
  assert line in text and 'Doğrudan '+v in line and 'Toplamlar eşleşti' in line
 assert p.evaluate('runs183')==2
 p.evaluate('M.title+="!"')
 area.wait_for(state="detached",timeout=2500)
 b.close()
