from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for name in ['R1','R2']:
  result=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const m=modal84(reference68a.inputs(),true),r=gravity118(m);
   const a=balance161(m,r,'G+Q'),b=balance161(m,gravity118(m,{name:'G',g:1,q:0}),'G');
   const bad=balance161(m,{...r,vertical137:{...r.vertical137,load:r.vertical137.load+1}},'G+Q');
   return [a,b,bad.ok]
  }""",name)
  assert not result[2]
  for d in result[:2]:
   print(name,d['name'],d['rows'],d['residual'])
   assert d['ok'] and not d['realDesignAllowed']
   assert len(d['rows'])==len(p.evaluate('M.floors'))+1
   assert abs(d['delta'])<1e-8 and abs(d['residual'])<1e-6
 b.close()
