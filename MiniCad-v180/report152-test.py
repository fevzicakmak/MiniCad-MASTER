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
 combined={}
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
    assert group.locator('[data-connection]').count()==0
    summary=group.locator('[data-peak147]').inner_text()
    assert title+' · '+key+' ' in summary
    group.get_by_text('Aynı kesitte G ve G+Q',exact=True).tap()
    report=group.locator('[data-connection]').inner_text()
    assert summary in report and 'Etkin kesit · '+load+' · Bütün kiriş' in report
    base,local=report.split('Yerel | G | G+Q | Δ | Birim')
    lines=[l.split(' | ') for l in base.splitlines() if l.endswith((' | kN',' | kN·m'))]
    assert len(lines)==6
    checks=[l.split(' | ') for l in local.splitlines() if l.endswith((' | kN',' | kN·m'))]
    assert len(checks)==12
    for i,(name,g,q,d,unit) in enumerate(checks):
     src=lines[i%6]
     assert name==src[0 if i<6 else 2] and unit==src[4]
     assert float(g if load=='G' else q)==float(src[1 if i<6 else 3])
     assert abs(float(q)-float(g)-float(d))<0.00016
    assert any(r[0]==key and key+' '+r[1]+' '+r[4] in summary for r in lines)
    group.get_by_text('İki kritik kesit raporu',exact=True).tap()
    both=group.locator('[data-connection]').inner_text()
    assert 'Kritik konum · '+load+'\n'+report in both
    assert combined.setdefault((key,side),both)==both
    assert both.count('Global | G | G+Q | Δ | Birim')==2
  group.get_by_text('Kiriş kritik değerleri',exact=True).tap()
  grid=group.get_by_role('table',name='Kiriş kritik değerleri')
  data=grid.evaluate('t=>Array.from(t.tBodies[0].rows,r=>Array.from(r.cells,c=>c.innerText))')
  assert len(data)==16
  for key,side,name,val,unit,distance,part,x in data:
   text=combined[(key,'min' if side=='Min' else 'max')]
   row=text.split('\n\n')[0].splitlines()[-2 if name=='G' else -1].split(' | ')
   assert [name,part,distance]==row[:3] and val==row[3 if name=='G' else 4]
   assert part+' · Parça başlangıcından '+x+' m' in text
  with p.expect_download() as event:group.get_by_text('Raporu indir (.txt)',exact=True).tap()
  assert event.value.suggested_filename=='MiniCad-kiris-ozeti.txt'
  txt=event.value.path().read_text().splitlines()
  assert txt[4:-1]==[' | '.join(row) for row in data]
 save=group.get_by_text('Raporu indir (.txt)',exact=True)
 p.evaluate('''()=>{window.downloads148=0;HTMLAnchorElement.prototype.click=()=>window.downloads148++;M.title+="!"}''')
 save.evaluate('el=>el.click()')
 assert p.evaluate('downloads148')==0 and group.locator('[data-connection]').count()==0
 b.close()
