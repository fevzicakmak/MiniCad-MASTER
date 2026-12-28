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
 const r=(q,t)=>({foundation:{faces63:[[1,2,3]]},peak:1,reaction:q+2*t,pressure:{points:[q,t,t].map((v,i)=>({id:i+1,x:i===1?1:0,y:i===2?1:0,q:v,gap:!v,area:1}))}});
 const a=r(10,0),b=r(4,12);b.pressure.points.reverse();
 const rows=compare79([a,b]);
 if(rows[0].open!==2||rows[1].top.q!==12||rows[1].byId.get(1).q!==4)throw Error('mapping');
 for(const cases of [[a],[a,r(4,5)],[b,r(1,1)]]){
 if(cases.length===2){if(cases[0]===a)cases[1].pressure.points[0].x++;else cases[1].reaction++}
 let ok=false;try{compare79(cases)}catch{ok=true}
 if(!ok)throw Error('bad data')
 }
 return 'pair OK'
 }"""))
 print(p.evaluate("""()=>{
 let active=true,seen;
 const maps=[{},{}].map(()=>({listen(fn){this.fn=fn},mark(id,text){this.id=id;this.text=text}}));
 link79([3,8].map(q=>({byId:new Map([[2,{q}]])})),maps,['A','B'],()=>active,String,v=>seen=v);
 maps[1].fn(2);
 if(maps[0].id!==2||!maps[0].text.includes('8 kPa')||seen[0].q!==3)throw Error('sync');
 active=false;maps[0].fn(5);
 if(maps[1].id!==2)throw Error('stale');
 return 'sync OK'
 }"""))
 p.evaluate("""()=>{
 M=validateProject(reference68a.project('R1'));fi=0;
 F().vertical30={E:30000,points:[{x:120,y:230,P:20,kind:'Q'}]};
 window.test68={raw:reference68a.inputs()}
 }""")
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
 p.get_by_label('Kat nokta yükleri',exact=True).select_option(index=1)
 p.locator('#manager input').last.check()
 p.get_by_text('3B çöz ve radyeye aktar').tap()
 title=p.get_by_text('Radye birleşim karşılaştırması',exact=True)
 title.wait_for(timeout=12000)
 box=title.locator('..')
 assert '607,9075' in box.inner_text() and '870,5465' in box.inner_text(),box.inner_text()
 box.locator('button').last.tap()
 p.get_by_text('1.4G+1.6Q',exact=True).tap()
 maps=p.get_by_label('Temel basınç haritası',exact=True)
 maps.first.tap(position={'x':100,'y':100})
 markers=maps.evaluate_all("ms=>ms.map(m=>['cx','cy'].map(k=>m.querySelector('circle').getAttribute(k)))")
 assert len(markers)==2 and markers[0]==markers[1]
 assert p.get_by_text('Aynı düğüm',exact=False).count()==2
 p.get_by_label('Ortak E (MPa)').fill('29000')
 assert title.count()==0
 print('linked UI OK')
