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
 const f={lengthM:6,localUniform:[0,0,-10],localEndForces:[0,0,30,0,0,0,0,0,30,0,0,0]};
 if(cut80(f,3)[4]!==-45||cut80(f,6)[2]!==30)throw Error('simple');
 M=validateProject(reference68a.project('R1'));fi=0;
 const b=F().e.find(e=>e.type==='Kiriş');
 b.beam54={P:20,d:1,pKind:'Q',q:0};
 const raw={...reference68a.inputs(),points74:true},a=live65d.run(raw,()=>{},true);
 const rows=frames80(a,raw);
 for(const r of rows){
  const parts=r.parts.filter(p=>p.element.name===b.name);
  if(parts.length!==2)throw Error('split');
  const [l,h]=parts.map(p=>p.f);
  const v=cut80(l,l.lengthM),w=cut80(h,0);
  const n=a.audit.nodes.find(n=>n.element===l.element&&n.xyzM[0]===1),c=a.solutions[rows.indexOf(r)];
  if(v.some((value,i)=>Math.abs(value-w[i]-c.result.constraintReaction[n.dofs[i]-1]+(i===2?20*c.q:0))>1e-6))throw Error("joint");
 }
 return 'cuts OK'
 }"""))
 print(p.evaluate("""()=>{
 const box=document.createElement('div');
 const f={lengthM:6,localUniform:[0,0,-10],localEndForces:[0,0,30,0,0,0,0,0,30,0,0,0],extrema:{My:{min:{value:-45,x:3},max:{value:0,x:0}}}};
 chart80(box,f,4,String);
 if(!box.textContent.includes('My = -45'))throw Error('peak');
 box.querySelectorAll('button')[1].click();
 if(!box.textContent.includes('x = 0 m'))throw Error('zero');
 return 'chart OK'
 }"""))
 p.evaluate("()=>{M=validateProject(reference68a.project('R2'));fi=0;window.test68={raw:reference68a.inputs()}}")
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
 p.get_by_text('3B çöz ve çubuk kuvvetlerini incele').tap()
 p.get_by_text('Kiriş ve kolon kesit kuvvetleri').wait_for(timeout=15000)
 p.get_by_label('Sonuç katı',exact=True).select_option(index=1)
 p.get_by_label('Yük birleşimi',exact=True).select_option(index=1)
 el=p.get_by_label('Taşıyıcı eleman',exact=True)
 for name in ['Kolon','Kiriş']:
  idx=el.evaluate('(s,n)=>[...s.options].findIndex(o=>o.text.includes(n))',name)
  el.select_option(index=idx)
  for k in range(6):
   p.get_by_label('Diyagram bileşeni',exact=True).select_option(index=k)
   assert p.locator('#manager table tr').count()==7
 chart=p.get_by_label('Mz diyagramı',exact=True)
 chart.tap(position={'x':30,'y':35})
 assert float(p.get_by_label('Parça üzerinde kesit').input_value())<1
 p.get_by_label('Ortak E (MPa)').fill('29000')
 assert not el.count()
 print('R2 UI OK')
