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
   const soil=foundation133(m,'G+Q',r,()=>true),rows=soil.contacts(),totals=soil.totals(),balances=soil.balances();
   const txt=soilReport133(rows,totals,balances);
   const bad=[...balances].reverse();
   try{soilReport133(rows,totals,bad);return false}catch(e){if(!e.message.includes('uyuşmuyor'))throw e}
   return balances.every(b=>txt.includes(balanceText162(b,M.floors))&&b.ok);
  }""",name)
  assert result
 b.close()
