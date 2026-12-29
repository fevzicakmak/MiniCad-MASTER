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
 const ss=M.floors.flatMap(f=>f.e.filter(e=>e.type==='Döşeme'));
 ss.forEach((s,i)=>s.gravity29={include:i!==0,gamma:25,g:3+i,q:i});
 const t=live65d.template(),r=slabs72(t,25);
 if(r.length!==4||r[0].g!==null||r[3].g!==6||r[3].q!==3)throw Error('mapping');
 let blocked=false;try{slabs72(t,24)}catch{blocked=true}
 if(!blocked)throw Error('density');
 ss[0].gravity29.q=1;
 try{slabs72(t,25)}catch{return 'mapping + stale OK'}
 throw Error('stale')
 }"""))
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 print(p.evaluate("""()=>{
 const fields=document.querySelectorAll('#manager input'),t=live65d.template();
 fields[3].value='25';
 const rows=slabs72(t,25);
 fields[9+2*rows[1].i].value='9';
 fields[fields.length-1].checked=true;
 [...document.querySelectorAll('#manager button')].find(b=>b.textContent.includes('Kayıtlı döşeme')).click();
 const pairs=rows.map(({i})=>[fields[9+2*i].value,fields[10+2*i].value]);
 if(JSON.stringify(pairs)!==JSON.stringify([['','1'],['9','1'],['5','2'],['6','3']])||fields[fields.length-1].checked)throw Error(JSON.stringify(pairs));
 return pairs
 }"""))
 p.reload()
 p.wait_for_selector('#mcLaunch',state='detached')
 p.evaluate("""()=>{
 M=validateProject(reference68a.project('R1'));fi=0;
 F().e.find(e=>e.type==='Döşeme').gravity29={include:true,gamma:25,g:3,q:4};
 }""")
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 p.evaluate("""()=>{
 const raw=reference68a.inputs(),f=raw.foundations[0],r=slabs72(live65d.template(),25)[0];
 const fields=document.querySelectorAll('#manager input');
 ['test',30000,.2,25,f.ks,f.kx,f.ky,raw.psi,raw.h,...raw.elements.flatMap((e,i)=>i===r.i?['','']:[e.g,e.q])].forEach((v,i)=>fields[i].value=v)
 }""")
 p.get_by_text('Kayıtlı döşeme yüklerini al',exact=True).tap()
 p.locator('#manager input').last.check()
 gamma=p.get_by_label('Birim ağırlık (kN/m³)',exact=True)
 gamma.fill('24')
 solve=p.get_by_text('3B çöz ve radyeye aktar')
 solve.tap()
 p.get_by_text('Ortak birim ağırlık kayıtla',exact=False).wait_for()
 gamma.fill('25')
 solve.tap()
 p.get_by_text('Radye tepkisi',exact=False).first.wait_for(timeout=12000)
 s=p.locator('#manager').inner_text()
 assert '642,6675' in s,s[-600:]
 print('R1 587.9075 + 4*13.69 OK')
