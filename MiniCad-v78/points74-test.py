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
 M=validateProject(reference68a.project('R1'));fi=0;
 const b=F().e.find(e=>e.type==='Kiriş');
 b.beam54={q:0,P:20,d:1,pKind:'Q'};
 const d=amBuild(),n=d.members.length,r=points74(d);
 if(d.members.length!==n+1||r.length!==1||!r[0].xyz.every(Number.isFinite))throw Error('split');
 return r
 }"""))
 print(p.evaluate("""()=>{
 const raw=reference68a.inputs();raw.points74=true;
 const a=live65d.run(raw,()=>{},true);
 if(live65d.current(a,{...raw,points74:false}))throw Error('hash');
 return a.solutions.map(c=>{const r=replay68(a,c,raw);return [r.result.reaction,r.points.map(p=>p.P)]})
 }"""))
 print(p.evaluate("""()=>{
 const b=F().e.find(e=>e.type==='Kiriş');
 const solve=(d,kind)=>{
  b.beam54.d=d;b.beam54.pKind=kind;
  const raw={...reference68a.inputs(),points74:true};
  const a=live65d.run(raw,()=>{},true);
  const r=a.solutions.map(c=>replay68(a,c,raw));
  const p=r[0].points;
  const moment=p.reduce((s,x)=>s+x.My+x.P*x.x,0);
  if(Math.abs(moment-200.4075*2-d*20)>1e-5||Math.abs(r[1].result.reaction-838.5465-(kind==='Q'?32:28))>1e-5)throw Error('moment '+moment);
  return p[0].P-p[1].P;
 };
 if(!(solve(1,'Q')>0&&solve(3,'G')<0))throw Error('direction');
 return 'station shift OK'
 }"""))
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 p.get_by_label('Tekil kiriş yükleri',exact=True).select_option(index=1)
 p.evaluate("""()=>{
 const raw=reference68a.inputs(),f=raw.foundations[0],fields=document.querySelectorAll('#manager input');
 ['test',30000,.2,25,f.ks,f.kx,f.ky,raw.psi,raw.h,...raw.elements.flatMap(e=>[e.g,e.q])].forEach((x,i)=>fields[i].value=x);
 fields[fields.length-1].checked=true
 }""")
 p.get_by_text('3B çöz ve radyeye aktar').tap()
 p.get_by_text('Radye tepkisi',exact=False).first.wait_for(timeout=12000)
 p.get_by_text('Aktarılan kiriş yükleri',exact=False).tap()
 assert 'A ucundan 3 m' in p.locator('#manager').inner_text()
 p.get_by_label('Tekil kiriş yükleri',exact=True).select_option(index=0)
 assert 'Radye tepkisi' not in p.locator('#manager').inner_text()
 print('UI OK')
 print(p.evaluate("""()=>{
 M=validateProject(reference68a.project('R2'));fi=0;
 const raw=reference68a.inputs(),base=live65d.run(raw,()=>{},true);
 M.floors.forEach((f,i)=>{
  const b=f.e.find(e=>e.type==='Kiriş'&&Math.abs(pt(e.a,M)[i]-pt(e.b,M)[i])>1);
  b.beam54={q:0,P:i?11:7,d:i?1.7:2,pKind:i?'G':'Q'};
 });
 const r={...reference68a.inputs(),points74:true},a=live65d.run(r,()=>{},true);
 return a.solutions.map((c,i)=>{
  const delta=replay68(a,c,r).result.reaction-base.solutions[i].result.totalReactionKN;
  if(Math.abs(delta-11*c.g-7*c.q)>1e-6)throw Error('R2 '+delta);
  return delta;
 })
 }"""))
