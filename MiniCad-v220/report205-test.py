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
   return [r.coverage,r.text,r.balances.map(b=>b.upper205)]
  }""",name)
  rows,text,cases=result
  assert all(r['status']=='Eşleşti' for r in rows),rows[-1]
  expected={(r['id'],r['node']) for r in rows if r['floor']==1}
  assert len(expected)==(8 if name=='R2' else 0)
  for cols in cases:
   parts=[p for c in cols for p in c['parts']]
   assert len(parts)==len(expected) and {(p1['id'],p1['node']) for p1 in parts}==expected
   for p1 in parts:
    assert p1['balance']['ok'] and p1['geometry']['ok'] and p1['project']['ok']
    np.testing.assert_allclose(p1['geometry']['z'],[3.3,5.85,6.1],rtol=0,atol=1e-8)
    assert abs(p1['value']+p1['force']*.25/2.8)<1e-8
  assert text.count('Dolaylı bağlantı · ')==2*len(expected)
  print(name,len(expected))
 b.close()
