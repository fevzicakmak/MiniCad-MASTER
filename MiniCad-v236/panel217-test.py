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
 const raw=reference68a.inputs(),before=JSON.stringify([M,raw]),t=wallTrial69(raw,true);
 const out=document.createElement('div');document.body.append(out);
 panel217(out,raw,t.a,mixed211(t.a,amBuild()),()=>true);
 const btn=out.querySelector('button'),select=out.querySelector('select');
 btn.click();
 const text=out.textContent;
 if(before!==JSON.stringify([M,raw]))throw Error('Girdi değişti');
 select.selectedIndex=1;select.dispatchEvent(new Event('change'));
 if(out.textContent.includes('Ek yük'))throw Error('Eski sonuç');
 M.title+='!';btn.click();
 return [text,out.textContent]
 }""")
 print(rows[0][:350])
 assert 'Ek yük 13.69 kN' in rows[0] and 'Ek yük 21.904 kN' in rows[0]
 assert 'Girdiler değişti' in rows[1]
