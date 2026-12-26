from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 print(p.evaluate("""()=>{
 M=validateProject(reference68a.project('W2'));fi=0;
 const raw=reference68a.inputs(),saved=wallContinuity68cAudit;
 let blocked=false;
 try{live65d.run(raw,()=>{},true)}catch(e){blocked=e.message.includes('tekil')}
 const {a,audit}=wallTrial69(raw),pair=audit.pairs[0];
 if(!blocked||pair.lowerNodes!==3||pair.upperNodes!==3||Math.abs(pair.zM-3.2)>1e-7||wallContinuity68cEnabled||saved!==wallContinuity68cAudit)throw Error('W2');
 window.w69={a,audit,raw};
 return a.solutions.map(c=>c.result.totalReactionKN)
 }"""))
 print(p.evaluate("""()=>{
 const reports=wallReport69(w69,w69.raw);
 for(const c of w69.a.solutions){
  let stopped=false;try{actions68(w69.a,c,w69.raw)}catch(e){stopped=e.message.includes('Ortak temel')}
  if(!stopped)throw Error('transfer');
 }
 return reports.map(c=>c.interfaces.map(i=>[i.lower.force[2],i.upper.force[2],i.momentError]))
 }"""))
 Mbad=p.evaluate("""()=>{
 M=validateProject(reference68a.project('Wbad'));fi=0;
 try{wallTrial69(reference68a.inputs());return false}catch{return !wallContinuity68cEnabled}
 }""")
 assert Mbad
 p.evaluate("()=>{M=validateProject(reference68a.project('W2'));fi=0;window.test68={raw:reference68a.inputs()}}")
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 p.evaluate("""()=>{
 const {raw}=test68;
 const m=raw.elements[0],f=raw.foundations[0];
 const vals=['sentetik',30000,.2,25,f.ks,f.kx,f.ky,raw.psi,raw.h,...raw.elements.flatMap(e=>[e.g,e.q])];
 const fields=document.querySelectorAll('#manager input');
 vals.forEach((x,i)=>fields[i].value=x);
 fields[vals.length].checked=true;
 }""")
 p.get_by_text('Katlar arası perde bağlantısını dene').tap()
 p.get_by_text('Deneysel perde sürekliliği',exact=False).first.wait_for(timeout=20000)
 s=p.locator('#manager').inner_text()
 assert s.count('-111 / 111')==2 and s.count('-160,2 / 160,2')==2,s
 p.get_by_label('Ortak E (MPa)').fill('29000')
 assert 'alt/üst Fz' not in p.locator('#manager').inner_text()
 print('W2 UI OK')
