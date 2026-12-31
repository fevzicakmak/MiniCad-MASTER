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
 assert p.evaluate("""()=>floors112([2,0,2].map((floor,id)=>({floor,id,label:'Kat',name:'S1'}))).map(g=>g.frames.map(f=>f.id))""")==[[1],[0,2]]
 for sample in ["[{}]","[{floor:0,label:'a'},{floor:0,label:'b'}]"]:
  assert p.evaluate('()=>{try{floors112('+sample+');return false}catch{return true}}')
 for name in ['R1','W2','R2']:
  cases=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{});
   const r=horizontal86(model,reply,inputs86('1','0.5','ZA'));
   const c=factors104(r.parameters,0,{R:4,D:2},{R:6,D:3},1);
   const frames=combined110(model,reply,r,c);
   const floors=floors112(frames);
   return [frames,[null,'Kolon','Kiriş'].map(t=>recovery62mKeys.map((_,j)=>ranges112(floors,j,t)))];
  }""",name)
  frames,groups=cases
  assert len(groups[0][0])==(1 if name=='R1' else 2)
  for kind,group in zip([None,'Kolon','Kiriş'],groups):
   for j,rows in enumerate(group):
    for row in rows:
     ends=[f['ends'][i] for f in frames if f['floor']==row['floor'] and (not kind or f['type']==kind) for i in [j,j+6]]
     if ends:
      assert row['low']==min(e['min'] for e in ends)
      assert row['high']==max(e['max'] for e in ends)
     else: assert row['missing']
 assert p.evaluate("ranges112([{frames:[{type:'Kolon'}]}],0,'Kiriş')[0].missing")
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
 top=p.get_by_text('Kritik uçlar · G + Q ve yatay deprem',exact=True)
 top.tap(timeout=8000)
 panel=top.locator('..')
 panel.get_by_text('Katları karşılaştır',exact=True).tap()
 panel.get_by_label('Grafikteki eleman').select_option(index=2)
 panel.get_by_label('Grafikteki bileşen').select_option('Mz')
 for t in groups[2][5]:
  assert '%.4f … %.4f kN·m'%(t['low'],t['high']) in panel.inner_text()
 scope=panel.get_by_label('Kritik uç katı')
 for i in [1,2,0,2]:
  scope.select_option(index=i)
  rows=panel.get_by_text('Kiriş',exact=True).locator('..')
  rows.locator(':scope > summary').tap()
  target=rows.locator(':scope > details').last
  assert '%.4f'%max(f['ends'][j]['max'] for f in frames if f['type']=='Kiriş' and (not i or f['floor']==i-1) for j in [5,11]) in target.inner_text()
 target.locator('summary').tap()
 target.get_by_role('button').first.tap()
 f,j=max(((f,j) for f in frames if f['floor']==1 and f['type']=='Kiriş' for j in [5,11]),key=lambda a:a[0]['ends'][a[1]]['max'])
 member=head.locator('..').get_by_text(' · '.join([f['label'],f['type'],f['name'],str(f['id'])]),exact=True)
 member.locator('..').locator('details').nth(j).locator('p').wait_for(timeout=5000)
 p.get_by_label('Y davranış katsayısı R',exact=True).fill('5')
 assert top.count()==0
