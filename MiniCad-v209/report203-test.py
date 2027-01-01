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
   M.floors[0].e.find(e=>e.type==='Kiriş').h=65;
   const r=static181(reference68a.inputs(),()=>true);
   return [r.balances.map(b=>b.sources199),r.text]
  }""",name)
  cases,text=result
  h=3 if name=='R1' else 3.3
  for rows in cases:
   parts=[p for r in rows for p in r['parts']]
   assert sorted(p['project']['depth'] for p in parts)==[50]*6+[65]*2
   for p1 in parts:
    r=p1['project']
    assert r['ok'] and r['diff']<1e-7
    np.testing.assert_allclose(p1['geometry']['z'],[0,h-r['depth']/200,h],rtol=0,atol=1e-7)
  assert text.count('Proje kotları uyumlu')==(16 if name=="R1" else 32)
  print(name,max(p['project']['diff'] for rows in cases for r in rows for p in r['parts']))
 b.close()
