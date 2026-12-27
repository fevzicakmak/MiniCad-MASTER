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
  pair=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=modal84(raw);
   window.test68={raw};
   for(const raftUZ of [[],[999999]]){
    let rejected=false;try{partition88({...model,raftUZ},0)}catch{rejected=true}
    if(!rejected)throw Error('invalid raft')
   }
   return [0,1].map(i=>partition88(model,i))
  }""",name)
  assert pair[0]['upperT']==pair[1]['upperT']>0 and pair[0]['baseT']>0
  cases=p.evaluate("""async ()=>{
   const model=modal84(test68.raw),reply=await search85(model,()=>true,()=>{});
   const r=horizontal86(model,reply,inputs86('1','0.5','ZA'));
   return [0,1].map(i=>{
    const a=r.directions[i],cut=cut88(model,reply,r,i,{R:4,D:2,I:1});
    const floor=a.levels.find(l=>Math.abs(l.zM-cut.z)<1e-6);
    return [cut,a.modes.map(m=>[m.periodS,m.inertiaKN]),reply.result.modes.map(m=>{
     const ids=model.g.nodes.filter(n=>n.xyz[2]===floor.zM).map(n=>n.dofs[i]-1);
     return ids.reduce((s,j)=>s+m.fullVector[j]*model.d.fullMassDiagonal[j],0)*m.participation[i];
    }),r.correlation]
   })
  }""")
  for cut,modes,bottom,rho in cases:
   t,total=np.array(modes).T
   f=(total-np.array(bottom)*9.80665*np.minimum(.8,.4/t))/np.minimum(4,2+4*t)
   np.testing.assert_allclose(cut['forces'],f,atol=1e-7)
   np.testing.assert_allclose(cut['cqc'],np.sqrt(f@rho@f))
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
 p.get_by_text('Azaltılmış spektrum ve taban',exact=False).first.tap()
 for label,v in [('Davranış katsayısı R','4'),('Dayanım fazlalığı D','2'),('Önem katsayısı I','1')]:
  p.get_by_label(label,exact=True).fill(v)
 p.get_by_text('Azaltılmış spektrumu hesapla').tap()
 for i in range(2):
  if i:
   p.get_by_label('Deprem yönü',exact=True).select_option('Y')
   assert 'Radye kotu üstü kesme' not in p.locator('#manager').inner_text()
   p.get_by_text('Azaltılmış spektrumu hesapla').tap()
  body=p.locator('#manager').inner_text()
  assert 'Radye kotu üstü kesme (CQC) %.3f'%cases[i][0]['cqc'] in body
  assert p.get_by_label('Modal taban kesmesi (kN)',exact=True).input_value()==''
