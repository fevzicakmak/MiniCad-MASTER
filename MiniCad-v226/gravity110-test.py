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
 static={}
 for name in ['R1','W2','R2']:
  cases=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const {frames}=gravity110(model);
   const contacts90=model.contacts90.map(t=>({...t,state:'invalid'}));
   try{gravity110({...model,contacts90})}catch(e){if(e.message.includes('temas'))return frames}
   throw Error('contact check')
  }""",name)
  assert len(cases)>0
  static[name]=cases
  for f in cases:
   np.testing.assert_allclose(f['localEndForces'][:3],-np.array(f['localEndForces'][6:9])-np.array(f['localUniform'])*f['lengthM'],atol=1e-6)
 for name in ['R1','W2','R2']:
  cases=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{});
   const r=horizontal86(model,reply,inputs86('1','0.5','ZA'));
   const c=factors104(r.parameters,0,{R:4,D:2},{R:6,D:3},1);
   const frames=combined110(model,reply,r,c);
   const t=gravity110(model).contacts[0];
   if(!contact110(model,reply,r,c,[{...t,downM:0}])[0].risk)throw Error('risk');
   return frames;
  }""",name)
  for f,g in zip(cases,static[name]):
   assert f['id']==g['id']
   for j,v in enumerate(f['ends']):
    base=g['localEndForces'][j]*(-1 if j<6 else 1)
    e=max(v['ex'],v['ey'])+.3*min(v['ex'],v['ey'])
    np.testing.assert_allclose([v['min'],v['max']],[base-e,base+e])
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
 head=p.get_by_text('G + Q ve yatay deprem · Uç sınırları',exact=True)
 head.tap()
 for kind in ['Kolon','Kiriş']:
  f=next(f for f in cases if f['type']==kind)
  button=head.locator('..').locator(':scope > div > details > summary').filter(has_text=' · '+kind+' · ').first
  button.tap(timeout=8000)
  row=button.locator('..')
  row.get_by_text('Bitiş',exact=True).wait_for()
  for j,v in enumerate(f['ends']):
   assert '%.4f … %.4f'%(v['min'],v['max']) in row.inner_text()
 p.get_by_label('Y davranış katsayısı R',exact=True).fill('5')
 assert head.count()==0
