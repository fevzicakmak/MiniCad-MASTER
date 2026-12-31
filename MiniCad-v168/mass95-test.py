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
 assert p.evaluate("""()=>{
  const ring=(x,y)=>[[x,y],[x+300,y],[x+300,y+200],[x,y+200]];
  const test=rings=>plans95({elements:rings.map((r,key)=>({key,floor:0,z:[280,300]})),surfaces:rings.map((referenceRing,element)=>({element,referenceRing,kind:'slab-midplane'}))});
  for(const p of [[300,200],[300,99],[0,0],[500,0]]){
   let bad=false;try{test([ring(0,0),ring(...p)])}catch{bad=true}
   if(!bad)return false;
  }
  return test([ring(0,0),ring(300,0).reverse(),ring(0,200)])[0].widths.join()==='4,6';
 }""")
 for name in ['R1','R2','W2']:
  data=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   return [0,1].map(i=>mass95(model,i))
  }""",name)
  for i,d in enumerate(data):
   np.testing.assert_allclose(sum(v['mass'] for v in d['panels'])+d['base']+d['excluded'],d['total'])
   for v in d['panels']:
    f,q=np.array([(p['df'],p['q']) for p in v['loads']]).T
    np.testing.assert_allclose([sum(f),f@q],[0,.05*v['width']*v['mass']],atol=1e-8)
    assert v['mass']>sum(p['m'] for p in v['loads'])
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
  for panel in data[i]['panels']:
   assert '%.3f t'%panel['mass'] in body and '%.2f cm'%(100*panel['e']) in body
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert 'Kat uç farkı' not in p.locator('#manager').inner_text()
