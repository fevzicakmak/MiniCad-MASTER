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
 assert p.evaluate("""()=>{
 const {a,raw}=w69,rows=a.audit.constraints;
 const ids=new Set(a.audit.nodes.filter(n=>n.element===a.input.foundations[0].key).flatMap(n=>n.dofs));
 rows.push(rows.find(r=>r.terms.some(t=>ids.has(t.dof))&&r.terms.some(t=>!ids.has(t.dof))));
 try{actions68(a,a.solutions[0],raw,true);return false}catch(e){return e.message.includes('belirsiz')}finally{rows.pop()}
 }""")
 print(p.evaluate("""()=>{const {a,raw}=w69;return a.solutions.map(c=>actions68(a,c,raw,true).points.map(p=>p.P))}"""))
 print(p.evaluate("""()=>{
 const {a,raw}=w69;
 return a.solutions.map(c=>{
 const {points,result}=replay68(a,c,raw,true);
 const near=(x,y)=>Math.abs(x-y)<1e-6;
 if(!near(result.reaction,1586.01*c.g+298.72*c.q)||!near(points.reduce((s,p)=>s+p.P,0),978.51*c.g+208.72*c.q)||!points.slice(-2).every(p=>near(p.P,4*6.2*(7.25*c.g+2*c.q))))throw Error('gross');
 return result.reaction;
 });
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
 p.get_by_text('Perdeli modeli radyeye aktar · deney').tap()
 p.get_by_text('Radye tepkisi',exact=False).first.wait_for(timeout=20000)
 p.get_by_text('1.4G+1.6Q',exact=True).tap()
 s=p.locator('#manager').inner_text()
 assert s.count('Radye tepkisi')==2 and s.count('Eksenel çekme')==2,s
 p.get_by_label('Ortak E (MPa)').fill('29000')
 assert 'Radye tepkisi' not in p.locator('#manager').inner_text()
 print('W2 UI OK')
