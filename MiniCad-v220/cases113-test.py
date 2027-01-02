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
 for sds in [.3,.8,1.6]:
  for name,g,q in [('A',1+.2*sds,1),('B',.9-.2*sds,0)]:
   v=p.evaluate('([s,n])=>load113(s,n)',[sds,name])
   np.testing.assert_allclose([v['g'],v['q']],[g,q])
 for args in ["0,'A'","4.5,'B'","1,'C'"]:
  assert p.evaluate('()=>{try{load113('+args+');return false}catch{return true}}')
 for name in ['R1','W2','R2']:
  cases=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{});
   const r=horizontal86(model,reply,inputs86('1','0.5','ZA'));
   const c=factors104(r.parameters,0,{R:4,D:2},{R:6,D:3},1);
   const stat=load=>gravity110(model,load).frames.map(f=>f.localEndForces);
   const cases=['A','B'].map(n=>{
    try{return combined110(model,reply,r,c,n)}
    catch(e){if(!e.message.includes('temas'))throw e;return e.message}
   });
   return [stat({name:'G',g:1,q:0}),stat(),cases,r.parameters.SDS];
  }""",name)
  g,gq,cases,sds=cases
  assert isinstance(cases[0],list)
  if name=='W2': assert 'temas değişebilir' in cases[1]
  else: assert isinstance(cases[1],list)
  print(name,[len(t) if isinstance(t,list) else t for t in cases])
  for idx,fs in enumerate(cases):
   if isinstance(fs,str):continue
   for i,f in enumerate(fs):
    base=(np.array(gq[i])+.2*sds*np.array(g[i]) if idx==0 else (.9-.2*sds)*np.array(g[i]))
    base[:6]*=-1
    np.testing.assert_allclose([v['gravity'] for v in f['ends']],base,atol=1e-6)
    assert not f['realDesignAllowed']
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
 p.get_by_label('Katsayı kullanımı').select_option(index=1)
 p.get_by_label('Y davranış katsayısı R',exact=True).fill('6')
 p.get_by_label('Y dayanım fazlalığı D',exact=True).fill('3')
 p.get_by_text('Azaltılmış spektrumu hesapla',exact=True).tap()
 for n,fs in zip('AB',cases):
  head=p.get_by_text(n+' durumu ve yatay deprem · Uç sınırları',exact=True)
  head.tap()
  box=head.locator('..')
  box.get_by_text('Kritik uçlar · '+n+' durumu ve yatay deprem',exact=True).wait_for(timeout=8000)
  assert ('1.1600 G + 1 Q' if n=='A' else '0.7400 G + 0 Q') in box.inner_text()
  member=box.locator(':scope > div > details > summary').filter(has_text=' · Kolon · ').first
  member.tap()
  f=next(f for f in fs if f['type']=='Kolon')
  member.locator('..').get_by_text('Bitiş',exact=True).wait_for()
  for v in f['ends']:
   assert '%.4f … %.4f'%(v['min'],v['max']) in member.locator('..').inner_text()
 p.get_by_label('Y davranış katsayısı R',exact=True).fill('5')
 assert head.count()==0
