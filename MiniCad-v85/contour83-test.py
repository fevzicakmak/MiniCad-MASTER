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
 const xyz=[[0,0,0],[400,0,0],[150,300,0]],x=[1,0,0],y=[0,1,0];
 for(const ids of [[0,1,2],[2,0,1],[1,0,2]]){
 const pts=ids.map(i=>xyz[i]),q=pts.flatMap(([X,Y])=>{
 const a=X/100,b=Y/100;return [.0001*a,.0002*b,.0005*a*a+.001*b*b,.002*b,-.001*a,0]
 });
 const vals=rotate83(recover58d(pts,20,30000,.2,q),x,y);
 for(const v of vals)if(v.some((z,i)=>Math.abs(z-[875,1375,0,-29.1666666667,-45.8333333333,0,0,0][i])>1e-6))throw Error(JSON.stringify(v));
 }
 return 'patch OK'
 }"""))
 print(p.evaluate("""()=>{
 M=validateProject(reference68a.project('W2'));fi=0;
 const raw=reference68a.inputs(),{a}=wallTrial69(raw);
 window.test68={raw,a};
 for(const c of a.solutions){
 const ss=shells82(a,c);
 for(const s of ss){
 const r=field83(a,c,s);
 if(r.faces.length!==s.faces.length||r.faces.some(f=>!f.values.every(Number.isFinite)))throw Error('field');
 }
 }
 const s=shells82(a,a.solutions[0])[0];
 s.faces[0]=s.faces[1];
 try{field83(a,a.solutions[0],s)}catch{return 'W2 coverage OK'}
 throw Error('duplicate')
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
 p.get_by_text('Perdeli modeli radyeye aktar · deney').tap()
 p.get_by_text('Kiriş ve kolon kesit kuvvetleri').wait_for(timeout=15000)
 p.get_by_text('Döşeme ve perde kuvvet haritası',exact=True).tap()
 chart=p.get_by_label('Kabuk iç kuvvet haritası',exact=True)
 chart.wait_for()
 sel=p.get_by_label('Harita elemanı',exact=True)
 for kind in ['Döşeme','Perde']:
  sel.select_option(index=sel.evaluate('(s,n)=>[...s.options].findIndex(o=>o.text.includes(n))',kind))
  for i in range(8):
   p.get_by_label('Kabuk bileşeni',exact=True).select_option(index=i)
   assert chart.locator('polygon').count()>0
 chart.scroll_into_view_if_needed()
 x,y,i=chart.evaluate('''s=>{
 const ps=[...s.children],p=ps.find(p=>p.getAttribute('stroke')==='#42576c');
 const pts=[...p.points].map(v=>v.matrixTransform(s.getScreenCTM()));
 return [pts.reduce((a,b)=>a+b.x,0)/3,pts.reduce((a,b)=>a+b.y,0)/3,ps.indexOf(p)+1]
 }''')
 p.touchscreen.tap(x,y)
 assert f'Üçgen {i} ·' in p.locator('#manager').inner_text()
 p.get_by_text('En düşük ortalama',exact=False).tap()
 p.get_by_label('Yük birleşimi',exact=True).select_option(index=1)
 assert '1.4G+1.6Q · Q2' in p.locator('#manager').inner_text()
 p.get_by_label('Ortak E (MPa)').fill('29000')
 assert not chart.count()
 print('W2 contour UI OK')
