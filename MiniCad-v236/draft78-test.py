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
 const t=live65d.template(),d=draft78(t),v=Array(9+t.elements.length*2).fill(''),o=v.slice(9).fill('manual');
 v[2]='0,2';d.save(v,o,true,false);
 if(d.read().values[2]!=='0,2')throw Error('roundtrip');
 const id=activeId;activeId='other78';
 if(draft78(t).read())throw Error('cross project');
 activeId=id;
 F().h++;
 try{d.read()}catch{F().h--;return 'isolation OK'}
 throw Error('stale');
 }"""))
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 p.get_by_label('Kat nokta yükleri',exact=True).select_option(index=1)
 p.get_by_label('Birim ağırlık (kN/m³)',exact=True).fill('25')
 p.get_by_text('Kayıtlı döşeme yüklerini al',exact=True).tap()
 E=p.get_by_label('Ortak E (MPa)')
 E.fill('31500')
 p.get_by_text('Radye taslağını kaydet').tap()
 E.fill('29000')
 p.get_by_label('Girdileri ve deney kapsamını kontrol ettim',exact=True).check()
 restore=p.get_by_text('Taslağı geri yükle',exact=True)
 restore.tap()
 assert E.input_value()=='31500' and not p.get_by_label('Girdileri ve deney kapsamını kontrol ettim',exact=True).is_checked()
 print('restore UI OK')
 p.get_by_text('Geri yüklemeyi geri al',exact=True).tap()
 assert E.input_value()=='29000'
 model=p.evaluate('()=>[M,activeId]')
 p.reload()
 p.wait_for_selector('#mcLaunch',state='detached')
 p.evaluate('([m,id])=>{M=validateProject(m);activeId=id;fi=0}',model)
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 restore.tap()
 assert E.input_value()=='31500',p.locator('#manager').inner_text()[:450]
 assert p.get_by_label('Kat nokta yükleri',exact=True).evaluate('(e)=>e.selectedIndex')==1
 E.fill('27000')
 p.evaluate("""()=>{
 const k=Object.keys(localStorage).find(k=>k.startsWith('minicad.raft.v1.'));
 const v=JSON.parse(localStorage[k]);v.data.values[1]='9000';localStorage[k]=JSON.stringify(v)
 }""")
 restore.tap()
 assert E.input_value()=='27000' and 'bütünlüğü' in p.locator('#manager').inner_text()
 print('undo, reload and tamper OK')
