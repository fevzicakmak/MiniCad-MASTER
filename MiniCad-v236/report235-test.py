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
 lines=limits.all_text_contents()
 assert lines[-2]=='Alt sınır -175 cm · 2. Kat (X yükü), 2. Kat (Y yükü)'
 assert lines[-1]=='Üst sınır 175 cm · 2. Kat (X yükü), 2. Kat (Y yükü)'
 p.get_by_text('Statik ön incelemeyi başlat',exact=False).tap()
 area=p.locator('[data-batch181]')
 area.wait_for(timeout=30000)
 report=area.get_by_text('Temel teması · G ve G+Q',exact=True)
 report.tap()
 pre=area.locator('[data-connection]')
 assert '\n'.join(lines) in pre.text_content()
 shear=area.locator("[data-shear236] p")
 values=shear.all_text_contents()
 assert len(values)==5 and "\n".join(values) in pre.text_content()
 for line,d in zip(values[1:],["+X","−X","+Y","−Y"]):
  assert line.startswith(d+" · Yük "+("+8" if d[0]=="+" else "-8")+" kN")
  assert abs(float(line.split("Fark ")[1].split()[0]))<=1e-6
 print(values)
 with p.expect_download() as download:
  area.get_by_text('Raporu indir (.txt)',exact=True).tap()
 assert download.value.path().read_text()==pre.text_content()
 lateral=area.locator('[data-lateral220]')
 bounds=lateral.locator('[data-bounds235]')
 assert bounds.locator('summary').inner_text()==lines[0]
 lateral.locator('[data-floor224="2"]').fill('0')
 assert not bounds.count() and not pre.count()
 lateral.get_by_text('Dört yönü çöz',exact=True).tap()
 bounds.wait_for(timeout=20000)
 bounds.locator('summary').tap()
 updated=bounds.locator('summary,p').all_text_contents()
 assert updated[0]=='Ortak dışmerkezlik aralığı -306.25 … 393.75 cm'
 assert '2. Kat · 0 kN · Sınır uygulanmaz' in updated
 assert all('Üst (X yükü), Üst (Y yükü)' in line for line in updated[-2:])
 report.tap()
 assert '\n'.join(updated) in pre.text_content() and lines[0] not in pre.text_content()
 assert 'Yük +3 kN' in shear.nth(1).inner_text()
 assert 'Yük +8 kN' not in pre.text_content()
