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
 floor=area.get_by_label('Uç kuvveti katı')
 kind=area.get_by_label('Uç kuvveti eleman türü')
 rows=area.locator('[data-ends184]')
 component=area.get_by_label('Kritik uç bileşeni')
 summary=area.locator('[data-peak187]')
 assert summary.inner_text() in text
 floor.select_option(index=2)
 kind.select_option('Kolon')
 locate=area.get_by_text('Kritik ucu planda göster',exact=True)
 for label in ['Kolon','Kiriş']:
  kind.select_option(label)
  for j in range(6):
   component.select_option(index=j)
   s=summary.inner_text()
   end,node,load=s.splitlines()[1].split(' · ')[-3:]
   await_value=float(s.splitlines()[0].split()[-2])
   locate.tap()
   assert p.get_by_label('Plandaki yük').input_value()==load
   assert p.get_by_label('Yerel uç bileşeni').evaluate('e=>e.selectedIndex')==j+1
   pick,value=p.evaluate('()=>{const s=focusState125;return [s.pick,s.values146[s.pick-1]]}')
   assert pick==(1 if end=='A' else 2) and abs(float(value.split()[-2])-await_value)<.0001
   p.get_by_text('Sonuca dön',exact=True).tap()
   assert locate.evaluate('e=>e===document.activeElement') and summary.inner_text()==s
 assert p.evaluate('runs183')==2
 b.close()
