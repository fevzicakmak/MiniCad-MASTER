from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 p.evaluate("""()=>{
  M=validateProject(reference68a.project('R2'));fi=0;
  const out=document.createElement('div');document.body.append(out);
  show181(out,static181(reference68a.inputs(),()=>true),()=>true);
  out.scrollIntoView();
 }""")
 box=p.locator('[data-lateral220]')
 box.locator('summary').tap()
 btn=box.get_by_role('button',name='Yatay deneyi çalıştır')
 btn.tap()
 assert 'VX -1 kN' in box.inner_text() and 'MY -2.8 kN·m' in box.inner_text()
 box.locator('select').select_option(label='+Y')
 assert 'VX -1' not in box.inner_text()
 btn.tap()
 assert 'VY -1 kN' in box.inner_text() and 'MX 2.8 kN·m' in box.inner_text()
 shift=box.locator("[data-shift221]")
 for e,expected in [("25","MZ -0.25"),("-25","MZ 0.25"),("300","kolon sınırını"),("","cm olarak")]:
  shift.fill(e)
  assert "VY -1" not in box.inner_text()
  btn.tap()
  assert expected in box.inner_text(),box.inner_text()
 shift.fill("25")
 btn.tap()
 detail=box.locator("[data-center222]")
 detail.locator("summary").tap()
 assert "X kolu 25 cm" in detail.inner_text() and "MZ tepkisi -0.25" in detail.inner_text()
 shift.fill("0")
 assert detail.count()==0
 p.evaluate('M.title+="!"')
 box.wait_for(state='detached',timeout=2000)
