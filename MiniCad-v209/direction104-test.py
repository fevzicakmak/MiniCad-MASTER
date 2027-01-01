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
 for i in [0,1]:
  v=p.evaluate("""i=>{
   const p={TB:.5},c=factors104(p,i,{R:6,D:2},{R:9,D:3},1.5);
   return [0,.25,.5,1].map(t=>reduced63hRa(p,t,c.R,c.D,c.I))
  }""",i)
  np.testing.assert_allclose(v,[[2,3,4,4],[3,4.5,6,6]][i])
 assert p.evaluate("factors104({TB:.5},1,{R:6,D:2},null,1).R")==6
 assert p.evaluate("""()=>{try{factors104({TB:.5},0,{R:4,D:2},{R:3,D:3},1.5)}catch(e){return e.message.startsWith('Y yönü')}}""")
 for name in ['R1','W2']:
  values=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),m=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const jobs=jobs103(m,inputs86('1','0.5','ZA'),factors104({TB:.5},0,{R:4,D:2},{R:6,D:3},1));
   return jobs.map(args=>cases101(m.d,...args))
  }""",name)
  assert all(len(items)==2 for items in values)
  for items in values:
   for item in items:
    assert item['history'][-1]['realDesignAllowed']==False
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
 p.get_by_text('Modal analiz · Katlar arası perde deneyi').tap()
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
 p.get_by_label('Katsayı kullanımı').select_option(index=1)
 p.get_by_label('Y davranış katsayısı R',exact=True).fill('6')
 p.get_by_label('Y dayanım fazlalığı D',exact=True).fill('3')
 p.get_by_text('Azaltılmış spektrumu hesapla').tap()
 p.get_by_text('X · Burulma ön incelemesi',exact=True).tap()
 p.get_by_text('Kat kütlesiyle ±%5 dışmerkezlik · Deney',exact=True).tap()
 p.get_by_text('X ve Y kat ötelemelerini özetle',exact=True).tap()
 summary=p.get_by_text('X ve Y · Kat öteleme özeti',exact=True)
 summary.wait_for()
 body=summary.locator('..').inner_text()
 peaks=[]
 for floor in [0,1]:
  for i,cases in enumerate(values):
   mm,sign,t=max(((r['mm'],case['sign'],r) for case in cases for r in case['history'][-1]['rows'] if r['floor']==floor),key=lambda x:x[0])
   peaks.append((mm/t['h'],t['label']))
   assert '%s · %s %s · %.5f mm · %.5f ‰'%('XY'[i],'+%5' if sign>0 else '−%5',t['name'],mm,mm/t['h']) in body,body
 assert body.index(max(peaks)[1])==min(body.index(label) for _,label in peaks)
 p.get_by_label('Y dayanım fazlalığı D',exact=True).fill('2,5')
 assert summary.count()==0
 p.get_by_label('Deprem yönü',exact=True).select_option('Y')
 p.get_by_text('Azaltılmış spektrumu hesapla').tap()
 assert 'Y · R 6 · D 2.5 · I 1' in p.locator('#manager').inner_text()
 fields=['Referans kütle (t)','Referans periyot (s)','Modal taban kesmesi (kN)']
 for base in [50,250]:
  for label,v in zip(fields,['100','0,5',str(base)]):
   p.get_by_label(label,exact=True).fill(v)
  p.get_by_label('Düzensizlik kararı').select_option(index=1)
  p.get_by_text('Referans ölçeğini hesapla').tap()
  target=.9*980.665*.8/6
  body=p.locator('#manager').inner_text()
  assert 'Hedef γE × Ve %.3f kN'%target in body and 'Ölçek sonrası %.3f kN'%max(target,base) in body,body[-500:]
 p.get_by_label('Deprem yönü',exact=True).select_option('X')
 assert all(not p.get_by_label(label,exact=True).input_value() for label in fields)
 assert 'Ölçek sonrası' not in p.locator('#manager').inner_text()
