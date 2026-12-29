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
 for m,T,f,loss in [([1,1],[[1],[1]],[1,-1],1),([1,3],[[1],[1]],[1,0],.75),([1,2,0],[[1,1],[2,2],[0,1]],[1,4,0],0)]:
  got=p.evaluate("""([m,T,f])=>projection97({fullMassDiagonal:m,reducedDofs:T[0].length,T:T.map(row=>row.map((x,i)=>[i,x]))},f)""",[m,T,f])
  np.testing.assert_allclose(got,loss,atol=1e-10)
 assert p.evaluate("""()=>{try{projection97({fullMassDiagonal:[0],T:[[]],reducedDofs:1},[1])}catch{return true}}""")
 for name in ['R1','W2']:
  links=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw,model};
   return [0,1].map(i=>[links96(model,0,i),links96({...model,system90:{...model.system90,constraints:[]}},0,i)]);
  }""",name)
  print(name,links)
  assert all(a['connected'] and a['ties']>0 for a,b in links)
  assert all(not b['connected'] for a,b in links)
  cases=p.evaluate("""async ()=>{
   const {model}=test68,reply=await search85(model,()=>true,()=>{});
   return [0,1].map(i=>{
    const a=mass95(model,i),d=model.d;
    return [d.T,d.reducedDofs,coverage96(model,reply,i,a.panels),a.panels.flatMap(p=>p.loads),d.fullMassDiagonal,d.translationAxes,reply.result.modes.map(m=>m.fullVector)]
   })
  }""")
  for axis,(T,n,ratios,loads,m,axes,u) in enumerate(cases):
   m=np.array(m)
   f=np.zeros_like(m)
   for pt in loads:f[pt['i']]+=pt['df']
   for item in ratios:
    s=item['sign']
    load=(np.where(np.array(axes)==axis,m,0)+s*f) if s else f
    gamma=u@load
    w=m>0
    np.testing.assert_allclose(item['ratio'],(gamma@gamma)/np.sum(load[w]**2/m[w]),atol=1e-9)
    from scipy.linalg import lstsq
    A=np.zeros((len(m),n))
    for i,row in enumerate(T):
     for j,v in row:A[i,j]=v
    A=A[w]*np.sqrt(m[w,None])
    y=load[w]/np.sqrt(m[w])
    if 'split' not in item:raise ValueError(item['unavailable'])
    projected=A@lstsq(A,y,cond=1e-11,lapack_driver='gelsd')[0]
    blocked=np.linalg.norm(y-projected)**2/(y@y)
    split=item['split']
    np.testing.assert_allclose([split['blocked'],split['missing'],split['relative']],[blocked,1-blocked-item['ratio'],item['ratio']/(1-blocked)],atol=1e-7)
    if s==0:print(name,axis,split)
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
  body=p.locator('#manager').inner_text()
  assert body.count('Kat uç farkı')==4
  assert 'Kat içi bağlantı taraması' in body and 'Yalnız ek moment' in body
  assert 'inceleme hedefinin altında' in body
  for q in cases[i][2]:
   assert '%%%.2f'%(100*q['ratio']) in body
   assert 'Kısıtların dışladığı %%%.2f'%(100*q["split"]["blocked"]) in body
   assert 'Modların dışında %%%.2f'%(100*q["split"]["missing"]) in body
   assert 'İzin verilen yük içinde temsil %%%.2f'%(100*q["split"]["relative"]) in body
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert 'Modal yük temsili' not in p.locator('#manager').inner_text()
