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
 assert p.evaluate("""()=>{
  const v=(x,y,mm)=>({x,y,mm,z:-3,h:3,floor:0});
  const rows=[v(0,0,1),v(5,0,3),v(0,4,2),v(2,2,7)];
  const a=edges93(rows,0),b=edges93(rows,1);
  for(const bad of [[rows[0],rows[1]],[...rows,{...rows[2],z:0}]]){
   let rejected=false;try{edges93(bad,0)}catch{rejected=true}
   if(!rejected)return false;
  }
  return a.width===4&&b.width===5&&a.ends[0].mm===3&&b.ends[0].mm===2&&a.peak.mm===7;
 }""")
 for a,b in [(1,1),(1,1.49),(1,1.5),(1,1.51),(0,0),(1,-1)]:
  v=p.evaluate("""([a,b])=>torsion93([a,b].map((x,i)=>({x:0,y:i,h:3,z:0,floor:0,mm:Math.abs(x),signed:[x/1000]})),0,[[1]])""",[a,b])
  np.testing.assert_allclose([v['diff'],v['mean']],[abs(a-b),abs(a+b)/2])
  if not a and not b:assert v['ratio'] is None
  else:np.testing.assert_allclose(v['ratio'],2*max(abs(a),abs(b))/(abs(a)+abs(b)))
 for name in ['R1','W2']:
  info=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{}),r=horizontal86(model,reply,inputs86('1','0.5','ZA')),c={R:4,D:2,I:1};
   return [0,1].map(i=>{
    const rows=[...drift91(model,reply,r,i,c),...wallDrift92(model,reply,r,i,c)];
    return [r.correlation,M.floors.map((_,j)=>torsion93(rows.filter(x=>x.floor===j),i,r.correlation))];
   })
  }""",name)
  for C,stories in info:
   for v in stories:
    a,b=np.array([x['signed'] for x in v['ends']])
    for key,u in [('diff',a-b),('mean',(a+b)/2)]:
     np.testing.assert_allclose(v[key],1000*np.sqrt(u@C@u),atol=1e-9)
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
  body=p.locator('#manager').inner_text()
  assert body.count('Uç tepe oranı (maksimum')==2 and 'A1 kararı verilmez' in body
  for v in info[i][1]:
   assert 'Uç farkı %.5f mm'%v['diff'] in body
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert 'Burulma ön incelemesi' not in p.locator('#manager').inner_text()
