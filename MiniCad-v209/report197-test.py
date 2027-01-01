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
   return [r.balances.map(b=>b.transfer197),r.text]
  }""",name)
  cases,text=result
  expected={'R1':[[337.5,173.0275],[387.5,200.4075]],'R2':[[303.75,165.29,157.29],[348.75,188.97,180.97]]}
  for rows,loads in zip(cases,expected[name],strict=True):
   for i,(r,v) in enumerate(zip(rows,loads,strict=True)):
    assert r['floor']==i-1 and r['ok']
    assert abs(r['load']+v)<1e-8 and abs(r['residual'])<1e-8
    assert abs(r['link']-(v if i else -sum(loads[1:])))<1e-8
    assert abs(r['spring']-(0 if i else sum(loads)))<1e-8
  assert sum('Net bağlantı ' in line and ' · Fark ' in line for line in text.splitlines())==2*len(rows)
  print(name,max(abs(r['residual']) for rows in cases for r in rows))
 b.close()
