from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for n in [2,5]:
  cases=p.evaluate("""n=>{
   M=validateProject(reference68a.project('R'+n));fi=0;
   const r=static181(reference68a.inputs(),()=>true);
   return [0,1].flatMap(axis=>[-.25,0,.25].map(e=>({axis,e,rows:r.lateral220(axis,e)})));
  }""",n)
  errors=[]
  for case in cases:
   axis=case['axis']
   assert len(case['rows'])==n-1
   for r in case['rows']:
    k=n-r['floor']
    target=k*case['e']*(1 if axis==0 else -1)
    errors.append(abs(r['moments'][2]['reaction']-target))
    assert r['ok'] and abs(r['forces'][axis]['reaction']+k)<1e-6
    assert abs(r['moments'][1-axis]['reaction']-(1 if axis else -1)*(2.8 if n==2 else 3)*k*(k+1)/2)<1e-6
  print(n,len(errors),max(errors))
  assert max(errors)<1e-6
