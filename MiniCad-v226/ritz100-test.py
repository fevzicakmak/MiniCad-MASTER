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
 for name in ['R1','W2']:
  data=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw),d=model.d;
   window.test68={raw,model};
   return [d.K,d.M,d.reducedDofs,d.T,[0,1].map(i=>{
    const f=force100(d,mass95(model,i).panels,i),r=signedRitz100(d,f,16);
    if(r.realDesignAllowed!==false)throw Error('lock');
    return [Array.from(f),r.modes.reduce((s,v)=>s+v.gamma**2/v.lambda,0)];
   })]
  }""",name)
  K,M,n,T,axes=data
  import scipy.linalg as la
  def dense(entries):
   a=np.zeros((n,n))
   for i,j,x in entries:a[i-1,j-1]=a[j-1,i-1]=x
   return a
  k,m=dense(K),dense(M)
  for f,value in axes:
   F=np.zeros(n)
   for x,row in zip(f,T):
    for j,t in row:F[j]+=x*t
   np.testing.assert_allclose(value,F@la.solve(k,F,assume_a='pos'),rtol=1e-6)
  studies=p.evaluate("""()=>{
   const {model}=test68,d=model.d;
   return [0,1].map(i=>study100(d,force100(d,mass95(model,i).panels,i)).steps)
  }""")
  for i,steps in enumerate(studies):
   F=np.zeros(n)
   for x,row in zip(axes[i][0],T):
    for j,t in row:F[j]+=x*t
   ref=[]
   for w in 2*np.pi*np.array([.5,1,2,4,8]):
    ref.append(abs(F@la.solve(k+(-w*w+1j*w)*m,F,assume_a='sym'))/axes[i][1])
   print(name,i,[(x['count'],x['fraction'],x['converged']) for x in steps],max(abs(np.array(ref)-steps[-1]['response'])))
   np.testing.assert_allclose(steps[-1]['response'],ref,rtol=1e-5)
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
  p.get_by_text('Ek moment için Ritz analizi',exact=True).tap()
  p.get_by_text('XY'[i]+' · Ek momentin Ritz uzayında temsili',exact=True).wait_for(timeout=12000)
  body=p.locator('#manager').inner_text()
  for step in studies[i]:
   assert '%d vektör · %%%.3f temsil'%(step['count'],100*step['fraction']) in body
  assert 'Ritz temsili %95 inceleme hedefinin altında.' in body
  p.get_by_text('Harmonik yanıt / statik yanıt').tap()
  assert '8 Hz · %.6f'%studies[i][-1]['response'][-1] in p.locator('#manager').inner_text()
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert 'Ritz uzayında temsili' not in p.locator('#manager').inner_text()
