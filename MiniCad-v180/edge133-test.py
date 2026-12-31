from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for name in ['R1']:
  runs=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs();raw.elements.find(t=>t.label.includes(' / K')).q=500;const model=modal84(raw,true);
   return [0,1].map(q=>{
    const load=q?'G+Q':'G',res=gravity118(model,{name:load,g:1,q});
    let valid=true;
    const s=foundation133(model,load,res,()=>valid),rows=s.contacts();
    valid=false;
    try{s.contacts()}catch{return rows}
    throw Error('stale');
   });
  }""",name)
  assert runs[0]==runs[1]
  assert sum(t["change"]=="opened" for t in runs[0])==39
  for t in runs[0]:
   for r in [t['g'],t['q']]:
    np.testing.assert_allclose(r['reactionKN'],r['k']*max(0,r['downM']),atol=1e-9,rtol=1e-9)
  print(name,len(runs[0]),sum(t['change']!='same' for t in runs[0]))
 b.close()
