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
 check=p.get_by_text('Yükleri önceden kontrol et',exact=True)
 check.tap()
 panel=p.locator('[data-preview233]')
 panel.wait_for()
 lines=panel.locator('strong,p,div').all_text_contents()
 assert len(lines)==4 and lines[0]=='Yön başına toplam yatay yük 8 kN'
 assert 'Elle girildi' in lines[2] and 'Taslaktan alındı' in lines[3]
 confirm.check()
 check.tap()
 limits=panel.locator('[data-limit234]')
 limits.first.wait_for()
 assert limits.count()==7 and '-175 … 175 cm' in limits.first.inner_text()
 shift.fill('175.01')
 check.tap()
 error=p.get_by_text('Dışmerkezlik kolon sınırını aşıyor.',exact=False)
 error.wait_for()
 assert '2. Kat' in error.inner_text() and panel.count()==0
 start=p.get_by_text('Statik ön incelemeyi başlat',exact=False)
 start.tap()
 p.locator('[data-direction229]').first.wait_for()
 assert p.locator('[data-direction229="Çalıştırılmadı"]').count()==4
 assert not p.locator('[data-batch181]').count()
 shift.fill('175')
 start.tap()
 p.locator('[data-batch181]').wait_for(timeout=30000)
 assert p.locator('[data-direction229="Tamamlandı"]').count()==4
