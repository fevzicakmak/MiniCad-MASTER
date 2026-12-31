from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 # An offset vertical load produces a moment about both horizontal axes.
 t=p.evaluate("""()=>transfer122([0,0,3],[0,0,10,3,-2,0],
 [{xyz:[.2,.3,4],action:[0,0,-10,0,0,0]}])""")
 assert t['ok'] and not t['realDesignAllowed']
 np.testing.assert_allclose(t['added'],[-3,2,0],atol=1e-9)
 for name in ['R1','R2']:
  rows=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const model=modal84(reference68a.inputs(),true);
   return gravity118(model).supports121();
  }""",name)
  print(name,len(rows),rows[0]['supports'][0]['transfer'])
  assert rows and all(r['ok'] and not r['realDesignAllowed'] for r in rows)
  for row in rows:
   for col in row['supports']:
    t=col['transfer']
    assert t['ok'] and len(t['rows'])==2
    expected=np.zeros(6)
    for st in t['rows']:
     a=np.array(st['action'])
     expected+=a
     expected[3:]+=np.cross(np.subtract(st['xyz'],row['xyz']),a[:3])
    np.testing.assert_allclose(expected,-np.array(col['action']),atol=1e-7)
 setup="""()=>{
 const m=reference68a.project('W2');
 m.floors=m.floors.slice(0,1);
 m.floors[0].e=m.floors[0].e.filter(e=>e.type!=='Perde');
 M=validateProject(m);fi=0;
 const raw=reference68a.inputs();window.test68={raw};
 const model=modal84(raw,true);
 return gravity118(model).supports121().filter(s=>s.middle);
 }"""
 rows=p.evaluate(setup)
 print('middle',rows)
 assert len(rows)==2 and rows[0]['ok']
 for row in rows:
  assert row['ok'] and len(row['ends'])==3
  np.testing.assert_allclose(row['balance'],0,atol=1e-7)
 np.testing.assert_allclose(rows[0]['supports'][0]['action'][2],rows[1]['supports'][0]['action'][2],atol=1e-7)
 assert p.evaluate("""()=>{
 const s=gravity118(modal84(test68.raw,true));
 const f=s.frames.find(f=>f.type==='Kiriş');
 f.localEndForces[2]+=1;
 return s.supports121().some(r=>!r.ok);
 }""")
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
  group.get_by_text('2 ara mesnet · 6 bağlantı',exact=True).wait_for(timeout=5000)
  head=group.locator('summary').filter(has_text='Ara mesnet · ').first
  head.tap()
  assert 'Altı bileşende denge sağlandı.' in head.locator('..').inner_text()
  if load=='G+Q':assert '75.273 kN' in head.inner_text()
  link=head.locator('..').locator('summary').filter(has_text='Moment aktarımı · ').first
  link.tap()
  panel=link.locator('..')
  panel.get_by_text('Kiriş tarafındaki karşı etki',exact=True).wait_for()
  assert 'Dengede' in link.inner_text()
  assert panel.get_by_text('Kolon istasyonu · ',exact=False).count()==2
  if load=='G+Q':
   added=rows[0]['supports'][0]['transfer']['added']
   assert 'Toplam ek moment (kN·m) · '+' / '.join('%.4f'%v for v in added) in panel.inner_text()
 b.close()
