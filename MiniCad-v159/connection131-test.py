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
   for(const a of g.axes){
    const keys=a.rows.map(r=>r.element);
    const text=connection131(g,a,'G',keys,()=>true);
    if(!text.includes(g.id)||!keys.every(k=>text.includes(k)))return false;
    for(const [list,live] of [[keys,false],[[],true],[['bad'],true]]){
     let rejected=false;
     try{connection131(g,a,'G',list,()=>live)}catch{rejected=true}
     if(!rejected)return false;
    }
   }
   return true;
  }""",name)
 b.close()
