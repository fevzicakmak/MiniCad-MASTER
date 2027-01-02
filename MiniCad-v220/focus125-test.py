from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for name,depth in [('R1',50),('R2',65),('R1',70)]:
  data=p.evaluate("""([name,h])=>{
   const m=reference68a.project(name);
   m.floors[0].e.find(e=>e.type==='Kiriş').h=h;
   M=validateProject(m);fi=0;
   const raw=reference68a.inputs();window.test68={raw};
   const model=modal84(raw,true);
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
 p.get_by_text('Brüt ve etkin kesitleri karşılaştır').tap()
 p.get_by_label('Titreşim modu').select_option('4')
 assert 'X ve Y için %95 hedefine ulaşıldı.' in p.locator('#manager').inner_text()
 p.get_by_text('Animasyonu durdur').tap()
 p.get_by_text('Etkin kesit · Düşey yük uç kuvvetleri',exact=True).tap()
 choice=p.get_by_label('Etkin düşey yük durumu')
 group=choice.locator('..')
 for load in ['G','G+Q']:
  choice.select_option(load)
  assert group.locator('details').count()==0
  group.get_by_text('Düşey kuvvetleri hesapla').tap()
  group.get_by_text('Kiriş mesnetleri ve düğüm dengesi · '+load,exact=True).tap()
  title=group.get_by_text('Kirişlerin moment katkıları · '+load,exact=True)
  title.tap(timeout=4000)
  item=title.locator('..').locator('details').first
  item.locator('summary').tap(timeout=4000)
  for a in data[int(load=='G+Q')][0]['axes']:
   item.get_by_label('Moment ekseni').select_option(a['axis'])
   text=item.inner_text()
   assert 'Kolona aktarılan '+a['axis'] in text
   assert text.count('Kuvvet kolundan')==2
   if abs(a['total'])>=1e-4:assert ('%.4f'%a['total']) in text
   for r in a['rows']:
    if r['element'] in a['leaders']:assert r['name'] in text.split('Pozitif')[0]
 show=item.get_by_text('Kalıp planında göster').first
 show.tap()
 assert p.evaluate("view==='form'&&mgr.hidden&&focusState125.plan.beams.length>0")
 p.get_by_text('Sonuca dön',exact=True).tap()
 assert p.evaluate('!mgr.hidden&&!focusState125')
 show.tap()
 assert p.evaluate("(()=>{F().h++;render();return !focusState125})()")
 b.close()
