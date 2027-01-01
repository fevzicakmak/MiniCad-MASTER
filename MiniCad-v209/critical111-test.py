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
 p.evaluate("""()=>{window.sample111=[0,1].map(id=>({id,ends:Array.from({length:12},(_,i)=>({
 min:id?-1:-100+i,max:id?50+i:1}))}))}""")
 values=p.evaluate("critical111(sample111)")
 assert len(values)==12
 for j in range(6):
  low,high=values[2*j:2*j+2]
  assert low['value']==-100+j and low['hits'][0]['i']==j
  assert high['value']==56+j and high['hits'][0]['i']==6+j
 assert p.evaluate("()=>{sample111[1].ends[0].min=-100;return critical111(sample111)[0].hits.length}")==2
 for x in ['NaN','Infinity','100']:
  assert p.evaluate('()=>{sample111[1].ends[0].min='+x+';try{critical111(sample111);return false}catch{return true}}')
 for name in ['R1','W2','R2']:
  cases=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=name==='W2'?wall91(raw):modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{});
   const r=horizontal86(model,reply,inputs86('1','0.5','ZA'));
   const c=factors104(r.parameters,0,{R:4,D:2},{R:6,D:3},1);
   const frames=combined110(model,reply,r,c);
   return [frames,groups111(frames).map(g=>[g.title,g.limits.map(t=>[t.value,t.hits.map(h=>[h.f.id,h.i])])])];
  }""",name)
  frames,groups=cases
  for title,limits in groups:
   members=[f for f in frames if title=='Tüm çubuklar' or f['type']==title]
   for n,(value,hits) in enumerate(limits):
    j=n//2
    candidates={(f['id'],i):f['ends'][i][['min','max'][n%2]] for f in members for i in [j,j+6]}
    assert value==[min,max][n%2](candidates.values())
    assert hits==[list(key) for key,v in candidates.items() if v==value]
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
 for title,limits in groups:
  group=top.locator('..').get_by_text(title,exact=True)
  group.tap()
  rows=group.locator('..').locator(':scope > details')
  assert rows.count()==12
  for n,(value,hits) in enumerate(limits):
   assert '%.4f '%value in rows.nth(n).inner_text()
 target=rows.last
 target.locator('summary').tap()
 target.get_by_role('button').first.tap(timeout=5000)
 fid,index=limits[-1][1][0]
 f=next(f for f in frames if f['id']==fid)
 member=head.locator('..').get_by_text(' · '.join([f['label'],f['type'],f['name'],str(fid)]),exact=True)
 detail=member.locator('..').locator('details').nth(index)
 detail.locator('p').wait_for(timeout=5000)
 assert 'G + Q ' in detail.inner_text()
 p.get_by_label('Y davranış katsayısı R',exact=True).fill('5')
 assert top.count()==0
