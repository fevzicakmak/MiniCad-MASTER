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
 M=validateProject(reference68a.project('R1'));fi=0;const raw=reference68a.inputs(),a=live65d.run(raw,()=>{},true);
 window.test68={a,raw};
 const r=actions68(a,a.solutions[0],raw);
 return [r.sum,r.points[0].action,a.audit.raftMesh68.length,a.input.elements.find(e=>e.key===r.raft.element)]
 }"""))
 print(p.evaluate("""()=>{
 const {a,raw}=test68;
 const totals=a.solutions.map(c=>{
  const r=replay68(a,c,raw);
  if(!r.points.every(p=>Math.abs(p.P*4-(200.4075*c.g+27.38*(c.q-c.g)))<1e-6))throw Error('load');
  return r.result.reaction;
 });
 const c=a.solutions[0],i=a.audit.nodes.find(n=>n.element===a.input.foundations[0].key).dofs[2]-1;
 c.result.constraintReaction[i]+=1;
 let blocked=false;
 try{actions68(a,c,raw)}catch{blocked=true}
 if(!blocked)throw Error('tamper');
 c.result.constraintReaction[i]-=1;
 return totals
 }"""))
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
 p.get_by_text('3B çöz ve radyeye aktar').tap()
 p.get_by_text('Radye tepkisi',exact=False).first.wait_for(timeout=12000)
 p.get_by_label('Ortak E (MPa)').fill('29000')
 assert 'Radye tepkisi' not in p.locator('#manager').inner_text()
 print('live UI OK')
