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
 for name in ['R1','R2']:
  cases=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=modal84(raw,true);
   window.test68={raw};
   const {frames}=gravity118(model);
   return frames;
  }""",name)
  assert len(cases)>0
  static[name]=cases
  for f in cases:
   np.testing.assert_allclose(f['localEndForces'][:3],-np.array(f['localEndForces'][6:9])-np.array(f['localUniform'])*f['lengthM'],atol=1e-6)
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
 p.get_by_text('Animasyonu durdur').tap()
 p.get_by_text('Etkin kesit · Düşey yük uç kuvvetleri',exact=True).tap()
 choice=p.get_by_label('Etkin düşey yük durumu')
 group=choice.locator('..')
 for load in ['G','G+Q']:
  choice.select_option(load)
  assert group.locator('details').count()==0
  group.get_by_text('Düşey kuvvetleri hesapla').tap()
  group.locator('summary').filter(has_text=' · Kiriş · ').first.tap(timeout=5000)
  group.get_by_text('Kritik kesitler ve diyagram · '+load,exact=True).wait_for(timeout=5000)
  assert 'My · ' in group.inner_text()
  if load=='G+Q':
   f=next(f for f in static['R2'] if f['type']=='Kiriş')
   v=f['localEndForces']
   assert 'My · %.4f → %.4f'%(-v[4],v[10]) in group.inner_text()
  group.get_by_text('Kritik kesitler ve diyagram · '+load,exact=True).tap()
  sel=group.get_by_label('Kesit diyagramı')
  for key in ['My','Mz','Vy','Vz']:
   sel.select_option(key)
   for side,title in [('min','En küçük'),('max','En büyük')]:
    group.get_by_label('Kritik değer').select_option(title)
    summary=group.locator('[data-peak147]').inner_text()
    assert title+' · '+key+' ' in summary
    group.get_by_text('Kritik kesiti planda göster').tap()
    info=p.evaluate('''()=>{
     const state=focusState125,peak=state.peak147;
     const arc=ctx.arc,fill=ctx.fillText,data={text:peak.text};
     ctx.arc=(x,y)=>data.xy=[x,y];ctx.fillText=t=>data.label=t;
     try{drawFocus125([])}finally{ctx.arc=arc;ctx.fillText=fill}
     const [a,b]=state.ends.map(xy);
     data.expected=a.map((v,i)=>v+(b[i]-v)*peak.x/peak.f.lengthM);
     return data;
    }''')
    assert info['text']==summary and info['label'].split(' · ')[0] in summary
    np.testing.assert_allclose(info['xy'],info['expected'],atol=1e-6,rtol=0)
    p.get_by_text('Sonuca dön',exact=True).tap()
    assert p.evaluate('!focusState125&&!mgr.hidden')
    group.get_by_role('button',name=title).tap(timeout=4000)
    assert group.locator('table tr').count()==7
    assert 'Fx / Fy / Fz' in group.inner_text()
    if load=='G+Q':
     v=f['extrema'][key][side]
     assert key+' %.4f '%v['value'] in summary and 'başlangıcından %.4f m'%v['x'] in summary
     assert 'x = %.4f m · %s = %.4f'%(v['x'],key,v['value']) in group.inner_text()
  group.get_by_label('Parça üzerinde kesit').press('Home')
  assert 'x = 0.0000 m' in group.inner_text()
 b.close()
