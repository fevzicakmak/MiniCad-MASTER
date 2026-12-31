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
 p.evaluate("""()=>{window.level102=(floor,z,h,a,b)=>[a,b].map((mm,i)=>({floor,z,h,x:0,y:i*4,mm}))}""")
 for axis in [0,1]:
  row=p.evaluate("""axis=>{
   const r=level102(0,0,4,6,4);
   r.push({...r[0],y:2,mm:10});
   return stories102(axis?r.map(v=>({...v,x:v.y,y:0})):r,axis)[0]
  }""",axis)
  assert row['ratio']==1.2 and row['interior'] and row['perM']==1.25
 assert p.evaluate("stories102(level102(0,0,3,0,0),0)[0].ratio") is None
 assert p.evaluate("stories102(level102(0,0,3,1,2),1)[0].error")
 for z,f,u in [(3,1,2),(4,1,None),(3,2,None)]:
  a,b1=p.evaluate("""([z,f])=>neighbors102(stories102([
   ...level102(f,z,4,3,5),...level102(0,0,3,6,6)],0))""",[z,f])
  assert a['above']==u and b1['below']==(0.5 if u else None)
 for z,mm in [(-3,5),(0,0)]:
  assert p.evaluate("""([z,mm])=>neighbors102(stories102([
   ...level102(0,z,3,1,1),...level102(1,z+3,4,mm,mm)],0))[0].above""",[z,mm]) is None
 p.evaluate("""()=>{
  M=validateProject(reference68a.project('W2'));fi=0;window.test68={raw:reference68a.inputs()};
  const render=panel102;
  window.samples102={};
  panel102=(out,item,axis)=>{
   if(item.stable)samples102[axis+':'+item.sign]=item.history.at(-1).rows;
   render(out,item,axis);
  };
 }""")
 assert 'kararlı olmadığı' in p.evaluate("""()=>{
  const box=document.createElement('div');
  panel102(box,{sign:1,stable:false},0);
  return box.textContent
 }""")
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
  p.get_by_text('Ritz ile kat ötelemelerini karşılaştır',exact=True).tap()
  p.get_by_text('XY'[i]+' · Ritz kat ötelemeleri',exact=True).wait_for(timeout=15000)
  for sign in ['+','−']:
   head=p.get_by_text('Kat uçları ve komşu katlar · '+sign+'%5',exact=True)
   head.tap()
   content=head.locator('..').inner_text()
   rows=p.evaluate('k=>samples102[k]',str(i)+(':-1' if sign=='−' else ':1'))
   drifts=[]
   for floor in (0,1):
    group=[v for v in rows if v['floor']==floor]
    q=np.array([v['yx'[i]] for v in group])
    mm=np.array([v['mm'] for v in group])
    ends=[mm[abs(q-x)<=1e-6].max() for x in (q.min(),q.max())]
    drifts.append(np.mean(ends)/group[0]['h'])
    assert 'Uç maksimumu / ortalama %.4f · Ortalama / kat yüksekliği %.4f ‰'%(max(ends)/np.mean(ends),drifts[-1]) in content,content
   assert 'alt kat — · / üst kat %.4f'%(drifts[0]/drifts[1]) in content,content
   assert 'alt kat %.4f · / üst kat —'%(drifts[1]/drifts[0]) in content,content
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert 'Kat uçları ve komşu' not in p.locator('#manager').inner_text()
