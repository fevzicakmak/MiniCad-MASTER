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
 p.evaluate("""()=>{
  window.example105=(q,change={})=>compare105(inputs86('1','0.5','ZA'),{R:4,D:2,I:1},100,.5,true,
   {cqc:q,realDesignAllowed:false,dynamicDesignAllowed:false},{ok:true,matched:true,total:q,...change})
 }""")
 for q in [50,250]:
  v=p.evaluate('q=>example105(q)',q)
  target=.9*.2*980.665
  np.testing.assert_allclose([v['differenceKN'],v['scaledKN']],[target-q,max(q,target)])
  assert not v['dynamicDesignAllowed'] and not v['realDesignAllowed']
 for args in ['0','50,{ok:false}','50,{matched:false}','50,{total:51}']:
  assert p.evaluate('()=>{try{example105('+args+');return false}catch{return true}}')
 for name in ['R1','R2']:
  cases=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{});
   const r=horizontal86(model,reply,inputs86('1','0.5','ZA'));
   return [0,1].map(i=>{
    const c={R:4,D:2,I:1},cut=cut88(model,reply,r,i,c),b=balance89(model,reply,r,i,c,cut);
    const before=JSON.stringify(cut);
    const v=modes105(r.parameters,c,100,.5,true,cut,b,r.correlation);
    if(JSON.stringify(cut)!==before)throw Error('mutation');
    return [cut,v,r.correlation];
   })
  }""",name)
  for cut,v,corr in cases:
   f=np.array(cut['forces'])
   original=np.sqrt(f@corr@f)
   k=max(1,.9*.2*980.665/original)
   np.testing.assert_allclose(v['forces'],k*f)
   np.testing.assert_allclose(v['combined'],k*original)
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
 p.get_by_text('Yatay elastik spektrum · CQC / SRSS').tap()
 p.get_by_label('Ss',exact=True).fill('1')
 p.get_by_label('S1',exact=True).fill('0,5')
 p.get_by_label('Zemin sınıfı',exact=True).select_option('ZA')
 p.get_by_text('Spektrumu hesapla').tap()
 p.get_by_text('Azaltılmış spektrum ve taban',exact=False).first.tap()
 for label,v in [('Davranış katsayısı R','4'),('Dayanım fazlalığı D','2'),('Önem katsayısı I','1')]:
  p.get_by_label(label,exact=True).fill(v)
 for i,(cut,v,_) in enumerate(cases):
  p.get_by_label('Deprem yönü').select_option('XY'[i])
  for label,x in [('Referans kütle (t)','100'),('Referans periyot (s)','0,5')]:
   p.get_by_label(label,exact=True).fill(x)
  button=p.get_by_text('Radye üstü kesmeyi hedefle karşılaştır',exact=True)
  button.tap()
  assert 'Düzensizlik kararını seçin.' in p.locator('#manager').inner_text()
  p.get_by_label('Düzensizlik kararı').select_option(index=1)
  button.tap()
  body=p.locator('#manager').inner_text()
  assert 'Model CQC %.3f kN'%cut['cqc'] in body and 'Yeniden birleştirilen kesme %.3f kN'%v['combined'] in body,body[-450:]
  assert not p.get_by_label('Modal taban kesmesi (kN)',exact=True).input_value()
  p.get_by_label('Referans periyot (s)',exact=True).fill('1')
  assert 'Model CQC' not in p.locator('#manager').inner_text()
