from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 p.set_default_timeout(30000)
 for name in ['R1','W2','R2']:
  cases=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   return scope115(model)
  }""",name)
  assert len(cases['rows'])==(1 if name=='R1' else 2)
  np.testing.assert_allclose(sum(t['mass'] for t in cases['rows'])+cases['raft']+cases['base'],cases['total'])
 p.evaluate("window.scopeTest={rows:[{id:1,z:0,mass:15},{id:2,z:3,mass:50},{id:3,z:6,mass:60}]}")
 v=p.evaluate("compare115(scopeTest,1,'0','3 6 60\\n2 3,0 40')")
 assert v['delta']==10 and v['excluded']==15 and v['report']==100
 for bad in ['2 3 40','1 3 40','2 3 40\n2 3 50','2 3 40\n3 6.01 60']:
  assert p.evaluate("s=>{try{compare115(scopeTest,1,'0',s);return false}catch{return true}}",bad)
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
 p.get_by_text('Modal analiz · Otomatik').tap()
 p.get_by_label('Titreşim modu').select_option('4')
 assert 'X ve Y için %95 hedefine ulaşıldı.' in p.locator('#manager').inner_text()
 p.get_by_text('Animasyonu durdur').tap()
 head=p.get_by_text('ideCAD · Kat kütlesi ön kontrolü',exact=True)
 head.tap()
 skip=p.get_by_label('Alttan hariç kat sayısı')
 skip.select_option(index=1)
 first,last=cases['rows']
 p.get_by_label('Rapor sıfırının model kotu (m)').fill(str(first['z']))
 lines=p.get_by_label('Kat ağırlığı satırları')
 lines.fill('2 %.5f 100'%(last['z']-first['z']))
 p.get_by_text('Kat kütlelerini karşılaştır',exact=True).tap()
 body=head.locator('..').inner_text()
 assert 'Fark %%%.3f'%(last['mass']-100) in body,body
 skip.select_option(index=0)
 assert not lines.input_value() and 'Fark %' not in head.locator('..').inner_text()
