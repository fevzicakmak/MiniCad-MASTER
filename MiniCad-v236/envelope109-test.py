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
 for x,y in [(10,4),(3,12),(5,5),(0,0),(0,7)]:
  v=p.evaluate('([x,y])=>envelope109(x,y)',[x,y])
  expected=[a*x+b*y for a,b in [(1,.3),(.3,1)] for a in [-a,a] for b in [-b,b]]
  np.testing.assert_allclose(sorted(v['values']),sorted(expected))
  assert v['primary']==('Eşit' if x==y else 'X' if x>y else 'Y')
  assert not v['realDesignAllowed']
 for arg in ['-1','NaN','Infinity','Number.MAX_VALUE']:
  assert p.evaluate('()=>{try{envelope109('+arg+','+arg+');return false}catch{return true}}')
 for name in ['R1','W2','R2']:
  cases=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{});
   const r=horizontal86(model,reply,inputs86('1','0.5','ZA'));
   const c=factors104(r.parameters,0,{R:4,D:2},{R:6,D:3},1);
   const data=results109(model,reply,r,c);
   const [x,y]=[0,1].map(i=>frames108(model,reply,r,i,c.pair[i]));
   if(JSON.stringify(pair109(x,y.slice().reverse()))!==JSON.stringify(data))throw Error('order');
   for(const change of [{id:'missing'},{axes:[]},{a:y[0].b}]){
    let blocked=false;
    try{pair109(x,[{...y[0],...change},...y.slice(1)])}catch{blocked=true}
    if(!blocked)throw Error('mismatch')
   }
   return [data,x,y];
  }""",name)
  data,x,y=cases
  for f,a,d in zip(data,x,y):
   u,w=np.array(a['cqc']),np.array(d['cqc'])
   peaks=np.maximum(u,w)+.3*np.minimum(u,w)
   np.testing.assert_allclose([v['max'] for v in f['ends']],peaks)
   np.testing.assert_allclose([v['min'] for v in f['ends']],-peaks)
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
 head=p.get_by_text('X ve Y · Uç kuvveti zarfları',exact=True)
 head.tap()
 box=head.locator('..')
 box.get_by_text('Bileşen bazında en büyük genlikler').tap(timeout=5000)
 assert '%.4f kN'%max(f['ends'][j]['max'] for f in data for j in [0,6]) in box.inner_text()
 for kind in ['Kolon','Kiriş']:
  f=next(f for f in data if f['type']==kind)
  row=box.locator(':scope > div > details > summary').filter(has_text=' · '+kind+' · ').first
  row.tap()
  details=row.locator('..').locator('details')
  assert details.count()==12
  details.last.locator('summary').tap()
  assert '+0,30X +Y = %.4f kN·m'%f['ends'][11]['values'][-1] in details.last.inner_text()
 p.get_by_label('Y davranış katsayısı R',exact=True).fill('5')
 assert head.count()==0
