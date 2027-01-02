from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 p.on("console",lambda msg: print(msg.text) if msg.text.startswith("[[") else None)
 for name in ['R1','R2']:
  result=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const r=static181(reference68a.inputs(),()=>true);
   const m=modal84(reference68a.inputs(),true);
   const k=m.system90,fs=gravity118(m).frames;
   const broken={...k,constraints:k.constraints.filter(c=>c.kind!=='continuity-column-column'||c.unit!=='rad')};
   return [r.continuity,r.text,continuity206(M,fs,broken)]
  }""",name)
  rows,text,broken=result
  if name=='R1':
   assert rows==[] and 'Üst kat kolonu yok' in text
  else:
   assert len(rows)==len(broken)==4
   for i,(r,bad) in enumerate(zip(rows,broken)):
    assert r['ok'] and r['text'] in text and '3.3 m' in r['text']
    assert r['upper']==f'1:{i}:R2-1-{i}' and r['lower']==f'0:{i}:R2-0-{i}'
    assert bad['missing']==['Rx','Ry','Rz'] and not bad['ok']
  print(name,len(rows))
 b.close()
