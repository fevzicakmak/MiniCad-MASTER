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
  panel220(out,r,()=>true);
 }""")
 box=p.locator('[data-lateral220]')
 box.locator('summary').tap()
 box.get_by_role('button',name='Yatay deneyi çalıştır').tap()
 lower=box.locator('[data-center222="1"]')
 lower.locator('summary').tap()
 text=lower.inner_text()
 assert text.index('Birikimli MZ -1.75 ')<text.index('Birikimli MZ -2.1875 ')
 assert 'Birikimli VX -2 kN' in text
 box.locator('select').select_option(label='+Y')
 assert lower.count()==0
 box.get_by_role('button',name='Yatay deneyi çalıştır').tap()
 lower.locator('summary').tap()
 assert 'Birikimli MZ 2.1875 ' in lower.inner_text()
