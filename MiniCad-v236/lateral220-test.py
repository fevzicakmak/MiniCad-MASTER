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
   return [0,1].map(i=>r.lateral220(i));
  }""",n)
  for axis,rows in enumerate(cases):
   assert len(rows)==n-1
   for r in rows:
    k=n-r['floor']
    moment=(2.8 if n==2 else 3)*k*(k+1)/2
    V=r['forces'][axis]['reaction']
    T=r['moments'][1-axis]['reaction']
    print(n,axis,k,V,T,flush=True)
    assert r['ok'] and abs(V+k)<1e-6 and abs(T-(-1 if axis==0 else 1)*moment)<1e-6
