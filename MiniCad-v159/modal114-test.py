from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 p.set_default_timeout(30000)
 assert p.evaluate("parse114('2 1 0,4 0 0.8')[0].t")==.4
 for bad in ['','1 2 .3 0 0','1 2 1 20 0','1 2 0 0 0','1 2 1 0 0\n2 2 1 0 0','1 2 1 0 0\n1 3 1 0 0']:
  assert p.evaluate('s=>{try{parse114(s);return false}catch{return true}}',bad)
 for name in ['R1','W2','R2']:
  cases=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{});
   const text='2 1 0,5 0,2 0,3',m=reply.result.modes.find(m=>m.mode===2);
   const result=compare114(model,reply,text)[0];
   for(const bad of [{...reply,complete:false},{...reply,result:{...reply.result,signature:'old'}}]){
    let rejected=false;
    try{compare114(model,bad,text)}catch{rejected=true}
    if(!rejected)throw Error('invalid model')
   }
   return [result,m.periodS,m.effectiveRatio]
  }""",name)
  v,t,u=cases
  np.testing.assert_allclose([v['delta'],v['dx'],v['dy']],[200*t-100,100*u[0]-20,100*u[1]-30])
  assert v['ref']==1 and not v['realDesignAllowed']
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
 p.get_by_text('Modal analiz · Otomatik').tap()
 p.get_by_label('Titreşim modu').select_option('4')
 assert 'X ve Y için %95 hedefine ulaşıldı.' in p.locator('#manager').inner_text()
 p.get_by_text('Animasyonu durdur').tap()
 p.get_by_text('ideCAD raporuyla modal karşılaştırma',exact=True).tap()
 p.get_by_label('Rapor, sayfa ve analiz durumu').fill('Sentetik deneme')
 lines=p.get_by_label('Eşleştirilen modlar')
 lines.fill('2 1 0,5 0,2 0,3')
 button=p.get_by_text('Mod farklarını hesapla',exact=True)
 button.tap()
 assert 'Rapor kaynağını' in p.locator('#manager').inner_text()
 ok=p.get_by_label('Geometri, rijitlik')
 ok.check()
 button.tap()
 body=p.locator('#manager').inner_text()
 assert 'MiniCad 2 ↔ Rapor 1' in body and 'Fark %%%.3f'%v['delta'] in body,body[-450:]
 lines.fill('1 1 1 0 0')
 assert not ok.is_checked() and 'MiniCad 2 ↔ Rapor 1' not in p.locator('#manager').inner_text()
