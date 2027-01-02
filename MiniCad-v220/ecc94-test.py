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
 for axis in [0,1]:
  for masses in [[1,1,1],[2,3,7]]:
   d=p.evaluate("([i,m])=>couple94(m.map((v,j)=>({m:v,q:[-3,1,7][j]})),10,i)",[axis,masses])
   f=np.array([v['df'] for v in d['loads']])
   for sign in [-1,1]:
    shifted=masses+sign*f
    np.testing.assert_allclose(shifted.sum(),sum(masses))
    np.testing.assert_allclose(shifted@[-3,1,7]/shifted.sum(),np.average([-3,1,7],weights=masses)+sign*.5)
   np.testing.assert_allclose(d['mz'],(2*axis-1)*sum(masses)*.5)
 assert p.evaluate("()=>{try{couple94([{q:0,m:1}],5,0)}catch{return true}}")
 for name in ['R1','W2']:
  info=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{}),r=horizontal86(model,reply,inputs86('1','0.5','ZA')),c={R:4,D:2,I:1};
   return [0,1].map(i=>{
    const a=eccentric94(model,reply,r,i,c);
    const e=a.cases[0].rows[0],ns=model.system90.stations.filter(n=>n.element===e.key).sort((x,y)=>x.xyzM[2]-y.xyzM[2]);
    return [a,r.correlation,reply.result.modes.map(m=>[m.periodS,m.participation[i],m.fullVector]),ns[0].dofs[i]-1,ns.at(-1).dofs[i]-1]
   })
  }""",name)
  for a,C,modes,lo,hi in info:
   f=np.zeros(len(modes[0][2]))
   for slab in a['panels']:
    q=np.array([n['q'] for n in slab['loads']])
    m=np.array([n['m'] for n in slab['loads']])
    x=q-np.average(q,weights=m)
    f[[n['i'] for n in slab['loads']]]=m*x*.05*slab['width']/np.average(x*x,weights=m)
   for case in a['cases']:
    v=np.array([(g+case['sign']*(f@u))*(u[hi]-u[lo])*9.80665*min(.8,.4/t)*(t/(2*np.pi))**2/min(4,2+4*t) for t,g,u in modes])
    key=a['cases'][0]['rows'][0]['key']
    row=next(x for x in case['rows'] if x['key']==key)
    np.testing.assert_allclose(row['mm'],1000*np.sqrt(v@C@v),rtol=1e-6)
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
  p.get_by_text('±%5 döşeme dışmerkezliği · Deney',exact=True).tap()
  p.get_by_text('+%5 kaydırma',exact=True).wait_for()
  body=p.locator('#manager').inner_text()
  assert body.count('En büyük öteleme ')==4 and '−%5 kaydırma' in body
  for case in info[i][0]['cases']:
   for floor in [0,1]:
    peak=max(x['mm'] for x in case['rows'] if x['floor']==floor)
    assert '%.5f mm'%peak in body
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert '+%5 kaydırma' not in p.locator('#manager').inner_text()
