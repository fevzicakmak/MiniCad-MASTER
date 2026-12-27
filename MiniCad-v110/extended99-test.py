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
   for(const n of [24,32]){
    const reply=await solve98(model,n,()=>true);
    cases.push(reply);
   }
   window.test68={raw,model,cases};
   return cases.map(c=>[c.result.modes.length,c.result.modes[0].periodS])
  }""",name)
  print(name,stats)
  assert [a[0] for a in stats]==[24,32]
  np.testing.assert_allclose([a[1] for a in stats],stats[0][1],rtol=1e-6)
  data=p.evaluate("""()=>{const {model:{d},cases}=test68;
   return [d.K,d.M,d.reducedDofs,cases.map(a=>a.result.modes.map(m=>m.periodS))]
  }""")
  import scipy.linalg as la
  K,M,n,periods=data
  def dense(entries):
   a=np.zeros((n,n))
   for i,j,x in entries:a[i-1,j-1]=a[j-1,i-1]=x
   return a
  w,V=la.eigh(dense(M),dense(K),subset_by_index=[n-32,n-1])
  ref=2*np.pi*np.sqrt(w[::-1])
  for ts in periods:np.testing.assert_allclose(ts,ref[:len(ts)],rtol=1e-5)
  transform,loads,results=p.evaluate("""()=>{
   const {model,cases}=test68;
   const panels=[0,1].map(i=>mass95(model,i).panels);
   return [model.d.T,panels.map(ps=>ps.flatMap(p=>p.loads)),panels.map((ps,i)=>{
    const steps=cases.map(q=>sample98(model,q,inputs86('1','0.5','ZA'),i,{R:4,D:2,I:1},ps));
    return [steps.map(s=>[s.coverage[2].gamma,s.coverage[2].split.relative,s.peak]),edgeChange99(...steps)];
   })]
  }""")
  U=V[:,::-1]/np.sqrt(w[::-1])
  for i,(steps,edge) in enumerate(results):
   f=np.zeros(n)
   for point in loads[i]:
    for j,t in transform[point['i']]:f[j]+=point['df']*t
   expected=(f@U)**2
   for count,(gamma,relative,peak) in zip([24,32],steps):
    np.testing.assert_allclose(np.dot(gamma,gamma),expected[:count].sum(),rtol=1e-5)
   print(name,i,[s[1:] for s in steps],edge)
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
  assert '24 → 32 mod' in body
  steps,edge=results[i]
  assert 'Ek moment %%%.3f'%(100*steps[-1][1]) in body
  assert 'Karşılıklı uç farkındaki en büyük değişim %%%.3f'%(100*edge['ratio']) in body
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert '24 → 32 mod' not in p.locator('#manager').inner_text()
