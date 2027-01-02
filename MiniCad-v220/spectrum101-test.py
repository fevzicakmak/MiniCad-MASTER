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
 for sign in [-1,1]:
  values=p.evaluate("""sign=>{
   const d={fullDofs:3,reducedDofs:3,fullMassDiagonal:[1,1,1],translationAxes:[0,0,0],realDesignAllowed:false,dynamicDesignAllowed:false,T:[[[0,1]],[[1,1]],[[2,1]]],M:[[1,1,1],[2,2,1],[3,3,1]],K:[[1,1,100],[2,2,400],[3,3,900]]};
   return spectral101(d,[1-sign*.2,1,1+sign*.2],3,{axis:0,p:inputs86('1','0.5','ZA'),c:{R:4,D:2,I:1},targets:[{lo:0,hi:2}]}).rows[0].mm
  }""",sign)
  from scipy.linalg import block_diag,solve_continuous_lyapunov
  w=np.array([10,30])
  A=block_diag(*[[[0,1],[-x*x,-.1*x]] for x in w])
  B=np.tile([0,1],2)
  C=solve_continuous_lyapunov(A,-np.outer(B,B))[::2,::2]
  rho=C/np.sqrt(np.outer(C.diagonal(),C.diagonal()))
  t=2*np.pi/w
  v=np.array([sign*.2-1,1+sign*.2])*9.80665*np.minimum(.8,.4/t)/np.minimum(4,2+4*t)/w**2
  np.testing.assert_allclose(values,1000*np.sqrt(v@rho@v),rtol=1e-7)
 for name in ['R1','W2']:
  data=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   return [0,1].map(axis=>cases101(model.d,force100(model.d,mass95(model,axis).panels,axis),
    {axis,p:inputs86('1','0.5','ZA'),c:{R:4,D:2,I:1},targets:targets101(model,axis)}))
  }""",name)
  for cases in data:
   for case in cases:
    steps=case['history']
    print(name,case['sign'],[(x['count'],round(x['share'],4),x['change']) for x in steps])
    assert len(steps)>=3
    for a,b1 in zip(steps,steps[1:]):
     x,y=[np.array([v['mm'] for v in s['rows']]) for s in [a,b1]]
     np.testing.assert_allclose(b1['change'],max(abs(x-y)/np.maximum(1e-9,np.maximum(x,y))))
    assert len(set(r['floor'] for r in steps[-1]['rows']))==(1 if name=='R1' else 2)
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
  p.get_by_text('Ritz ile kat ötelemelerini karşılaştır',exact=True).tap()
  p.get_by_text('XY'[i]+' · Ritz kat ötelemeleri',exact=True).wait_for(timeout=15000)
  body=p.locator('#manager').inner_text()
  for case in data[i]:
   step=case['history'][-1]
   assert '%d vektör · Toplam yük %%%.3f'%(step['count'],100*step['share']) in body
   for floor in [0,1]:
    assert '%.5f mm'%max(x['mm'] for x in step['rows'] if x['floor']==floor) in body
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert 'Ritz kat ötelemeleri' not in p.locator('#manager').inner_text()
