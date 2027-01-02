from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 p.evaluate("""()=>{
 M=validateProject(reference68a.project('R1'));fi=0;
 const f=F();
 f.e.find(e=>e.type==='Döşeme').gravity29={g:3,q:2,include:true,gamma:25};
 f.e.find(e=>e.type==='Kiriş').beam54={q:4,qKind:'G',P:10,d:1,pKind:'Q'};
 f.vertical30={E:30000,points:[{x:125,y:220,P:5,kind:'G'}]};
 }""")
 print(p.evaluate("""()=>{
 const raw=reference68a.inputs();
 raw.elements.forEach(e=>e.q=0);
 let blocked=false;try{live65d.input(raw)}catch{blocked=true}
 if(!blocked)throw Error('empty Q');
 raw.points74=true;
 const a=live65d.run(raw,()=>{},true);
 if(Math.abs(totals76(a).Q-10)>1e-6)throw Error('beam Q');
 F().vertical30.points[0].kind='Q';
 const b=reference68a.inputs();b.floor75=true;b.elements.forEach(e=>e.q=0);
 if(Math.abs(totals76(live65d.run(b,()=>{},true)).Q-5)>1e-6)throw Error('floor Q');
 return 'point only OK'
 }"""))
 print(p.evaluate("""()=>{
 const t=live65d.template(),v=[30000,.2,25,2000,100,100,.3,100],l=t.elements.map(()=>[0,0]);
 if(issues77(t,'x',v,l,{floor75:true}).length)throw Error('valid');
 v[7]=201;l[1][0]=NaN;l[2][1]=-1;
 const ids=issues77(t,'',v,l,{}).map(x=>x[1]);
 if(ids.join()!=='-1,7,10,13,9')throw Error(ids.join());
 return 'fields OK'
 }"""))
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 pre=p.get_by_text('Yükleri önceden kontrol et')
 pre.tap()
 p.get_by_text('Veri kaynağı 1–300',exact=False).tap()
 assert p.locator('#manager input').first.evaluate('(e)=>document.activeElement===e')
 p.evaluate("""()=>{
 const raw=reference68a.inputs(),f=raw.foundations[0],fields=document.querySelectorAll('#manager input');
 ['test',30000,.2,25,f.ks,f.kx,f.ky,raw.psi,raw.h,...raw.elements.flatMap(e=>[e.g,e.q])].forEach((v,i)=>fields[i].value=v)
 }""")
 p.get_by_label('Kat nokta yükleri',exact=True).select_option(index=1)
 pre.tap()
 p.get_by_text('Seçildi · ağ bekliyor',exact=False).first.wait_for()
 p.get_by_label('Girdileri ve deney kapsamını kontrol ettim',exact=True).check()
 pre.tap()
 p.get_by_text('Statik çözüm yapılmadı',exact=False).wait_for()
 assert 'Radye tepkisi' not in p.locator('#manager').inner_text()
 p.get_by_label('Ortak E (MPa)').fill('29000')
 assert 'Statik çözüm yapılmadı' not in p.locator('#manager').inner_text()
 print('preflight UI OK')
 print(p.evaluate("""()=>{
 F().vertical30.points[0].x=-500;
 const raw=reference68a.inputs();raw.floor75=true;
 const input=live65d.input(raw);
 try{live65dMesh(input.h,input)}catch(e){if(e.message.includes('döşeme içinde'))return 'outside blocked'}
 throw Error('outside not blocked')
 }"""))
