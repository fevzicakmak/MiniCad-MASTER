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
  return [0,1].flatMap(axis=>[[2,5],[0,3],[4,0]].map(f=>({axis,f,rows:r.lateral220(axis,.25,f,-1)})));
 }""")
 assert len(cases)==6
 errors=[]
 for case in cases:
  axis=case['axis']
  assert len(case['rows'])==2
  for floor,r in enumerate(case['rows'],1):
   a,b=case['f']
   if floor==1:
    shear=a+b
    twist=a*(-.4375+.25)+b*(-1.75+.25)
    overturn=3*a+6*b
   else:
    shear=b
    twist=b*.25
    overturn=3*b
   sign=-1 if axis==0 else 1
   assert r['ok'] and r['floor']==floor
   errors.append([abs(r['forces'][axis]['reaction']-shear),abs(r['moments'][2]['reaction']-sign*twist),abs(r['moments'][1-axis]['reaction']+sign*overturn)])
 print(np.max(errors,axis=0))
 assert np.max(errors)<1e-6
