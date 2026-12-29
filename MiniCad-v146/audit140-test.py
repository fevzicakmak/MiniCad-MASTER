from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for name,heavy in [('R1',False),('R2',False),('R1',True)]:
  rows,results=p.evaluate("""([name,heavy])=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs();
   if(heavy)raw.elements.find(t=>t.label.includes(' / K')).q=500;
   const m=modal84(raw,true),r=gravity118(m),s=foundation133(m,'G+Q',r,()=>true);
   return [s.contacts(),s.totals()];
  }""",[name,heavy])
  for key,r in zip(['g','q'],results):
   pts=[t[key] for t in rows]
   a,x,y,pressure=np.array([[t[k] for k in ['area','x','y','pressureKPa']] for t in pts]).T
   w=a*pressure
   center=np.average([x,y],axis=1,weights=a)
   delta=np.average([x,y],axis=1,weights=w)-center
   assert "center" in r,r.get("reason139")
   m=r["moment140"]
   moments=np.cross(np.column_stack([x-center[0],y-center[1],np.zeros_like(x)]),np.column_stack([np.zeros_like(x),np.zeros_like(x),w])).sum(axis=0)[:2]
   assert m["ok"] and not m["realDesignAllowed"]
   np.testing.assert_allclose([m["mx"],m["my"]],moments,rtol=1e-10,atol=1e-8)
   print(name,key,moments,[v["residual"] for v in m["axes"]])
   np.testing.assert_allclose([r["center"]["x"],r["center"]["y"]],center,atol=1e-8,rtol=0)
   np.testing.assert_allclose([r["ex"],r["ey"],r["e"]],[*delta,np.linalg.norm(delta)],atol=1e-8,rtol=0)
   expected=[a.sum(),a[w>0].sum(),w.sum(),np.average(x,weights=w),np.average(y,weights=w)]
   np.testing.assert_allclose([r[k] for k in ['area','active','force','x','y']],expected,rtol=1e-10,atol=1e-9)
   print(name,heavy,key,r['active'],r['force'],r['residual'],r['delta'])
   assert r['ok'] and not r['realDesignAllowed']
   assert (r['active']<r['area'])==(heavy and key=='q')
 b.close()
