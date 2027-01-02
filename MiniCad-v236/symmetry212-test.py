from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 rows=p.evaluate("""()=>{
 const m=reference68a.project('W2');
 for(const f of m.floors){
 const [l,r]=f.e.filter(e=>e.type==='Perde');
 l.a=[1,1];l.b=[1,2];r.a=[3,2];r.b=[3,1];
 }
 M=validateProject(m);fi=0;
 const raw=reference68a.inputs(),t=wallTrial69(raw);
 wallReport69(t,raw);
 const rows=mixed211(t.a,amBuild());
 panel211(document.body,rows,M.floors);
 return rows
 }""")
 assert len(rows)==2
 for r in rows:
  assert r['ok'] and r['boundary']['ok']
  upper=[e for g in r['boundary']['groups'] for e in g['elements'] if e['floor']==1]
  assert len(upper)==4
  for kind in ['Perde','Kolon']:
   x,y=[e['value'] for e in upper if e['type']==kind]
   assert abs(x-y)<=1e-6*max(abs(x),abs(y))
   print(r['name'],kind,x,y)
  assert abs(sum(e['value'] for e in upper)-r['demand'])<1e-7
  box=p.locator(f'[data-boundary212="{r["name"]}"]')
  text=box.text_content()
  assert 'Perde sürekliliği' in text and 'Kolon sürekliliği' in text
  assert all(e['id'] in text for e in upper)
  assert 'Aktarılan toplam' in text
