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
  assert p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const res=gravity118(modal84(reference68a.inputs(),true));
   const g=contributions124(res.frames,res.supports121()).at(-1);
   const a=g.axes[0],host=document.createElement('div');
   let valid=true;
   preview125(host,g,{...a,leaders:a.rows.map(r=>r.element)},()=>valid);
   const count=()=>host.querySelectorAll('[data-role=highlight]').length;
   const sel=host.querySelector('select');
   if(count()!==2||host.innerHTML.includes('NaN')||!sel)throw Error(host.innerHTML.slice(0,260));
   sel.selectedIndex=1;sel.onchange();
   if(count()!==1)throw Error('selection');
   host.querySelector('[data-role=beam]').dispatchEvent(new Event('click'));
   if(sel.selectedIndex!==2)throw Error('tap');
   valid=false;sel.onchange();
   return !host.querySelector('svg')&&fi===0;
  }""",name)
 b.close()
