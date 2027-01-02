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
 btn=box.get_by_role('button',name='Yatay deneyi çalıştır')
 first=box.locator('[data-floor224="1"]')
 last=box.locator('[data-floor224="2"]')
 first.fill('2')
 last.fill('5')
 btn.tap()
 text=box.inner_text()
 assert 'VX -7 kN' in text and 'MY -36 kN·m' in text and 'MZ -9.625 kN·m' in text,text
 shift=box.locator('[data-shift221]')
 shift.fill('25')
 for direction,axis,v,m,z in [('−X','Y','VX 7','MY 36','MZ 7.875'),('−Y','X','VY 7','MX -36','MZ -7.875'),('+X','Y','VX -7','MY -36','MZ -7.875')]:
  box.locator('select').select_option(label=direction)
  assert 'Dengede' not in box.inner_text() and shift.input_value()=='25'
  btn.tap()
  text=box.inner_text()
  assert all(t in text for t in [v+' kN',m+' kN·m',z+' kN·m','Dışmerkezlik · '+axis]),text
