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
  M=validateProject(m);fi=0;
  const r=static181(reference68a.inputs(),()=>true);
  return [0,1].flatMap(axis=>[-.25,0,.25].map(e=>({axis,e,row:r.lateral220(axis,e)[0]})));
 }""")
 assert len(cases)==6
 for case in cases:
  r=case['row']
  axis=case['axis']
  # 3 x 3 columns minus the far corner, both coordinates in metres
  mean=(3*10.5-7)/8
  lever=mean+case['e']-3.5
  target=lever*(1 if axis==0 else -1)
  print(axis,case['e'],target,r['moments'][2]['reaction'])
  assert r['ok'] and abs(r['arms'][0]['arm']-lever)<1e-8
  assert abs(r['moments'][2]['reaction']-target)<1e-6
