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
 for factor in [1,2.5]:
  rows=p.evaluate("""k=>profile106([{z:0},{z:3}],[
   {z:0,mass:50,forces:[90,15]},{z:1,mass:2,forces:[3,-5]},
   {z:3,mass:4,forces:[-4,2]},{z:7,mass:1,forces:[2,1]}],[[1,.25],[.25,1]],k)""",factor)
  for row,(a,d,m) in zip(rows,[(1,-2,7),(2,1,1)]):
   assert row['mass']==m and row['forces']==[a,d]
   np.testing.assert_allclose(row['scaled'],factor*np.sqrt(a*a+d*d+.5*a*d))
   assert not row['realDesignAllowed']
 for name in ['R1','W2','R2']:
  cases=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{});
   const r=horizontal86(model,reply,inputs86('1','0.5','ZA'));
   return [0,1].map(i=>{
    const c={R:4,D:2,I:1},cut=cut88(model,reply,r,i,c),b=balance89(model,reply,r,i,c,cut);
    const v=modes105(r.parameters,c,100,.5,true,cut,b,r.correlation);
    const rows=cuts106(model,reply,r,i,c,cut,v.factor);
    const nodes=model.g.nodes.map(n=>{
     const j=n.dofs[i]-1;
     return [n.xyz[2],model.d.fullMassDiagonal[j],...reply.result.modes.map(m=>m.fullVector[j]*m.participation[i])];
    });
    return [rows,nodes,reduce87(r,i,c).modes.map(m=>m.saG),r.correlation,v.factor];
   })
  }""",name)
  for rows,nodes,sa,C,k in cases:
   n=np.array(nodes)
   for row in rows:
    upper=n[n[:,0]>row['z']+1e-6]
    f=upper[:,1]@upper[:,2:]*np.array(sa)*9.80665
    np.testing.assert_allclose(row['forces'],f,atol=1e-8)
    np.testing.assert_allclose(row['scaled'],k*np.sqrt(f@C@f))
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
 for i,(rows,_,_,_,_) in enumerate(cases):
  axis='XY'[i]
  p.get_by_label('Deprem yönü').select_option(axis)
  p.get_by_text('Azaltılmış spektrumu hesapla',exact=True).tap()
  for scaled in [False,True]:
   if scaled:
    for label,x in [('Referans kütle (t)','100'),('Referans periyot (s)','0,5')]:
     p.get_by_label(label,exact=True).fill(x)
    p.get_by_label('Düzensizlik kararı').select_option(index=1)
    p.get_by_text('Radye üstü kesmeyi hedefle karşılaştır',exact=True).tap()
   title=axis+(' · Ölçekli kat kesmeleri' if scaled else ' · Kat kesmeleri')+' · Ön inceleme'
   head=p.get_by_text(title,exact=True)
   head.tap()
   body=head.locator('..').inner_text()
   for row in rows:
    assert '%s · %.3f m · %.3f kN'%(row['label'],row['z'],row['scaled' if scaled else 'cqc']) in body,body
  p.get_by_label('Referans periyot (s)').fill('1')
  assert head.count()==0
