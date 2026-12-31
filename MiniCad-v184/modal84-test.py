from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 import scipy.linalg as la
 p.set_default_timeout(30000)
 for model in ['R1','R2']:
  data=p.evaluate("""model=>{
   M=validateProject(reference68a.project(model));fi=0;
   const raw=reference68a.inputs(),{d,g}=modal84(raw),r=sparse63eSolve(d,6);
   window.test68={raw,d,g,r};
   const shape=shapes84({d,g},r);
   for(const bad of [{...r,signature:"old"},{...r,massOrthError:1}]){let rejected=false;try{shapes84({d,g},bad)}catch{rejected=true}if(!rejected)throw Error("bad result")}
   shape.modes.forEach((m,i)=>g.nodes.forEach((node,j)=>node.dofs.forEach((a,k)=>{if(m.translation[j][k]!==r.modes[i].fullVector[a-1])throw Error("DOF")})));
   return {U:r.modes.map(m=>m.reducedVector),K:d.K,M:d.M,n:d.reducedDofs,T:r.modes.map(m=>m.periodS)}
  }""",model)
  def dense(entries):
   a=np.zeros((data['n'],data['n']))
   for i,j,x in entries:a[i-1,j-1]=a[j-1,i-1]=x
   return a
  n=data['n']
  vals,V=la.eigh(dense(data['M']),dense(data['K']),subset_by_index=[n-6,n-1])
  ref=2*np.pi*np.sqrt(vals[::-1])
  print(model,ref,np.max(abs(ref-data['T'])))
  np.testing.assert_allclose(data['T'],ref,rtol=1e-5)
  V=V[:,::-1]/np.sqrt(vals[::-1])
  U=np.array(data['U']).T
  np.testing.assert_allclose(la.svdvals(V.T@dense(data['M'])@U),np.ones(6),atol=1e-5)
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
 p.get_by_text('Modal analiz · İlk 6 mod').tap()
 p.get_by_label('Titreşim modu').select_option('4')
 p.get_by_text('Animasyonu durdur').tap()
 p.get_by_label('Ortak E (MPa)').fill('29000')
 assert 'Doğal titreşim' not in p.locator('#manager').inner_text()
