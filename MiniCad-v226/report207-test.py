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
   return [r.continuity,r.text]
  }""",name)
  rows,text=result
  assert len(rows)==(0 if name=='R1' else 4)
  if not rows: continue
  for j,expected in enumerate([157.29,180.97]):
   data=[row['loads'][j] for row in rows]
   total=sum(x['u']['direct'] for x in data)
   print(j,total,max(abs(v) for x in data for v in x['residual']))
   assert abs(total-expected)<1e-8
   for x in data:
    assert x['ok'] and x['text'] in text
    assert abs(x['l']['direct']+x['u']['direct'])<1e-8
    for side in ['u','l']:
     r=x[side]
     assert abs(r['direct']+r['other']-r['net'])<1e-8
 b.close()
