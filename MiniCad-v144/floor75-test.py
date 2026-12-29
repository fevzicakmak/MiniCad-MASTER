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
 const nodes=new Map([[0,0],[400,0],[400,300],[0,300]].map((xyz,i)=>[i,{xyz}]));
 const test=(x,y)=>distribute75({x,y},[[0,1,2],[0,3,2]],nodes);
 if(test(200,150).length!==2||test(500,200)!==null||test(300,75).some((p,i)=>p.w!==[.25,.5,.25][i]))throw Error('shape');
 try{test(200,0)}catch{return 'edge OK'}
 throw Error('boundary');
 }"""))
 print(p.evaluate("""()=>{
 M=validateProject(reference68a.project('R1'));fi=0;
 F().vertical30={E:30000,points:[{x:120,y:230,P:20,kind:'Q'}]};
 const raw={...reference68a.inputs(),floor75:true},a=live65d.run(raw,()=>{},true);
 if(live65d.current(a,{...raw,floor75:false}))throw Error('stale');
 return a.solutions.map((c,i)=>{
 const {points,result}=replay68(a,c,raw),P=20*c.q,H=200.4075*c.g+27.38*(c.q-c.g);
 const X=points.reduce((s,p)=>s+p.x*p.P+p.My,0),Y=points.reduce((s,p)=>s+p.y*p.P-p.Mx,0);
 if(Math.max(Math.abs(X-2*H-P*1.2),Math.abs(Y-2*H-P*2.3),Math.abs(result.reaction-[587.9075,838.5465][i]-P))>1e-5)throw Error('balance');
 return result.reaction;
 })
 }"""))
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 p.get_by_label('Kat nokta yükleri',exact=True).select_option(index=1)
 p.evaluate("""()=>{
 const raw=reference68a.inputs(),f=raw.foundations[0],fields=document.querySelectorAll('#manager input');
 ['test',30000,.2,25,f.ks,f.kx,f.ky,raw.psi,raw.h,...raw.elements.flatMap(e=>[e.g,e.q])].forEach((x,i)=>fields[i].value=x);
 fields[fields.length-1].checked=true
 }""")
 p.get_by_text('3B çöz ve radyeye aktar').tap()
 p.get_by_text('Radye tepkisi',exact=False).first.wait_for(timeout=12000)
 p.get_by_text('Aktarılan kat noktaları',exact=False).tap()
 assert 'X 120 cm · Y 230 cm' in p.locator('#manager').inner_text()
 p.get_by_label('Kat nokta yükleri',exact=True).select_option(index=0)
 assert 'Radye tepkisi' not in p.locator('#manager').inner_text()
 print('UI OK')
 print(p.evaluate("""()=>{
 M=validateProject(reference68a.project('R2'));fi=0;
 M.floors.forEach((f,i)=>f.vertical30={E:30000,points:[{kind:i?'Q':'G',x:140,y:220,P:i?5:10}]});
 const raw=reference68a.inputs(),a=live65d.run(raw,()=>{},true),b=live65d.run({...raw,floor75:true},()=>{},true);
 b.solutions.forEach((c,i)=>{
  if(Math.abs(c.result.totalReactionKN-a.solutions[i].result.totalReactionKN-10*c.g-5*c.q)>1e-6)throw Error('R2');
 });
 const d=amBuild(),mesh=meshBuild(d,150);
 for(const p of [{x:100,y:100,P:1},{x:-10,y:150,P:1,kind:'G'}]){
  F().vertical30.points=[p];
  let blocked=false;try{floor75(d,mesh,'test')}catch{blocked=true}
  if(!blocked)throw Error('invalid load')
 }
 return 'R2 OK'
 }"""))
 print(p.evaluate("""()=>{
 const nodes=new Map([[0,0],[10,0],[10,10],[0,10],[3,3],[7,3],[7,7],[3,7]].map((xyz,i)=>[i,{xyz}]));
 const faces=[[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]];
 if(distribute75({x:5,y:5},faces,nodes)!==null)throw Error('hole');
 try{distribute75({x:3,y:5},faces,nodes)}catch{return 'opening OK'}
 throw Error('rim');
 }"""))
