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
   return [r.cuts,r.text,r.continuity]
  }""",name)
  cuts,text,columns=result
  if name=='R1':
   assert not cuts
   continue
  assert len(cuts)==2
  for row,key,target in zip(cuts,['G','G+Q'],[157.29,180.97]):
   assert row['name']==key and row['count']==row['total']==4
   total=sum(next(x['u']['direct'] for x in c['loads'] if x['name']==key) for c in columns)
   assert abs(total-row['direct'])<1e-8 and abs(target-row['demand'])<1e-8
   assert max(abs(row[k]) for k in ['gap','other','residual','spring'])<1e-8
   assert row['label']+' · Toplamlar eşleşti' in text
   a=row["audit"]
   assert a["ok"] and abs(a["sum"]-target)<1e-8 and abs(a["delta"])<1e-8
   assert abs(a["unverified"])<1e-8 and a["imbalance"]<1e-8
   assert len(a["groups"])==1 and a["groups"][0]["count"]==4
   assert row["label"]+" · Kolon sürekliliği · 4 kısıt" in text
   print(a)
   print(key,row['gap'],row['residual'])
 b.close()
