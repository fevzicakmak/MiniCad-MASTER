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
   m.floors[0].e.find(e=>e.type==='Kiriş').h=h;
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
 area.get_by_text("Kat bazında yük bileşenleri",exact=True).tap()
 tables=area.locator("[data-floor171]")
 assert tables.count()==3
 for table in tables.all():
  assert table.is_visible() and table.locator("tbody tr").count()==5
 assert p.evaluate("runs183")==2
 area.locator('summary').filter(has_text='Kiriş ve kolon uç kuvvetleri').tap()
 assert area.locator('[data-ends184]').count()==16
 for kind in ['Kiriş','Kolon']:
  row=area.locator(f'[data-ends184="{kind}"]').first
  row.locator('summary').tap()
  row.locator('table').first.wait_for()
  assert row.locator('tbody tr').count()==12
  assert row.locator('tbody td').count()==36
  button=row.locator("[data-plan185]")
  button.tap()
  p.wait_for_timeout(800)
  assert p.evaluate("focusState125?.ends185 && focusState125.ends.length===2")
  p.get_by_label("Yerel uç bileşeni").select_option(index=1)
  for i,key in enumerate(["G","G+Q","Δ = (G+Q) − G"]):
   p.get_by_label("Plandaki yük").select_option(key)
   labels=p.evaluate("focusState125.values146")
   for j,label in enumerate(labels):
    assert label.split()[-2]==row.locator("tbody tr").nth(6*j).locator("td").nth(i).text_content()
  p.evaluate('M.title+="!"')
  p.wait_for_function('!focusState125 && !document.querySelector("[data-batch181]")',timeout=2500)
  assert p.get_by_text('Sonuca dön',exact=True).count()==0
  assert not p.locator('[data-connection]').count()
  assert p.evaluate('runs183')==2
  break
 b.close()
