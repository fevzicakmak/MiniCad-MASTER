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
  rows,results,c=p.evaluate("""([name,heavy])=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs();
   if(heavy)raw.elements.find(t=>t.label.includes(' / K')).q=500;
   const m=modal84(raw,true),r=gravity118(m),s=foundation133(m,'G+Q',r,()=>true);
   const rows=s.contacts(),t=s.totals();const result=compare141(rows,t);t[0].moment140.mx+=1;try{compare141(rows,t)}catch{return [rows,s.totals(),result]}throw Error("mismatch")
  }""",[name,heavy])
  assert not c['realDesignAllowed']
  for kind,group in c['groups'].items():
   terms=[]
   for r in rows:
    g,q=r['g'],r['q']
    before,after=g['pressureKPa']>0,q['pressureKPa']>0
    if kind!={(True,True):'compressed',(True,False):'opened',(False,True):'closed',(False,False):'open'}[before,after]:continue
    df=g['area']*(q['pressureKPa']-g['pressureKPa'])
    center=results[0]['center']
    v=np.cross([g['x']-center['x'],g['y']-center['y'],0],[0,0,df])
    terms.append([g['area']*(after-before),df,v[0],v[1]])
   assert len(terms)==group['count']
   np.testing.assert_allclose([group[k] for k in ['area','force','mx','my']],np.sum(terms,axis=0) if terms else np.zeros(4),atol=1e-8,rtol=1e-10)
  print(name,heavy,c['diff'],max(map(abs,c['errors'].values())))
  if heavy:print(c['groups'])
 b.close()
