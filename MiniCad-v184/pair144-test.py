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
  frames=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const m=modal84(reference68a.inputs(),true);
   const g=gravity118(m,{name:'G',g:1,q:0}),q=gravity118(m);
   const a=foundation133(m,'G',g,()=>true),b=foundation133(m,'G+Q',q,()=>true);
   return g.frames.map(f=>{
    const h=q.frames.find(x=>x.id===f.id);
    return [f.type,f.localEndForces,h.localEndForces,a.ends(f),b.ends(h)]
   })
  }""",name)
  assert {'Kolon','Kiriş'}<=set(r[0] for r in frames)
  for typ,g,q,a,peer in frames:
   assert a==peer
   for i,r in enumerate(a):
    np.testing.assert_allclose([r['g'],r['q'],r['delta']],np.array([g[i],q[i],q[i]-g[i]])*(-1 if i<6 else 1),atol=1e-8,rtol=1e-10)
  print(name,len(frames))
 b.close()
