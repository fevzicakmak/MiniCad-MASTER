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
 area.locator('summary').filter(has_text='Kiriş kritik kesitleri').tap()
 beams=area.locator('[data-span189]')
 assert beams.count()==8
 floor=area.get_by_label('Kritik kiriş katı')
 assert not area.locator('[data-leader193]').count()
 # Simulate tied ranking only. Keep the actual solved section records for plan navigation.
 p.evaluate("""()=>{
 const original=leader193;
 leader193=(beams,...args)=>{
  const r=original(beams,...args);
  return {...r,tied:true,peers:rank192(beams,...args).slice(1)};
 };
 }""")
 for i in [1,2]:
  floor.select_option(index=i)
  buttons=area.locator('[data-peer195=max]')
  assert buttons.count()==6
  for button in buttons.all():
   element=button.get_attribute('data-element')
   load=button.inner_text().split(' · ')[0]
   button.tap()
   assert p.evaluate('[fi,String(focusState125.peak147.f.element),focusState125.peak147.name]')==[i-1,element,load]
   p.get_by_text('Sonuca dön',exact=True).tap()
   assert button.evaluate('e=>e===document.activeElement')
  buttons.first.evaluate('e=>window.old195=e')
  floor.select_option(index=0)
  assert p.evaluate('old195.click(); !focusState125')
 floor.select_option(index=1)
 buttons.first.evaluate('e=>{M.title+="!";e.click()}')
 assert p.evaluate('!focusState125 && runs183===2')
 b.close()
