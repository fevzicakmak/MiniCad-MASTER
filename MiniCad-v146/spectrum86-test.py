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
 values=p.evaluate("""()=>{
  for(const a of [['','1','ZA'],['0','1','ZC'],['1','0.2','ZF'],['1','0.2',''],['1','1,2,3','ZA']]){
   let rejected=false;try{inputs86(...a)}catch{rejected=true}
   if(!rejected)throw Error('invalid spectrum accepted')
  }
  const s=inputs86('1','0,5','ZA'),z=inputs86('0.625','0.25','ZD');
  return [z.Fs,z.F1,...[0,.1,.5,1,6,12].map(t=>spectrum63gSa(s,t,0))]
 }""")
 np.testing.assert_allclose(values,[1.3,2.1,.32,.8,.8,.4,.4/6,.4/24])
 for name in ['R1','R2']:
  result=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{});
   return horizontal86(model,reply,inputs86('1','0.5','ZA'))
  }""",name)
  assert not result['realDesignAllowed'] and not result['srssAllowed']
  for a in result['directions']:
   T=np.array([m['periodS'] for m in a['modes']])
   assert min(T)>.1 and max(T)<.6
   f=np.minimum(.8,.4/T)*9.80665*np.array([m['effectiveMassT'] for m in a['modes']])
   w=2*np.pi/T
   # Stationary covariance of unit white-noise driven oscillators
   from scipy.linalg import block_diag,solve_continuous_lyapunov
   A=block_diag(*[[[0,1],[-x*x,-.1*x]] for x in w])
   B=np.tile([0,1],len(w))
   C=solve_continuous_lyapunov(A,-np.outer(B,B))[::2,::2]
   rho=C/np.sqrt(np.outer(C.diagonal(),C.diagonal()))
   np.testing.assert_allclose([a['totalInertiaKN'][k] for k in ['cqc','srss']],[np.sqrt(f@rho@f),np.linalg.norm(f)],rtol=1e-7)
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
 body=p.locator('#manager').inner_text()
 assert 'SRSS gösterilmiyor' in body and all('%.4f'%a['totalInertiaKN']['cqc'] in body for a in result['directions'])
 p.get_by_label('Ss',exact=True).fill('0,7')
 assert 'SRSS gösterilmiyor' not in p.locator('#manager').inner_text()
 p.get_by_label('Ortak E (MPa)').fill('29000')
 assert not p.get_by_text('Spektrumu hesapla').count()
