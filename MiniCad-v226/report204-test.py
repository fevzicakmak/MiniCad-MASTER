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
   return [r.coverage,r.text]
  }""",name)
  rows,text=result
  print(name,[(r['floor'],r['status']) for r in rows])
  assert len(rows)==(8 if name=='R1' else 16)
  assert len(set((r['id'],r['side']) for r in rows))==len(rows)
  for r in rows:
   assert r['text'] in text and r['status']=='Eşleşti'
 b.close()
