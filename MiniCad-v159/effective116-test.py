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
 for name in ['R1','R2']:
  print(p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),g=modal84(raw),e=modal84(raw,true);
   window.test68={raw,g,e};
   if(g.d.signature===e.d.signature||JSON.stringify(g.system90.upper)===JSON.stringify(e.system90.upper)||e.d.realDesignAllowed!==false)throw Error('variant');
   return e.variant116.factors
  }""",name))
  data=p.evaluate("""async()=>{
   const {g,e}=test68,run=m=>search85(m,()=>true,()=>{});
   const a=await run(g),b=await run(e);
   if(!a.complete||!b.complete)throw Error('coverage');
   return [a.result.modes[0].periodS,b.result.modes[0].periodS,e.d.K,e.d.M,e.d.reducedDofs]
  }""")
  t,u,k,m,n=data
  print(name,t,u,n,str(m)[:60],k[0])
  assert u>t
  def dense(rows):
   a=np.zeros((n,n))
   for i,j,x in rows:a[i-1,j-1]=a[j-1,i-1]=x
   return a
  inv=np.linalg.inv(np.linalg.cholesky(dense(k)))
  ref=2*np.pi*np.sqrt(np.linalg.eigvalsh(inv@dense(m)@inv.T)[-1])
  assert abs(ref/u-1)<1e-6,(ref,u)
 assert p.evaluate("""()=>{
  const old=M;
  try{M=validateProject(reference68a.project('W2'));modal84(reference68a.inputs(),true);return false}
  catch(e){return e.message.includes('perdeli')}
  finally{M=old}
 }""")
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
 p.get_by_text('Brüt ve etkin kesitleri karşılaştır').tap()
 p.get_by_label('Titreşim modu').select_option('4')
 assert 'X ve Y için %95 hedefine ulaşıldı.' in p.locator('#manager').inner_text()
 assert '1. sıra · 0.55843 → 0.56353' in p.locator('#manager').inner_text()
