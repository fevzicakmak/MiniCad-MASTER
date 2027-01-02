from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 cases=p.evaluate("""()=>{
  const m=reference68a.project('L1');
  const upper=JSON.parse(JSON.stringify(m.floors[0]).replaceAll('L1-0-','L1-1-'));
  upper.name='Üst';upper.ground=false;upper.e=upper.e.filter(e=>e.type!=='Temel');
  m.floors.push(upper);
  const roof=reference68a.project('R3').floors[2];
  m.floors.push(roof);
  M=validateProject(m);fi=0;
  window.test68={raw:reference68a.inputs()};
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
 p.locator('[data-auto228]').check()
 loads=p.get_by_label('yatay yük (kN)')
 loads.first.fill('2')
 loads.last.fill('5')
 shift=p.get_by_label('Dışmerkezlik (cm)')
 shift.fill('-2,5')
 save=p.get_by_text('Radye taslağını kaydet',exact=True)
 restore=p.get_by_text('Taslağı geri yükle',exact=True)
 save.tap()
 loads.first.fill('')
 save.tap()
 assert 'kaydedilemedi' in p.locator('#manager').inner_text()
 shift.fill('8')
 restore.tap()
 assert shift.input_value()=='-2.5' and loads.first.input_value()=='2' and loads.last.input_value()=='5'
 p.get_by_text('Geri yüklemeyi geri al',exact=True).tap()
 assert loads.first.input_value()=='' and shift.input_value()=='8'
 restore.tap()
 assert p.locator('[data-auto228]').is_checked()
 confirm=p.get_by_label('Girdileri ve deney kapsamını kontrol ettim',exact=True)
 assert not confirm.is_checked()
 model=p.evaluate('()=>[M,activeId]')
 p.reload()
 p.wait_for_selector('#mcLaunch',state='detached')
 p.evaluate('([m,id])=>{M=validateProject(m);activeId=id;fi=0}',model)
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 restore.tap()
 assert shift.input_value()=='-2.5' and loads.last.input_value()=='5'
 loads.first.fill('3')
 confirm.check()
 p.get_by_text('Statik ön incelemeyi başlat',exact=False).tap()
 area=p.locator('[data-batch181]')
 area.wait_for(timeout=25000)
 area.get_by_text('Temel teması · G ve G+Q',exact=True).tap()
 text=area.locator('[data-connection]').inner_text()
 assert 'Kritik +X (-8 kN)' in text and 'Dışmerkezlik -2.5 cm' in text
 assert 'Dışmerkezlik -2.5 cm · Taslaktan alındı' in text
 assert 'Kat yükü 3 kN · Elle girildi' in text
 assert 'Kat yükü 5 kN · Taslaktan alındı' in text
 panel=area.locator('[data-lateral220]')
 panel.locator('[data-shift221]').fill('0')
 panel.get_by_text('Dört yönü çöz',exact=True).tap()
 panel.locator('[data-floor226="1"]').wait_for(timeout=20000)
 area.get_by_text('Temel teması · G ve G+Q',exact=True).tap()
 pre=area.locator('[data-connection]')
 assert 'Dışmerkezlik 0 cm · Elle girildi' in pre.inner_text()
 assert 'Kat yükü 5 kN · Taslaktan alındı' in pre.inner_text()
 with p.expect_download() as download:
  area.get_by_text('Raporu indir (.txt)',exact=True).tap()
 assert download.value.path().read_text()==pre.text_content()
