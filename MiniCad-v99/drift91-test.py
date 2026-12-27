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
 for name in ['R1','R2','W2']:
  a=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   const reply=await search85(model,()=>true,()=>{});
   window.test68={raw,model,reply};
   const m=reply.result.modes[1],v=reactions90(model,m);
   return [v,model.system90.constraints.map(row=>row.terms)]
  }""",name)
  from scipy.sparse import csr_matrix
  from scipy.sparse.linalg import lsmr
  v,rows=a
  i,j,x=zip(*[(t['dof']-1,k,t['coef']) for k,row in enumerate(rows) for t in row])
  C=csr_matrix((x,(i,j)),shape=(len(v),len(rows)))
  fit=C@lsmr(C,v,atol=1e-12,btol=1e-12,maxiter=5000)[0]
  assert np.linalg.norm(fit-v)<1e-6*np.linalg.norm(v)
  data=p.evaluate("""()=>{
   const {model,reply}=test68;
   const r=horizontal86(model,reply,inputs86('1','0.5','ZA')),c={R:4,D:2,I:1};
   return [0,1].map(i=>{
    const cut=cut88(model,reply,r,i,c);
    const b=balance89(model,reply,r,i,c,cut);
    return [b.ok,b.matched,b.remainder,b.constraint,crossing89(model,i).parts.filter(a=>a.kind==='Kabuk').length];
   })
  }""")
  print(name,data)
  assert all(a[0] and a[1] for a in data)
  if name=='W2':assert data[0][4]>0
  for axis in [0,1]:
   rows,rho,top,bot,coeff=p.evaluate("""i=>{
    const {model,reply}=test68,r=horizontal86(model,reply,inputs86('1','0.5','ZA'));
    const rows=drift91(model,reply,r,i,{R:4,D:2,I:1});
    const ends=model.system90.stations.filter(n=>n.element===rows[0].key).sort((a,b)=>a.xyzM[2]-b.xyzM[2]);
    const u=n=>reply.result.modes.map(m=>m.fullVector[n.dofs[i]-1]);
    return [rows,r.correlation,u(ends.at(-1)),u(ends[0]),r.directions[i].modes.map(m=>[m.periodS,m.gamma])];
   }""",axis)
   t,g=np.array(coeff).T
   scale=g*9.80665*np.minimum(.8,.4/t)*(t/(2*np.pi))**2/np.minimum(4,2+4*t)
   du=np.array(top)*scale-np.array(bot)*scale
   np.testing.assert_allclose(rows[0]['mm'],1000*np.sqrt(du@rho@du),rtol=1e-7)
   assert len(set(a['floor'] for a in rows))==(1 if name=='R1' else 2)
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
  assert 'Deneysel perde sürekliliği' in body and 'XY'[i]+' · Kolon uçlarında göreli öteleme' in body
  assert body.count('Δ/h ‰')==4
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert 'Kolon uçlarında göreli öteleme' not in p.locator('#manager').inner_text()
