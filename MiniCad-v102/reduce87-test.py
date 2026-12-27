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
 a=p.evaluate("""()=>{
  const r={parameters:{TB:.5},realDesignAllowed:false,dynamicDesignAllowed:false,
   directions:[{axis:0,target95:true,modes:[0,.25,.5,1].map(periodS=>({periodS,inertiaKN:24,saG:1}))}],
   correlation:[0,1,2,3].map(i=>[0,1,2,3].map(j=>+(i===j)))};
  return reduce87(r,0,{R:9,D:2,I:1.5})
 }""")
 np.testing.assert_allclose([m['ra'] for m in a['modes']],[2,4,6,6])
 np.testing.assert_allclose(a['cqc'],np.linalg.norm([12,6,4,4]))
 for t,base,irregular,sa in [(.5,50,True,.2),(10,100,False,.032)]:
  v=p.evaluate("""([t,b,i])=>reference87(inputs86('1','0.5','ZA'),{R:4,D:2,I:1},100,t,b,i)""",[t,base,irregular])
  w=980.665
  np.testing.assert_allclose([v['minKN'],v['equivalentKN'],v['factor']],[.032*w,sa*w,max(1,(.9 if irregular else .8)*w*sa/base)])
 assert p.evaluate("""()=>{try{reference87(inputs86('1','0.5','ZA'),{R:4,D:2,I:1},100,1,0,null)}catch{return true}}""")
 for name in ['R1','R2']:
  result=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{});
   const r=horizontal86(model,reply,inputs86('1','0.5','ZA'))
   return [r,[0,1].map(i=>reduce87(r,i,{R:4,D:2,I:1}).cqc)]
  }""",name)
  for i,a in enumerate(result[0]['directions']):
   f=np.array([m['inertiaKN']/min(4,2+4*m['periodS']) for m in a['modes']])
   np.testing.assert_allclose(result[1][i],np.sqrt(f@result[0]['correlation']@f))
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
 p.get_by_text('Azaltılmış spektrumu hesapla').tap()
 assert '%.3f'%result[1][0] in p.locator('#manager').inner_text()
 p.get_by_label('Deprem yönü',exact=True).select_option('Y')
 assert 'azaltılmış atalet' not in p.locator('#manager').inner_text()
 for label,v in [('Referans kütle (t)','100'),('Referans periyot (s)','0,5'),('Modal taban kesmesi (kN)','50')]:
  p.get_by_label(label,exact=True).fill(v)
 p.get_by_label('Düzensizlik kararı',exact=True).select_option(index=1)
 p.get_by_text('Referans ölçeğini hesapla').tap()
 body=p.locator('#manager').inner_text()
 assert 'Ölçek 3.5304' in body and '%.3f'%result[1][1] in body
