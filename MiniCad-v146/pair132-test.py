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
  rows=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const m=modal84(reference68a.inputs(),true),results=[];
   for(const q of [0,1]){
    const load=q?'G+Q':'G',res=gravity118(m,{name:load,g:1,q});
    const pair=pair132(m,load,()=>true);
    for(const g of contributions124(res.frames,res.supports121())){
     for(const a of g.axes){
      const keys=a.rows.map(r=>r.element).sort();
      for(const r of pair(g,a,keys))results.push([r.G.value,r.GQ.value,r.diff.value]);
     }
    }
   }
   return results;
  }""",name)
  x,y=np.split(np.array(rows),2)
  assert len(x)>0
  np.testing.assert_allclose(x,y,atol=1e-9,rtol=1e-10)
  np.testing.assert_allclose(x[:,1]-x[:,0],x[:,2],atol=1e-9)
  print(name,len(x))
 b.close()
