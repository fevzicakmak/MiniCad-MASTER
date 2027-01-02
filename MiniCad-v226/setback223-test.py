from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 cases=p.evaluate("""()=>{
  const m=reference68a.project('L1');
  const upper=JSON.parse(JSON.stringify(m.floors[0]).replaceAll('L1-0-','L1-1-'));
  upper.name='Üst';upper.ground=false;upper.e=upper.e.filter(e=>e.type!=='Temel');
  m.floors.push(upper);
  const roof=reference68a.project('R3').floors[2];
  m.floors.push(roof);
  M=validateProject(m);fi=0;
  const r=static181(reference68a.inputs(),()=>true);
  return [0,1].flatMap(axis=>[-.25,0,.25].map(e=>({axis,e,rows:r.lateral220(axis,e)})));
 }""")
 assert len(cases)==6
 errors=[]
 for case in cases:
  axis=case['axis']
  assert len(case['rows'])==2
  for floor,r in enumerate(case['rows'],1):
   # Mid-level: 8 posts on 3.5 m grid, top: one square bay.
   ref=3.5 if floor==1 else 1.75
   centers=[24.5/8,1.75][floor-1:]
   target=sum((v+case['e']-ref)*(1 if axis==0 else -1) for v in centers)
   assert r['floor']==floor and r['ok']
   assert [x['floor'] for x in r['arms']]==list(range(2,floor-1,-1))
   errors.append([abs(r['forces'][axis]['reaction']+len(centers)),abs(r['moments'][2]['reaction']-target)])
 print(np.max(errors,axis=0))
 assert np.max(errors)<1e-6
