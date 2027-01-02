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
   return [r.balances.map(b=>b.sources199),r.text]
  }""",name)
  cases,text=result
  for rows in cases:
   assert len(rows)==4
   parts=[p for r in rows for p in r['parts']]
   assert len(parts)==8 and len(set(p['id'] for p in parts))==4
   for r in rows:
    assert abs(r['diff'])<1e-8 and len(set(p['id'] for p in r['parts']))==2
    for p1 in r['parts']:
     assert any('['+p1['id']+']' in s and '['+r['id']+']' in s and 'Alt düğüm katkısı' in s for s in text.splitlines())
     assert abs(p1['value']+p1['force']*.25/(3 if name=='R1' else 3.3))<1e-8
     g=p1["geometry"]
     h=3 if name=="R1" else 3.3
     assert g["ok"] and max(abs(a-b) for a,b in zip(g["z"],[0,h-.25,h],strict=True))<1e-10
     assert abs(g["bottom"]-.25/h)<1e-10 and abs(g["top"]-(1-.25/h))<1e-10
     x=p1["balance"]
     assert x["ok"] and x["upper"]!=x["lower"]
     assert abs(x["value"]+p1["force"]*(1-.25/(3 if name=="R1" else 3.3)))<1e-8
     assert abs(x["value"]+p1["value"]+p1["force"])<1e-8
  assert text.count('Alt düğüm katkısı')==(16 if name=="R1" else 32)
  if name=='R1':
   for r in cases[0]:
    for part in r['parts']:
     assert abs(part['value']+(60+65.0275)/8*.25/3)<1e-8
  assert text.count("Düğüm dengesi sağlandı")==(16 if name=="R1" else 32)
  print(max(abs(p["balance"]["residual"]) for rows in cases for r in rows for p in r["parts"]))
  assert text.count("Kot oranı uyumlu")==(16 if name=="R1" else 32)
  print(max(p["geometry"]["diff"] for rows in cases for r in rows for p in r["parts"]))
  print(name,'OK')
 b.close()
