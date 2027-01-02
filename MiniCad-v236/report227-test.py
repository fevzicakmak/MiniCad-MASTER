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
  const r=static181(reference68a.inputs(),()=>true);
  const out=document.createElement('div');document.body.append(out);
  mgr.hidden=false;show181(out,r,()=>true);
 }""")
 box=p.locator('[data-lateral220]')
 box.locator('summary').tap()
 btn=box.get_by_role('button',name='Yatay deneyi çalıştır')
 first=box.locator('[data-floor224="1"]')
 last=box.locator('[data-floor224="2"]')
 first.fill('2')
 last.fill('5')
 allbtn=box.get_by_role('button',name='Dört yönü çöz')
 allbtn.tap()
 row=box.locator('[data-floor226="1"]')
 row.wait_for(timeout=30000)
 report=p.get_by_role('button',name='Temel teması · G ve G+Q').last
 report.click()
 pre=p.locator('[data-connection="131"]').last
 text=pre.inner_text()
 assert 'Dışmerkezlik 0 cm · Başlangıç değeri' in text and 'Kat yükü 2 kN · Elle girildi' in text
 assert 'Kat yükü 2 kN' in text and 'Kat yükü 5 kN' in text and 'Kritik +X (-7 kN)' in text
 with p.expect_download() as download:
  p.get_by_text('Raporu indir (.txt)',exact=True).last.click()
 assert download.value.path().read_text()==pre.text_content()
 first.fill('3')
 assert pre.count()==0
 report.click()
 assert 'Dört yön · Kat tepkileri' not in pre.inner_text()
 allbtn.tap()
 row.wait_for(timeout=30000)
 assert pre.count()==0
 report.click()
 assert 'Kritik +X (-8 kN)' in pre.inner_text()
 box.locator('[data-shift221]').fill('')
 allbtn.tap()
 assert 'tamamlanamadı' in box.inner_text()
 report.click()
 assert 'Dört yön · Kat tepkileri' not in pre.inner_text()
 p.evaluate("M.floors[1].name='Yeni'")
 box.wait_for(state='detached')
 assert pre.count()==0
