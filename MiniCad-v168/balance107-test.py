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
 for name in ['R1','W2','R2']:
  cases=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const floors=plans95(model.mesh89.d61);
   return floors.map((f,i)=>{
    const z=i?floors[i-1].z:partition88(model,0).z;
    const s=section107(model,0,z);
    return [z,s.parts.map(a=>a.type),s.offset.length];
   })
  }""",name)
  print(name,cases)
  for j,(z,types,offset) in enumerate(cases):
   assert 'Kolon' in types and (not j or not offset)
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
    return rows.map(t=>{
     const v=balance107(model,reply,r,i,c,t);
     const bad=balance107(model,reply,r,i,c,{...t,forces:t.forces.map(f=>f+10)});
     return [v,t.cqc,bad.ok,r.correlation]
    })
   })
  }""",name)
  for levels in cases:
   for v,total,bad,C in levels:
    assert v['ok'] and not bad and not v['realDesignAllowed'],v['gap']
    assert (v['wall']>0)==(name=='W2')
    f=np.array([sum(row[k] for k in ['column','wall','other','extra','constraint']) for row in v['rows']])
    np.testing.assert_allclose(f,[row['demand'] for row in v['rows']],atol=1e-5,rtol=1e-5)
    np.testing.assert_allclose(np.sqrt(f@C@f),total,rtol=1e-5)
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
  head=p.get_by_text(axis+' · Kat kesmeleri · Ön inceleme',exact=True)
  head.tap()
  group=head.locator('..')
  levels=group.locator(':scope > details')
  assert levels.count()==2
  for j in range(2):
   level=levels.nth(j)
   level.locator(':scope > summary').tap()
   level.get_by_text('Ölçeksiz modal denge sağlandı',exact=True).wait_for(timeout=5000)
   level.get_by_text('Modal denge ayrıntıları').tap()
   assert '1. mod · Dengede' in level.inner_text()
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert head.count()==0
