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
 const raw=reference68a.inputs(),t=wallTrial69(raw,true);
 const out=document.createElement('div');
 document.body.append(out);
 panel215(out,raw,t.a,mixed211(t.a,amBuild()),()=>true);
 const btn=out.querySelector('button');
 btn.click();
 const text=out.innerText;
 M.title+='!';
 btn.click();
 return [text,out.innerText];
 }""")
 print(rows[0][:170])
 assert rows[0].count('Fark ')==8 and 'Girdiler değişti' in rows[1] and 'Fark ' not in rows[1]
