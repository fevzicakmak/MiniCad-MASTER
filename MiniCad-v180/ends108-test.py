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
 for end in [[500,0,0],[300,400,0]]:
  v=p.evaluate("""b=>{
   const f=frame48([0,0,0],b,30,50,[0,0,1],30000,.2);
   return ends108(f,[0,0,0,0,0,0,...b.map(x=>x/500000),0,0,0])
  }""",end)
  np.testing.assert_allclose(v,[-900,0,0,0,0,0,900,0,0,0,0,0],atol=1e-8)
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
    const rows=cuts106(model,reply,r,i,c,cut);
    const fs=frames108(model,reply,r,i,c);
    const checks=rows.map(t=>balance107(model,reply,r,i,c,t));
    return [fs,checks,r.correlation]
   })
  }""",name)
  for i,(fs,checks,C) in enumerate(cases):
   for f in fs:
    a=np.array(f['signed'])
    np.testing.assert_allclose(f['cqc'],np.sqrt(np.diag(a.T@C@a)),atol=1e-7)
    assert not f['realDesignAllowed']
   for v in checks:
    total=np.zeros(len(C))
    for f in fs:
     if f['type']!='Kolon': continue
     if f['a'][2]<=v['foot']+1e-6<f['b'][2]:
      total+=np.array(f['signed'])[:,6:9]@np.array(f['axes'])[:,i]
    np.testing.assert_allclose(total,[m['column'] for m in v['rows']],atol=1e-7)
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
 for axis in 'XY':
  p.get_by_label('Deprem yönü').select_option(axis)
  p.get_by_text('Azaltılmış spektrumu hesapla',exact=True).tap()
  title=p.get_by_text(axis+' · Kiriş ve kolon uç kuvvetleri',exact=True)
  title.tap()
  group=title.locator('..')
  for kind in ['Kolon','Kiriş']:
   f=next(t for t in cases['XY'.index(axis)][0] if t['type']==kind)
   button=group.locator(':scope > div > details > summary').filter(has_text=' · '+kind+' · ').first
   button.tap(timeout=5000)
   row=button.locator('..')
   row.get_by_text('CQC · Başlangıç → Bitiş',exact=True).wait_for()
   assert 'N · %.4f → %.4f kN'%(f['cqc'][0],f['cqc'][6]) in row.inner_text()
   row.get_by_text('1. mod · İşaretli kesit kuvvetleri',exact=True).tap()
   assert 'Mz · %.4f → %.4f kN·m'%(f['signed'][0][5],f['signed'][0][11]) in row.inner_text()
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert title.count()==0
