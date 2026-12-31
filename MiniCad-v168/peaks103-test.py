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
  window.sample103=(sign,mm)=>({sign,stable:true,history:[{rows:mm.map((v,i)=>({
   x:i,y:i,z:0,h:4,floor:0,name:'S'+i,mm:v
  }))}]});
  window.a103=sample103(1,[2,8,4]);
  window.b103=sample103(-1,[6,3,1]);
 }""")
 v=p.evaluate('peaks103([b103,a103],0)[0]')
 assert (v['sign'],v['name'],v['value'])==(1,'S1',2)
 assert p.evaluate('peaks103([a103,sample103(-1,[8,1,1])],1)[0].sign')==0
 for case in ['a103','{...b103,stable:false}','sample103(-1,[2,1])','sample103(-1,[1,NaN,3])']:
  assert p.evaluate('()=>{try{peaks103([a103,'+case+'],0);return false}catch{return true}}')
 v=p.evaluate('compare103([[a103,b103],[a103,sample103(-1,[9,2,1])]])[0]')
 assert v['max']==2.25 and v['y']['sign']==-1 and v['x']['value']==2
 assert p.evaluate("""()=>{
  const y=structuredClone([a103,b103]);
  y.forEach(s=>s.history[0].rows.forEach(t=>t.h=3));
  try{compare103([[a103,b103],y]);return false}catch{return true}
 }""")
 for name in ['R1','W2']:
  values=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),m=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const jobs=jobs103(m,inputs86('1','0.5','ZA'),{R:4,D:2,I:1});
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
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert summary.count()==0
