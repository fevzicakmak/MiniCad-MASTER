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
 p.set_default_timeout(60000)
 for name in ['R1','W2']:
  stats=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   const cases=[];
   for(const n of [4,8,16]){
    const reply=await solve98(model,n,()=>true);
    cases.push(reply);
   }
   window.test68={raw,model,cases};
   return cases.map(c=>[c.result.modes.length,c.result.modes[0].periodS])
  }""",name)
  print(name,stats)
  assert [a[0] for a in stats]==[4,8,16]
  np.testing.assert_allclose([a[1] for a in stats],stats[0][1],rtol=1e-6)
  results=p.evaluate("""()=>{
   const {model,cases}=test68;
   return [0,1].map(i=>{
    const a=cases.map(q=>sample98(model,q,inputs86('1','0.5','ZA'),i,{R:4,D:2,I:1},mass95(model,i).panels));
    return a.map((x,j)=>[x.coverage[2].split.relative,[...x.values.values()].map(v=>v.mm),j?change98(a[j-1],x).ratio:null]);
   })
  }""")
  for axis,steps in enumerate(results):
   print(name,axis,[(round(q,5),round(max(v),6),delta) for q,v,delta in steps])
   for j in [1,2]:
    x,y=np.array(steps[j-1][1]),np.array(steps[j][1])
    np.testing.assert_allclose(steps[j][2],np.max(abs(y-x)/np.maximum(x,y)))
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
 p.get_by_text('Azaltılmış spektrumu hesapla').tap()
 for i in range(2):
  if i:
   p.get_by_label('Deprem yönü',exact=True).select_option('Y')
   p.get_by_text('Azaltılmış spektrumu hesapla').tap()
  body=p.locator('#manager').inner_text()
  p.get_by_text('XY'[i]+' · Burulma ön incelemesi',exact=True).tap()
  p.get_by_text('Kat kütlesiyle ±%5 dışmerkezlik · Deney',exact=True).tap()
  p.get_by_text('Kaydırma dışında kalan',exact=False).first.wait_for()
  p.get_by_text('Burulma için mod sayısını karşılaştır',exact=True).tap()
  p.get_by_text('Mod sınırında yakınsama doğrulanamadı.',exact=True).wait_for()
  body=p.locator('#manager').inner_text()
  for q,vals,delta in results[i]:
   assert '%.6f mm'%max(vals) in body
   if delta is not None:assert '%%%.3f'%(100*delta) in body
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert 'Mod sınırında yakınsama' not in p.locator('#manager').inner_text()
