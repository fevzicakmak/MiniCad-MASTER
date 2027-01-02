from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 p.on("console",lambda msg: print(msg.text) if msg.text.startswith("[[") else None)
 for name in ['R1','R2']:
  result=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const r=static181(reference68a.inputs(),()=>true);
   return [r.balances.map(b=>b.columns198),r.text]
  }""",name)
  cases,text=result
  for rows,total in zip(cases,([173.0275,200.4075] if name=='R1' else [322.58,369.94]),strict=True):
   assert len(rows)==4 and len({r['id'] for r in rows})==4 ,rows
   assert abs(sum(r['base'] for r in rows)-total)<1e-8
   for r in rows:
    assert abs(r['end']-r['base']-r['offset'])<1e-8 and abs(r['other'])<1e-8
    assert '['+r['id']+']' in text
   print(name,total,sum(r['offset'] for r in rows))
  if name=='R1':
   assert abs(sum(r['offset'] for r in cases[0])+(60+65.0275)*.25/3)<1e-8
  assert text.count('Bağlı kolonlar toplamı')==2
 b.close()
