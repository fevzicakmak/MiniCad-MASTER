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
 states=p.evaluate("()=>ledger76(reference68a.inputs(),()=>false).map(r=>r.state).sort()")
 print(states)
 assert states==sorted(['Farklı değer','Elle eşleşti','Farklı değer','Hariç','Hariç'])
 print(p.evaluate("""()=>{
 const raw={...reference68a.inputs(),points74:true,floor75:true};
 for(const r of [...slabs72(raw,25),...beams73(raw,true)])Object.assign(raw.elements[r.i],{g:r.g,q:r.q});
 const a=live65d.run(raw,()=>{},true),s=totals76(a);
 if(Math.abs(s.G+s.Q-587.9075-13.69*2-16-10-5)>1e-5)throw Error('gross');
 a.audit.G[a.audit.nodes[0].dofs[2]-1]+=1;
 try{totals76(a)}catch{return s}
 throw Error('tamper')
 }"""))
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 p.evaluate("""()=>{
 const raw=reference68a.inputs(),f=raw.foundations[0],fields=document.querySelectorAll('#manager input');
 ['test',30000,.2,25,f.ks,f.kx,f.ky,raw.psi,raw.h,...raw.elements.flatMap(e=>[e.g,e.q])].forEach((v,i)=>fields[i].value=v);
 fields[fields.length-1].checked=true;
 }""")
 solve=p.get_by_text('3B çöz ve radyeye aktar')
 solve.tap()
 p.get_by_text('5 satır · 4 inceleme',exact=False).wait_for()
 assert 'Hariç' in p.locator('#manager').inner_text()
 p.get_by_label('Kat nokta yükleri',exact=True).select_option(index=1)
 p.get_by_label('Tekil kiriş yükleri',exact=True).select_option(index=1)
 p.evaluate("""()=>{
 const fields=document.querySelectorAll('#manager input'),t=live65d.template();
 for(const r of [...slabs72(t,25),...beams73(t,true)])fields[9+2*r.i].value=''
 }""")
 for k in ['döşeme','kiriş']:
  p.get_by_text('Kayıtlı '+k+' yüklerini al',exact=True).tap()
 p.locator('#manager input').last.check()
 solve.tap()
 p.get_by_text('5 satır · 0 inceleme',exact=False).wait_for()
 assert '646,2875' in p.locator('#manager').inner_text()
 print('mixed UI OK')
