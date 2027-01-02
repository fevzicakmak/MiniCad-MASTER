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
 start=p.get_by_text('Statik ön incelemeyi başlat',exact=False)
 start.tap()
 p.get_by_text('Dört yönü durdur',exact=True).tap(timeout=20000)
 again=p.get_by_text('Aynı girdilerle yeniden başlat',exact=True)
 again.wait_for()
 assert not p.locator('[data-batch181],[data-connection]').count()
 assert 'Çalıştırılmadı' in p.locator('[data-direction229]').last.inner_text()
 assert loads.first.input_value()=='2' and loads.last.input_value()=='5'
 again.tap()
 area=p.locator('[data-batch181]')
 area.wait_for(timeout=25000)
 states=p.locator("[data-direction229]")
 assert states.all_text_contents()==[d+" · Tamamlandı" for d in ["+X","−X","+Y","−Y"]]
 report=area.get_by_text('Temel teması · G ve G+Q',exact=True)
 report.tap()
 pre=area.locator('[data-connection]')
 text=pre.inner_text()
 assert 'Kritik +X (-7 kN)' in text
