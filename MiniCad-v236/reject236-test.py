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
  const original=r.lateral220;
  r.lateral220=(...args)=>{const rows=original(...args);if(args[0]===1)rows[0].forces[1].reaction+=0.01;return rows};
  panel220(out,r,()=>true);
 }""")
 box=p.locator('[data-lateral220]')
 box.locator('summary').tap()
 btn=box.get_by_role('button',name='Yatay deneyi çalıştır')
 first=box.locator('[data-floor224="1"]')
 last=box.locator('[data-floor224="2"]')
 first.fill('2')
 last.fill('5')
 allbtn=box.get_by_role('button',name='Dört yönü çöz')
 states=box.locator('[data-direction229]')
 box.evaluate("""el=>{
  el.querySelector('button').click();
  window.initial229=Array.from(el.querySelectorAll('[data-direction229]'),e=>e.dataset.direction229);
 }""")
 assert p.evaluate('initial229')==['Çözülüyor','Bekliyor','Bekliyor','Bekliyor']
 box.get_by_text('Taban kesme dengesi sağlanmadı',exact=False).wait_for(timeout=20000)
 assert states.all_text_contents()==['+X · Tamamlandı','−X · Tamamlandı','+Y · Başarısız','−Y · Çalıştırılmadı']
 assert box.locator('[data-floor226]').count()==0
 box.evaluate("""el=>{el.querySelector('button').click();el.querySelector('input').dispatchEvent(new Event('input',{bubbles:true}))}""")
 p.wait_for_timeout(150)
 assert states.count()==0 and allbtn.is_enabled()
