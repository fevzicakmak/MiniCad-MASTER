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
 M=validateProject(reference68a.project('R2'));fi=0;
 const beams=M.floors.map(f=>f.e.filter(e=>e.type==='Kiriş'));
 beams.forEach((bs,i)=>bs.forEach(b=>b.beam54={q:i+2,P:0,qKind:i?'Q':'G'}));
 const r=beams73(live65d.template());
 if(r.length!==8||r.reduce((s,x)=>s+x.L*x.g,0)!==30||r.reduce((s,x)=>s+x.L*x.q,0)!==45)throw Error('classes');
 Object.assign(beams[1][0].beam54,{P:3,d:1,pKind:'Q'});
 try{beams73(live65d.template())}catch(e){if(e.message.includes('Tekil'))return 'R2 OK'}
 throw Error('point')
 }"""))
 p.evaluate("""()=>{
 M=validateProject(reference68a.project('R1'));fi=0;
 const bs=F().e.filter(e=>e.type==='Kiriş');
 bs[0].beam54={q:3,P:0,qKind:'G'};
 bs[1].beam54={q:5,P:0,qKind:'Q'};
 }""")
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 p.evaluate("""()=>{
 const raw=reference68a.inputs(),f=raw.foundations[0],r=beams73(live65d.template());
 const fields=document.querySelectorAll('#manager input');
 ['test',30000,.2,25,f.ks,f.kx,f.ky,raw.psi,raw.h,...raw.elements.flatMap((e,i)=>[i===r[0].i?'':e.g,i===r[1].i?'':e.q])].forEach((v,i)=>fields[i].value=v);
 window.rows73=r;
 }""")
 p.get_by_text('Kayıtlı kiriş yüklerini al',exact=True).tap()
 assert p.evaluate("""()=>rows73.map(({i})=>[...document.querySelectorAll('#manager input')].slice(9+2*i,11+2*i).map(v=>Number(v.value)))""")==[[3,0],[0,5]]
 print('G/Q UI OK')
 p.locator('#manager input').last.check()
 p.get_by_text('3B çöz ve radyeye aktar').tap()
 p.get_by_text('Radye tepkisi',exact=False).first.wait_for(timeout=12000)
 p.get_by_text('Aktarılan kiriş yükleri',exact=False).tap()
 p.get_by_text('1.4G+1.6Q',exact=True).tap()
 s=p.locator('#manager').inner_text()
 assert all(v in s for v in ['619,9075','887,3465','= 12 kN','= 20 kN']),s[-850:]
 print('R1 G+Q and factored OK')
