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
 p.evaluate("""()=>{
  M=validateProject(reference68a.project('R1'));fi=0;
  F().e.find(e=>e.type==='Kiriş').beam54={q:0,P:20,d:1.13,pKind:'Q'};
  window.test68={raw:reference68a.inputs()};
 }""")
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 p.get_by_label('Tekil kiriş yükleri',exact=True).select_option(index=1)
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
  group.get_by_text('Bütün kiriş · ',exact=False).first.tap(timeout=5000)
  group.get_by_text('Ara düğüm · 1.1300 m · P '+('0.0000' if load=='G' else '20.0000')+' kN',exact=True).tap(timeout=4000)
  assert 'Düğüm dengesi sağlandı.' in group.inner_text()
  for k in ['My','Mz','Vy','Vz']:
   group.get_by_label('Bütün kiriş diyagramı').select_option(k)
   group.get_by_label('Bütün kiriş '+k,exact=True).tap()
   for key in ['En küçük','En büyük']:
    group.get_by_role('button',name=key).tap()
   assert '1.1300 m · Sol' in group.inner_text()
 b.close()
