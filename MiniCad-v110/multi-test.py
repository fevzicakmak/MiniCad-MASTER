from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 import numpy as np
 rng=np.random.default_rng(19)
 cases=p.evaluate('()=>examples19().map(d=>d.m)')
 for _ in range(24):
  m=json.loads(json.dumps(cases[2]))
  for f in m['floors']:
   f['load']=dict(P=rng.uniform(100,900),x=rng.uniform(0,600),y=rng.uniform(0,400),E=rng.uniform(20000,40000))
   for e in f['e']:
    e.update(w=rng.uniform(30,70),h=rng.uniform(30,80))
   f['points']=[dict(P=rng.uniform(20,400),x=rng.uniform(-50,650),y=rng.uniform(-50,450)) for _ in range(3)]
  cases.append(m)
 count=0; transfers=0; traced=0
 for m in cases:
  floors=m['floors']
  for f in floors:
   if 'points' in f:
    f['load'].update(p.evaluate('points=>resultant25(points,"Test")',f['points']))
  result=p.evaluate('m=>run18({stories:m.floors.map(f=>({...floor18(m,f),...f.load}))})',m)
  contributions=p.evaluate("""([m,levels])=>m.floors.slice(0,-1).map((f,i)=>{
   const s={...floor18(m,f),...f.load};
   return [{...f.load,N:f.load.P},...levels[i+1].rows].map(r=>contribution23(s,r))
  })""",[m,result])
  n=3*len(floors)
  K=np.zeros((n,n));F=np.zeros(n);checks=[]
  for i,f in enumerate(floors):
   j=3*i;load=f['load']
   for point in f.get('points',[load]):
    F[j:j+3]+=point['P']*np.array([1,point['x']/100,point['y']/100])
   for e,r in zip(f['e'],result[i]['rows'],strict=True):
    x,y=e['a'][0]*600,e['a'][1]*400
    w,h=e['w'],e.get('h',0);A=w*h
    if e.get('cutProfile'):
     A*=.75;x-=w/12;y-=h/12
    if e['type']=='Perde':
     x=300;A=560*w
     np.testing.assert_allclose([r['A'],r['x'],r['y']],[A,x,y])
    k=load['E']*A/(100*f['h'])
    top=np.zeros(n);top[j:j+3]=[1,x/100,y/100]
    B=top.copy()
    if j:B[j-3:j]=-top[j:j+3]
    K+=k*np.outer(B,B)
    checks.append((r,k,B,top))
  u=np.linalg.solve(K,F)
  paths=p.evaluate("""m=>{
   const stories=m.floors.map(f=>({...floor18(m,f),...f.load}));
   return stories.map((_,i)=>trace24(stories,i))
  }""",m)
  combined=np.zeros(len(checks))
  for i,path in enumerate(paths):
   single=np.zeros(n)
   single[3*i:3*i+3]=F[3*i:3*i+3]
   displacement=np.linalg.solve(K,single)
   forces=np.array([k*(B@displacement) for _,k,B,_ in checks])
   actual=np.concatenate(path)
   traced+=len(actual)
   padded=np.pad(actual,(0,len(checks)-len(actual)))
   np.testing.assert_allclose(padded,forces,atol=1e-8,rtol=1e-9)
   combined+=padded
  np.testing.assert_allclose(combined,[r['N'] for r,_,_,_ in checks],atol=1e-8)
  # Cut at each interface and independently solve the lower substructure.
  for i,values in enumerate(contributions):
   end=3*(i+1)
   lower=[t for t in checks if t[3][end-3]==1]
   upper=[t for t in checks if t[3][end]==1]
   sub=sum(k*np.outer(B[:end],B[:end]) for _,k,B,t in checks if not t[end:].any())
   forces=[F[end-3:end]]+[k*(B@u)*t[end:end+3] for _,k,B,t in upper]
   for load,actual in zip(forces,values,strict=True):
    rhs=np.zeros(end);rhs[-3:]=load
    disp=np.linalg.solve(sub,rhs)
    expected=[k*(B[:end]@disp) for _,k,B,t in lower]
    np.testing.assert_allclose(actual,expected,atol=1e-8,rtol=1e-9)
    transfers+=len(expected)
   np.testing.assert_allclose(np.sum(values,axis=0),[r['N'] for r in result[i]['rows']],atol=1e-8)
  for r,k,B,top in checks:
   floor= floors[int(np.flatnonzero(top)[0])//3]
   np.testing.assert_allclose(r['stressMPa'],floor['load']['E']*(B@u)/(10*floor['h']),atol=1e-9)
   np.testing.assert_allclose([r['N'],r['mm'],r['totalMM']],[k*(B@u),B@u,top@u],atol=1e-8,rtol=1e-9)
   count+=1
 print(traced,"floor load contributions passed")
 print(transfers,'signed contributions passed')
 print(len(cases),'models',count,'support checks passed')
 before=p.evaluate('JSON.stringify(M)')
 p.locator('#analysisMenu').tap()
 p.locator('#axial19').tap()
 p.get_by_text('Katları hesapla').tap()
 p.wait_for_selector('#manager td')
 assert '0.2500' in p.locator('#manager').inner_text()
 trace=p.locator('#manager details').filter(has_text='Kat yükünü tabana kadar izle')
 trace.locator('summary').tap()
 trace.locator('td').first.wait_for()
 assert trace.locator('table').count()==2 and '100.00' in trace.inner_text()
 trace.locator('select').select_option(index=0)
 assert trace.locator('table').count()==1 and '200.00' in trace.inner_text()
 assert '300.00' in trace.inner_text()
 trace.locator('summary').tap()
 p.get_by_text('Kuvvet katkıları',exact=False).tap()
 panel=p.locator('#manager details').filter(has_text='Kuvvet katkıları')
 panel.locator('td').first.wait_for()
 assert '75.00' in panel.inner_text() and '-25.00' in panel.inner_text()
 panel.locator('select').select_option(index=0)
 assert '200.00' in panel.inner_text() and '300.00' in panel.inner_text()
 p.get_by_text('+ Noktasal yük ekle').first.tap()
 assert not p.locator('#manager td').count()
 for i,v in enumerate(['200','0','-50']):
  p.locator('#manager input').nth(4+i).fill(v)
 assert 'Bileşke 1000.00 kN · X 240.00 cm · Y 150.00 cm' in p.locator('#manager').inner_text()
 p.get_by_text('Katları hesapla').tap()
 p.wait_for_selector('#manager td')
 assert 'Toplam 1400.00 kN' in p.locator('#manager').inner_text()
 p.get_by_text('Noktayı kaldır').tap()
 assert not p.locator('#manager td').count()
 assert 'Bileşke 800.00 kN' in p.locator('#manager').inner_text()
 print('mobile point addition, resultant and removal passed')
 p.get_by_text('+ Noktasal yük ekle').first.tap()
 inputs=p.locator('#manager input')
 inputs.nth(4).fill('200')
 p.get_by_text('Planda yerleştir').nth(1).tap()
 svg=p.locator('svg[aria-label="1. kat yük planı"]')
 svg.scroll_into_view_if_needed()
 box=svg.bounding_box()
 p.touchscreen.tap(box['x']+box['width']*.65,box['y']+box['height']*.35)
 x,y=[float(inputs.nth(i).input_value()) for i in (5,6)]
 assert abs(x-(300+45*640/260))<5 and abs(y-(200-33*640/260))<5,(x,y)
 assert svg.locator('circle').count()==3
 ring=svg.locator('circle').last
 assert abs(float(ring.get_attribute('cx'))-(240+.2*x))<1e-6
 assert abs(float(ring.get_attribute('cy'))-(160+.2*y))<1e-6
 p.get_by_text('Planı kapat').tap()
 p.get_by_text('Noktayı kaldır').tap()
 print('touch placement and resultant ring passed')
 p.locator('#manager input').first.fill('')
 assert not p.locator('#manager td').count()
 p.get_by_text('Katları hesapla').tap()
 p.get_by_text('Pozitif kat yükü',exact=False).wait_for()
 assert before==p.evaluate('JSON.stringify(M)')
 print('mobile demo, invalid input, isolation passed')
 for index,label in [(3,'Kısmi örtüşme %83,33'),(4,'Doğrudan örtüşme yok'),(0,'tamamen örtüşüyor')]:
  p.get_by_label('Ön hesap modeli').select_option(index=index)
  p.get_by_text('Katları hesapla').tap()
  p.wait_for_selector('#manager td')
  assert label in p.locator('#manager').inner_text()
 assert before==p.evaluate('JSON.stringify(M)')
 print('partial, missing and full contact passed')
 print(p.evaluate("""()=>{
  const block=(a,b)=>({name:'S',pieces:[[[[a,0],[b,0],[b,40],[a,40]]]]});
  const check=lower=>contact20([{name:'Alt',supports:lower},{name:'Üst',supports:[block(0,100)]}]);
  if(check([block(0,40),block(40,100)]).length)throw Error('split');
  if(!check([block(0,40),block(60,100)])[0].includes('%80'))throw Error('gap');
  if(!check([block(100,200)])[0].includes('örtüşme yok'))throw Error('edge');
  return 'split, gap and edge-only passed'
 }"""))
 for index,missing in [(3,'2.800'),(4,'14.000')]:
  p.get_by_label('Ön hesap modeli').select_option(index=index)
  p.locator('#manager input').first.fill('')
  p.get_by_text('Yük girmeden örtüşmeyi incele').tap()
  card=p.locator('#manager details').first
  assert 'Örtüşmeyen alan '+missing+' cm²' in card.inner_text(),card.inner_text()
  svg=card.locator('svg')
  initial=svg.get_attribute('viewBox')
  card.get_by_text('Alt katı göster').tap()
  assert svg.get_attribute('viewBox')!=initial
  card.get_by_text('Kesite yaklaş').tap()
  assert svg.get_attribute('viewBox')==initial
  assert not p.locator('#manager td').count()
 assert before==p.evaluate('JSON.stringify(M)')
 print('contact plans, zoom and unloaded checks passed')
 # Synthetic 100 x 40 upper column across two lower columns.
 for gap in [0,20]:
  p.evaluate("""gap=>{
   const col=(name,a,w)=>({type:'Kolon',name,id:name,a:[a,0],anchor:0,w,h:40});
   M={x:[0,40+gap],y:[0,100],floors:[
    {name:'Alt',h:300,e:[col('A',0,40),col('B',1,60-gap)]},
    {name:'Üst',h:300,e:[col('C',0,100)]}]};
  }""",gap)
  p.get_by_label('Ön hesap modeli').select_option(index=0)
  p.get_by_label('Ön hesap modeli').select_option(label='Açık proje')
  p.get_by_text('Yük girmeden örtüşmeyi incele').tap()
  if not gap:
   p.get_by_text('Tam örtüşen kesitler (1)').tap()
   p.get_by_text('Üst · C → Alt · 2 mesnet').tap()
  card=p.locator('#manager details').first
  a=card.get_by_text('A · 1.600 cm² · %40')
  second=card.get_by_text('B · 1.600 cm² · %40' if gap else 'B · 2.400 cm² · %60')
  a.tap()
  yellow=card.locator('path[fill="#ffda70"]')
  assert yellow.count()==1
  shape=yellow.get_attribute('d')
  second.tap()
  assert yellow.count()==1 and yellow.get_attribute('d')!=shape
  second.tap()
  assert yellow.count()==0
  assert ('Örtüşmeyen alan 800 cm²' if gap else 'Örtüşmeyen alan 0 cm²') in card.inner_text()
 print('split areas, gap and mobile highlight passed')
 p.evaluate("""()=>{
  M={x:[0,600],y:[0,400],floors:[{name:'Deneme',h:300,e:[
   {type:'Döşeme',name:'D1',a:[0,0],b:[1,1],openings:[{p:[[250,150],[350,150],[350,250],[250,250]]}]}
  ]}]};
  const g=slabs27(M,M.floors[0]);
  if(g.note||issue27(g,[0,200])||!issue27(g,[250,200])||!issue27(g,[601,200]))throw Error('slab boundaries '+g.note);
 }""")
 p.get_by_label('Ön hesap modeli').select_option(index=0)
 p.get_by_label('Ön hesap modeli').select_option(label='Açık proje')
 inputs=p.locator('#manager input')
 for i,v in enumerate(['500','30000','700','200']):
  inputs.nth(i).fill(v)
 status=p.locator('#manager [role=status]')
 assert 'alanı dışında' in status.inner_text()
 inputs.nth(2).fill('100')
 assert not status.inner_text()
 p.get_by_text('Planda yerleştir').tap()
 svg=p.locator('svg[aria-label="Deneme yük planı"]')
 svg.tap()
 assert 'boşluğunda' in status.inner_text(),status.inner_text()
 assert svg.locator('circle[fill="#ff906e"]').count()==1
 print('slab edge, opening, outside and touch passed')
 p.evaluate("""()=>{
  const e=M.floors[0].e[0];
  e.openings[0].p=[[50,50],[150,50],[150,150],[50,150]];
  M.floors[0].e.push(...[[0,0],[1,0],[0,1],[1,1]].map((a,i)=>({type:'Kolon',id:'S'+i,name:'S'+i,w:40,h:40,a})));
 }""")
 p.get_by_label('Ön hesap modeli').select_option(index=0)
 p.get_by_label('Ön hesap modeli').select_option(label='Açık proje')
 inputs.nth(1).fill('30000')
 q=p.get_by_label('D1 · 23.000')
 q.fill('5')
 text=p.locator('#manager').inner_text()
 assert 'Bileşke 115.00 kN · X 308.70 cm · Y 204.35 cm' in text,text
 p.get_by_text('Katları hesapla').tap()
 p.wait_for_selector('#manager td')
 # 120 kN centered load minus 5 kN at the opening center.
 A=np.array([[1,1,1,1],[0,600,0,600],[0,0,400,400]],float)
 expected=np.linalg.lstsq(A,[115,120*300-500,120*200-500],rcond=None)[0]
 np.testing.assert_allclose([float(t) for t in p.locator('#manager td').all_inner_texts()[5::4]],expected,atol=.0051)
 for i,v in [(0,'115'),(2,'100'),(3,'100')]:inputs.nth(i).fill(v)
 assert 'Bileşke 230.00 kN · X 204.35 cm · Y 152.17 cm' in p.locator('#manager').inner_text()
 q.fill('-1')
 p.get_by_text('Katları hesapla').tap()
 assert not p.locator('#manager td').count()
 print('eccentric opening, surface reactions, mixed loads and negative input passed')
 p.get_by_label('Ön hesap modeli').select_option(index=5)
 p.get_by_text('Katları hesapla').tap()
 p.wait_for_selector('#manager td')
 assert 'Toplam 115.00 kN' in p.locator('#manager').inner_text()
 print('surface demo passed')
 p.evaluate("""()=>{
  mgr.hidden=true;M=examples19()[0].m;M.floors.length=1;
  F().e.push({id:'d29',type:'Döşeme',name:'D29',a:[0,0],b:[1,1],w:15,h:16,kot:0});
  fi=0;ensureFloorAxes(M);view='form';tool='Döşeme';selected='d29';setup();fit();
 }""")
 p.get_by_text('Döşeme yükleri',exact=True).tap()
 p.get_by_label('Ek sabit yük G').fill('1.5')
 p.get_by_label('Hareketli yük Q').fill('2')
 p.get_by_label('Beton öz ağırlığını ekle').check()
 assert 'Toplam 7.500' in p.locator('#manager').inner_text()
 p.get_by_text('Yükleri projeye kaydet').tap()
 assert p.locator('#manager').is_hidden(),p.locator('#manager').inner_text()
 assert p.evaluate("""()=>{
  const m=validateProject(JSON.parse(JSON.stringify(M))),e=m.floors[0].e.at(-1);
  return gravity29(e).total===7.5&&gravity29({...e,h:20}).total===8.5&&gravity29({...e,gravity29:{...e.gravity29,include:false}}).total===3.5
 }""")
 p.locator('#analysisMenu').tap()
 p.locator('#axial19').tap()
 assert p.get_by_label("Ön hesap modeli").input_value()=="Açık proje"
 assert p.get_by_label('D29 · 24.000').input_value()=='7.5'
 p.locator('#manager input').nth(1).fill('30000')
 p.get_by_text('Katları hesapla').tap()
 p.wait_for_selector('#manager td')
 assert 'Toplam 180.00 kN' in p.locator('#manager').inner_text()
 print('slab edit, JSON, thickness, optional self weight and project transfer passed')
 p.evaluate("""()=>{
  mgr.hidden=true;M=examples19()[0].m;fi=0;selected=null;
  for(const f of M.floors)delete f.load;
  ensureFloorAxes(M);setup();fit();
 }""")
 p.locator('#analysisMenu').tap()
 p.locator('#axial19').tap()
 p.get_by_label('Ön hesap modeli').select_option(label='Açık proje')
 save=p.get_by_text('Noktaları ve kat E değerlerini kaydet')
 inputs=p.locator('#manager input')
 for i,v in enumerate([100,32000,300,200,400,31000,300,200]):
  inputs.nth(i).fill(str(v))
 p.get_by_text('+ Noktasal yük ekle').first.tap()
 for i,v in enumerate([200,300,200]):inputs.nth(4+i).fill(str(v))
 save.tap()
 p.get_by_text('3 noktasal yük kaydedildi.',exact=False).wait_for()
 inputs.nth(4).fill('-4')
 save.tap()
 assert p.evaluate("M.floors[0].vertical30.points[1].P")==200
 p.evaluate("""()=>{
  mgr.hidden=true;M=validateProject(JSON.parse(JSON.stringify(M)));
  fi=1;setup();fit();
 }""")
 p.locator('#analysisMenu').tap()
 p.locator('#axial19').tap()
 assert p.get_by_label('Ön hesap modeli').input_value()=='Açık proje'
 assert [inputs.nth(i).input_value() for i in (0,1,4,7,8)]==['100','32000','200','400','31000']
 p.get_by_text('Katları hesapla').tap()
 p.wait_for_selector('#manager td')
 assert 'Toplam 700.00 kN' in p.locator('#manager').inner_text()
 p.get_by_text('İlk noktayı temizle').first.tap()
 save.tap()
 assert p.evaluate("M.floors.map(f=>f.vertical30.points.map(p=>p.P))")==[[200],[400]]
 print('point persistence, invalid save, JSON reload, floor switch and deletion passed')
 p.evaluate("""()=>{mgr.hidden=true;fi=0;view='plan';tool='Seç';selected=null;setup();fit()}""")
 p.get_by_text('Noktasal yükler',exact=True).tap()
 def touch(x,y):
  p.touchscreen.tap(*p.evaluate('v=>{const [x,y]=xy(v),b=cv.getBoundingClientRect();return [b.left+x,b.top+y]}',[x,y]))
 touch(300,200)
 assert p.get_by_label('Düzenlenecek yük').input_value()=='1. nokta · 200 kN'
 p.locator('#manager input').first.fill('250')
 p.get_by_text('Yükü kaydet',exact=True).tap()
 assert p.evaluate('F().vertical30.points[0].P')==250
 p.evaluate('()=>{fi=1;setup();fit()}')
 touch(300,200)
 assert p.get_by_label('Düzenlenecek yük').input_value()=='1. nokta · 400 kN'
 p.get_by_text('Vazgeç',exact=True).last.tap()
 touch(100,100)
 assert p.get_by_label('Düzenlenecek yük').input_value()=='Yeni yük'
 p.locator('#manager input').first.fill('80')
 p.get_by_text('Yükü kaydet',exact=True).tap()
 assert p.evaluate('F().vertical30.points.length')==2
 touch(100,100)
 p.get_by_text('Yükü sil',exact=True).tap()
 assert p.evaluate('M.floors.map(f=>[f.vertical30.E,...f.vertical30.points.map(v=>v.P)])')==[[32000,250],[31000,400]]
 print('main plan load create, floor isolation, edit and delete passed')
 p.evaluate("""()=>{
  fi=0;const f=F();
  f.e.push({id:'D32',type:'Döşeme',name:'D32',a:[0,0],b:[1,1],w:16,h:16,kot:0});
  setup();fit()
 }""")
 p.get_by_text('Yayılı yükler',exact=True).tap()
 touch(200,200)
 p.get_by_label('Ek sabit yük G').fill('1')
 p.get_by_label('Hareketli yük Q').fill('2')
 p.get_by_label('Beton öz ağırlığını ekle').check()
 p.get_by_text('Yükleri projeye kaydet').tap()
 assert p.evaluate('gravity29(F().e.at(-1)).total')==7
 assert p.evaluate("""()=>{
 const a=[[0,0],[200,0],[200,200],[0,200]],h=[[60,60],[140,60],[140,140],[60,140]];
 const pos=label32([a,h]);return !insideSlab32([a,h],[100,100])&&insideSlab32([a,h],[pos.x,pos.y])
 }""")
 touch(200,200)
 p.get_by_label('Ek sabit yük G').fill('1.5')
 p.get_by_text('Yükleri projeye kaydet').tap()
 p.get_by_text('Yayılı yükleri kapat').tap()
 p.locator('#analysisMenu').tap()
 p.locator('#axial19').tap()
 assert p.get_by_label('D32 · 24.000').input_value()=='7.5'
 p.get_by_text('Katları hesapla').tap()
 p.wait_for_selector('#manager td')
 assert 'Toplam 830.00 kN' in p.locator('#manager').inner_text()
 print('slab overlay, opening exclusion, load update and transfer passed')
 before=p.evaluate('JSON.stringify(M)')
 p.locator('#manager .floorHead button').tap()
 p.locator('#analysisMenu').tap()
 p.locator('#audit33').tap()
 assert 'Kayıtlı yük toplamı · 830,00 kN' in p.locator('#manager').inner_text()
 assert p.evaluate('audit33(M).totals')==dict(extraG=0,extraQ=0,dead=36,self=96,live=48,point=650,pointG=0,pointQ=0,total=830)
 assert p.evaluate("""()=>{
  const m=structuredClone(M),f=m.floors[0],s=f.e.at(-1);
  const copy=structuredClone(s);copy.name='D33';copy.id='D33';f.e.push(copy);
  const overlap=audit33(m);f.e.pop();delete s.gravity29;
  const missing=audit33(m);s.gravity29={g:0,q:0,include:false};
  const zero=audit33(m);
  return overlap.totals===null&&overlap.floors[0].errors.length===1&&
    missing.floors[0].warnings.some(t=>t.includes('tanımlanmamış'))&&
    !zero.floors[0].warnings.some(t=>t.includes('tanımlanmamış'))&&zero.totals.total===650
 }""")
 p.get_by_text('Açık projede yük aktarımına geç').tap()
 assert p.get_by_label('Ön hesap modeli').input_value()=='Açık proje'
 assert before==p.evaluate('JSON.stringify(M)')
 print('saved load summary, missing vs zero, overlap and navigation passed')
 kinds=p.get_by_label('Noktasal yük sınıfı')
 assert kinds.first.input_value()==''
 kinds.first.select_option('G')
 kinds.nth(1).select_option('Q')
 p.get_by_text('Noktaları ve kat E değerlerini kaydet').tap()
 assert p.evaluate('audit33(validateProject(JSON.parse(JSON.stringify(M)))).totals')==dict(extraG=0,extraQ=0,dead=36,self=96,live=48,pointG=250,pointQ=400,point=0,total=830)
 p.locator('#manager .floorHead button').tap()
 p.get_by_text('Noktasal yükler',exact=True).tap()
 touch(300,200)
 assert kinds.input_value()=='G'
 kinds.select_option('Q')
 p.get_by_text('Yükü kaydet',exact=True).tap()
 assert p.evaluate('audit33(M).totals.pointQ')==650
 p.locator('#analysisMenu').tap()
 p.locator('#audit33').tap()
 text=p.locator('#manager').inner_text()
 assert '698,00 kN' in text and '132,00 kN' in text and '830,00 kN' in text
 print('legacy, classified points, plan edits and G/Q totals passed')
 before=p.evaluate('JSON.stringify(M)')
 p.get_by_text('G ve Q katsayılarını karşılaştır').tap()
 compare=p.locator('#manager details').filter(has_text='G ve Q katsayılarını karşılaştır')
 assert '830,00 → 1.301,60' in compare.inner_text(),compare.inner_text()
 p.get_by_label('Q katsayısı').fill('0')
 assert '830,00 → 184,80' in compare.inner_text()
 p.get_by_label('G katsayısı').fill('0')
 assert 'En az biri pozitif' in compare.inner_text()
 assert p.evaluate('JSON.stringify(M)')==before
 print(p.evaluate("""()=>{
 const m=structuredClone(M),f=m.floors[0],p=f.vertical30.points[0];
 p.x=100;p.y=80;
 const r=factors35(audit33(m).floors,1.4,1.6).rows[0];
 const slab=132*1.4+48*1.6;
 if(Math.abs(r.x-(300*slab+100*400)/(slab+400))>1e-7||Math.abs(r.y-(200*slab+80*400)/(slab+400))>1e-7)throw Error('eccentric');
 function blocked(){try{factors35(audit33(m).floors,1,1)}catch{return true}return false}
 delete p.kind;if(!blocked())throw Error('unclassified');
 p.kind='Q';delete f.e.at(-1).gravity29;if(!blocked())throw Error('missing');
 return 'factors, eccentricity, zero and missing data passed'
 }"""))
 p.get_by_label('G katsayısı').fill('1.4')
 action=compare.get_by_text('Mesnet kuvvetlerini karşılaştır')
 action.tap()
 compare.locator('td').first.wait_for()
 assert '46,20' in compare.inner_text() and '0,00' in compare.locator('table').last.inner_text()
 p.get_by_label('Q katsayısı').fill('1.6')
 assert compare.locator('td').count()==0
 action.tap()
 compare.locator('td').first.wait_for()
 assert '325,40' in compare.inner_text() and '160,00' in compare.inner_text()
 balance=compare.get_by_text('Kat dengesi · 2 katta iki yük durumu dengede')
 balance.tap()
 assert 'Kat 661,60 · Üstten 640,00 · Tepki 1.301,60 kN' in compare.inner_text()
 assert 'My (kNm)' in compare.inner_text()
 balance.tap()
 import csv
 with p.expect_download() as download:
  compare.get_by_text('Mesnet raporunu indir (CSV)').tap()
 with open(download.value.path(),encoding='utf-8-sig',newline='') as file:
  records=list(csv.DictReader(file,delimiter=';'))
 assert len(records)==16 and all(len(r)==17 for r in records)
 def numeric(record,key):return float(record[key].replace(',','.'))
 for r in records:
  top=r['Kat']=='2. kat'
  scaled=r['Yük durumu']=='Katsayılı'
  N=(160 if top else 325.4) if scaled else (100 if top else 207.5)
  short=N*30000/((31000 if top else 32000)*1600)
  lower=(325.4 if scaled else 207.5)*30000/(32000*1600)
  np.testing.assert_allclose([numeric(r,k) for k in ['G katsayısı','Q katsayısı','N (kN)','Ortalama gerilme (MPa)','Kısalma (mm)','Üst uç hareketi (mm)']],[1.4 if scaled else 1,1.6 if scaled else 1,N,N/160,short,short+lower if top else short])
 print('downloaded CSV checked 16 rows and both load cases')
 import subprocess
 with p.expect_popup() as popup:
  compare.get_by_text('Yazdır / PDF önizlemesi').tap()
 report=popup.value
 report.wait_for_selector('footer')
 assert report.locator('tbody tr').count()==20
 assert report.locator('figure svg').count()==2
 assert report.locator('figure text').count()==8
 assert 'S1 · 325,40' in report.locator('figure').first.text_content()
 assert report.locator('table').first.locator('tbody tr').last.locator('td').all_inner_texts()[:4]==['Katsayılı','661,60','640,00','1.301,60']
 assert 'Toplam G 132,00' in report.locator('body').inner_text()
 report.pdf(path='/tmp/sample43.pdf',prefer_css_page_size=True,print_background=True)
 text=subprocess.check_output(['pdftotext','-layout','/tmp/sample43.pdf','-']).decode()
 assert all(v in text for v in ['1.301,60','325,40','160,00','2,034','Katsayılı','1,4G + 1,6Q'])
 assert len([part for part in text.split(chr(12)) if part.strip()])==2
 report.close()
 print('PDF preview, 16 rows and Turkish values passed')
 assert p.evaluate('JSON.stringify(M)')==before
 data=p.evaluate("""async()=>{
 const m=structuredClone(M);
 m.floors[0].vertical30.points[0].x=100;
 m.floors[1].vertical30.points[0].y=80;
 const {floors}=audit33(m);
 const r=await compare36(m,floors,factors35(floors,1.4,1.6).rows);
 return r.scaled.map(q=>q.rows.map(r=>r.N))
 }""")
 for i,loads in enumerate([[(261.6,300,200),(400,100,200),(640,300,80)],[(640,300,80)]]):
  rhs=sum(P*np.array([1,x,y]) for P,x,y in loads)
  np.testing.assert_allclose(data[i],np.linalg.lstsq(A,rhs,rcond=None)[0],atol=1e-7)
 print('factored reactions, eccentric sources and unloaded top floor passed')
 wall=p.evaluate("""async()=>{
 const m=examples19()[3].m;
 m.floors.forEach((f,i)=>f.vertical30={E:30000,points:[{kind:i?'Q':'G',P:500,x:200,y:150}]});
 const {floors}=audit33(m);
 const r=await compare36(m,floors,factors35(floors,1.4,1.6).rows);
 return r.scaled.map(q=>q.rows.map(r=>r.N))
 }""")
 C=np.column_stack((A,[1,300,0]))
 for i,P in enumerate([1500,800]):
  D=np.diag([1600]*4+[560*(25+5*i)])
  expected=D@C.T@np.linalg.solve(C@D@C.T,P*np.array([1,200,150]))
  np.testing.assert_allclose(wall[i],expected,atol=1e-7)
 print('factored wall and column checks passed')
 plan=compare.locator('svg[aria-label="Mesnet kuvvet planı"]')
 p.get_by_label('Kuvvet planı katı').select_option(index=0)
 plan.locator('path[data-member="2"]').tap()
 info=compare.locator('[aria-live="polite"]')
 assert 'S3' in info.inner_text() and '325,40' in info.inner_text() and '207,50' in info.inner_text()
 metric=p.get_by_label('Plan büyüklüğü')
 metric.select_option(index=1)
 assert '2,034' in plan.text_content() and '1,297 MPa' in info.inner_text()
 assert '1.600,00 cm²' in info.inner_text()
 p.get_by_text('En büyük mutlak değeri seç').tap()
 metric.select_option(index=0)
 p.get_by_label('Planda gösterilen kuvvet').select_option(index=1)
 assert '207,50' in plan.text_content()
 p.get_by_label('Kuvvet planı katı').select_option(index=1)
 assert '100,00' in plan.text_content() and '160,00' in info.inner_text()
 def mm39(v):return f'{v:.4f}'.replace('.',',')
 k1=32000*1600/30000
 k2=31000*1600/30000
 metric.select_option(index=2)
 assert mm39(100/k2) in plan.text_content()
 metric.select_option(index=3)
 assert mm39(100/k2+207.5/k1) in plan.text_content()
 p.get_by_label('Planda gösterilen kuvvet').select_option(index=0)
 assert mm39(160/k2+325.4/k1) in plan.text_content()
 assert mm39(160/k2) in info.inner_text()
 p.get_by_text('En büyük mutlak değeri seç').tap()
 p.get_by_label('Q katsayısı').fill('0')
 assert not plan.count()
 action.tap()
 plan.wait_for()
 p.get_by_label('Kuvvet planı katı').select_option(index=1)
 assert plan.locator('path[fill="#92a7b8"]').count()==4
 metric.select_option(index=2)
 assert '0,0000' in plan.text_content()
 metric.select_option(index=3)
 assert mm39(46.2/k1) in plan.text_content()
 assert plan.locator('path[fill="#40cfbc"]').count()==4
 print('mobile relative and absolute motion, loaded and unloaded top passed')
 assert before==p.evaluate('JSON.stringify(M)')
 print('force map tap, baseline, floor switch, clear and zero passed')
 print(p.evaluate("""async()=>{
  const m=examples19()[3].m;
  m.floors.forEach(f=>f.vertical30={E:30000,points:[{kind:'G',P:400,x:590,y:390}]});
  const {floors}=audit33(m);
  const result=await compare36(m,floors,factors35(floors,1.4,1.6).rows);
  const box=document.createElement('div');
  forcePlan37(box,result.stories,result.base,result.scaled,n=>n.toFixed(2));
  const paths=box.querySelectorAll('path');
  if(paths.length!==5||!box.querySelector('path[fill="#ff9563"]'))throw Error('tension');
  box.querySelector('path[data-member="4"]').dispatchEvent(new MouseEvent('click'));
  if(!box.querySelector('[aria-live]').textContent.includes('P1'))throw Error('wall');
  return 'tension and wall selection passed'
 }"""))
 plan.locator('path[data-member="0"]').tap()
 p.get_by_text('Seçili mesnedi referans al').tap()
 plan.locator('path[data-member="1"]').tap()
 pair=compare.locator('[role=status]')
 assert '600,00 cm' in pair.inner_text() and '0,0000 ‰' in pair.inner_text()
 assert plan.locator('line').count()==1
 p.get_by_label('Kuvvet planı katı').select_option(index=0)
 assert pair.is_hidden()
 p.get_by_text('En büyük hareket farkını bul').tap()
 assert '0,0000 mm' in pair.inner_text()
 print(p.evaluate("""()=>{
 const a={x:0,y:0,totalMM:1},b={x:300,y:400,totalMM:3};
 if(pair40(a,b).slope!==.4||pair40(b,a).slope!==-.4||pair40(a,a).slope!==null)throw Error('pair');
 return 'reference, zero, floor reset, signed diagonal slope passed'
 }"""))
 p.get_by_text('Katlara göre en büyük hareket farkı',exact=True).tap()
 summary=compare.locator('details').filter(has_text='Katlara göre en büyük hareket farkı')
 buttons=summary.locator('button')
 assert buttons.count()==4
 buttons.nth(2).tap()
 assert p.get_by_label('Kuvvet planı katı').input_value()=='2. kat'
 assert p.get_by_label('Planda gösterilen kuvvet').input_value()=='G + Q'
 assert plan.locator('line').count()==1
 assert '0,0000 mm' in pair.inner_text()
 print(p.evaluate("""()=>{
 const rows=xs=>xs.map(totalMM=>({totalMM}));
 const base=[{rows:rows([.5,-.4,.7])}],scaled=[{rows:rows([1.3,.9,-.8])}];
 const box=document.createElement('div');
 const triangles=examples19()[1].m;
 const f=triangles.floors[0];
 const story={name:'Kat',...floor18(triangles,f)};
 for(const levels of [base,scaled]) levels[0].rows.forEach((r,i)=>Object.assign(r,section18(story.supports[i].pieces),{name:'S'+i,N:0,mm:0,stressMPa:0}));
 forcePlan37(box,[story],base,scaled,String);
 const [a,b]=box.querySelectorAll('details button');
 if(!a.textContent.includes('1,1000')||!b.textContent.includes('2,1000'))throw Error('max');
 for(const [btn,names] of [[a,'S1 → S2'],[b,'S2 → S0']]){
  btn.click();
  if(!box.querySelector('[role=status]').textContent.includes(names))throw Error(names);
 }
 return 'summary navigation and distinct load-case extrema passed'
 }"""))
 import io
 raw=p.evaluate("""async()=>{
  const m=examples19()[4].m;
  m.floors[1].name='=Deneme;"Üst"';
  m.floors.forEach(f=>f.vertical30={E:30000,points:[{kind:'G',P:400,x:590,y:390}]});
  const {floors}=audit33(m);
  return report42(await compare36(m,floors,factors35(floors,1,1).rows),[1,1],floors)
 }""")
 data=list(csv.DictReader(io.StringIO(raw.lstrip('\ufeff')),delimiter=';'))
 assert any(r['Tür']=='Perde' for r in data)
 assert any('örtüşme yok' in r['Uyarılar'] for r in data)
 assert all(r['Kat']=="'=Deneme;\"Üst\"" for r in data if 'örtüşme yok' in r['Uyarılar'])
 assert any(numeric(r,'N (kN)')<0 and 'Çekme' in r['Uyarılar'] for r in data)
 print('CSV floor warnings, escaped names, wall and tension passed')
 print(p.evaluate("""async()=>{
 const m=structuredClone(M);
 m.floors[1].vertical30.points[0].x=140;
 m.floors[0].vertical30.points[0].y=70;
 const {floors}=audit33(m),w=[1.4,1.6];
 const {scaled}=await compare36(m,floors,factors35(floors,...w).rows);
 const check=()=>balance45(floors[0],scaled,0,w);
 if(!check().ok||!balance45(floors[1],scaled,1,w).ok)throw Error('unbalanced');
 const rows=scaled[0].rows;rows[0].N+=10;rows[3].N-=10;
 const bad=check();
 const card=balancePanel46({base:await run18({stories:m.floors.map((f,i)=>({...floor18(m,f),E:f.vertical30.E,...factors35(floors,1,1).rows[i]}))}),scaled},floors,w,String);
 if(!card.open||!card.textContent.includes('Katsayılı · Denge hatası')||!card.textContent.includes('Sonuçları kullanmayın'))throw Error('warning panel');
 if(bad.passed.join()!=='true,false,false')throw Error('component diagnosis');
 if(bad.ok||Math.abs(bad.errors[1]-40)>1e-7||Math.abs(bad.errors[2]-60)>1e-7)throw Error('moment');
 rows[3].N+=10;
 if(check().ok||Math.abs(check().errors[0]-10)>1e-7)throw Error('force');
 return 'floor balance and injected moment/force errors passed'
 }"""))
 p.get_by_text('Kolon ve perde öz ağırlığını ekle').tap()
 p.get_by_text('Öz ağırlıkla hesapla').tap()
 p.get_by_text('Ek sabit yük 96,00 kN',exact=False).wait_for()
 assert 'Taban tepkisi · G + Q 925,36 kN' in compare.inner_text()
 print(p.evaluate("""async()=>{
 for(const index of [0,2,3]){
  const m=examples19()[index].m;
  const stories=m.floors.map(f=>({...floor18(m,f),...f.load}));
  const base=await run18({stories});
  const data=await weight47({stories,base,scaled:base},25,1.4);
  let above=0;
  for(let i=data.length-1;i>=0;i--){
   const s=data[i],h=stories[i].H;
   const areas=index===3?[1600,1600,1600,1600,560*(25+5*i)]:index===2?[1800,2400,2400,2400]:[1600,1600,1600,1600];
   let bottom=0;
   s.rows.forEach((r,j)=>{
    const W=areas[j]*h*25/1e6;
    if(Math.abs(r.W-W)>1e-8||Math.abs(r.scaled.bottom-r.scaled.top-1.4*W)>1e-8)throw Error('weight');
    if(index===0&&Math.abs(r.base.top-(i?100:312))>1e-8)throw Error('top');
    bottom+=r.base.bottom;
   });
   above+=m.floors[i].load.P+areas.reduce((a,b)=>a+b)*h*25/1e6;
   if(Math.abs(bottom-above)>1e-7)throw Error('balance');
  }
 }
 return 'uniform weight, net wall, L section and bottom reactions passed'
 }"""))
 with p.expect_download() as download:
  p.get_by_text('Öz ağırlıklı CSV indir').tap()
 with open(download.value.path(),encoding='utf-8-sig',newline='') as file:
  weighted=list(csv.DictReader(file,delimiter=';'))
 assert len(weighted)==16
 for r in weighted:
  assert 'denge sağlanamadı' not in r['Uyarılar']
  assert numeric(r,'Öz ağırlık G (kN)')==12
  np.testing.assert_allclose(numeric(r,'Alt N (kN)')-numeric(r,'Üst N (kN)'),12*numeric(r,'G katsayısı'))
 with p.expect_popup() as popup:
  p.get_by_text('Öz ağırlıklı PDF önizlemesi').tap()
 report=popup.value
 report.wait_for_selector('footer')
 text=report.locator('body').inner_text()
 assert '925,36 kN' in text and '318,30 kN' in text and 'denge sağlanamadı' not in text,text[:500]
 report.pdf(path='/tmp/weighted48.pdf',prefer_css_page_size=True,print_background=True)
 report.close()
 print('weighted CSV and PDF, bottom reactions and end differences passed')
 print(p.evaluate("""()=>{
 const m=structuredClone(M),f=m.floors[0],e=f.e.at(-1);
 const check=()=>slabDeduction49(audit33(m).floors,m.floors.map(s=>floor18(m,s)))[0];
 const eq=(x,y)=>{if(Math.abs(x-y)>1e-7)throw Error(x+' vs '+y)};
 eq(check().deduct,.64);
 e.gravity29.include=false;eq(check().deduct,0);
 e.gravity29.include=true;
 f.e[0].anchor=0;
 const a=check();eq(a.deduct,1.12);
 const r=a.entries.reduce((s,v)=>s+v.G*v.x,0);
 eq(r,132*300-4*(1600*20+400*590+400*10+400*590)/10000);
 e.kot=8;eq(check().deduct,.88);
 e.kot=16;eq(check().deduct,.64);
 return 'overlap, disabled self weight, eccentric first moment and split elevations passed'
 }"""))
 print(p.evaluate("""()=>{
 const eq=(a,b)=>{if(Math.abs(a-b)>1e-7)throw Error(a+' vs '+b)};
 const m=examples19()[0].m;m.floors.length=1;
 const f=m.floors[0],beam={name:'K1',id:'k1',type:'Kiriş',a:[0,0],b:[1,0],w:30,h:60,beamGrip:15};
 f.e.push(beam);
 function calculate(entries=[]){
  const adjusted=[{entries:[],warnings:[],total:0}];
  beamWeight50(m,[{entries}],adjusted,25);return adjusted[0];
 }
 eq(calculate().beamG,560*30*60*25/1e6);
 const slab={net:[[[[0,0],[600,0],[600,400],[0,400]]]],gamma:25,thickness:16,kot:0};
 eq(calculate([slab]).beamG,560*(30*60-15*16)*25/1e6);
 slab.gamma=0;eq(calculate([slab]).beamG,25.2);
 f.e=[beam,{...beam,type:'Perde',name:'P',id:'p',a:[0,0],b:[0,1],wallHeight:300}];
 eq(calculate().beamG,(600*30-15*15)*60*25/1e6);
 f.e=[beam,{...beam,type:'Kiriş',name:'K2',id:'k2',a:[0,0],b:[0,1],h:40}];
 eq(calculate().beamG,(600*30*60+400*30*40-15*15*40)*25/1e6);
 return 'beam-column, slab, wall and mixed-depth intersections passed'
 }"""))
 p.evaluate("""()=>{
 mgr.hidden=true;M=examples19()[0].m;M.floors.length=1;fi=0;
 const f=F();f.vertical30={E:30000,points:[{P:100,x:300,y:200,kind:'G'}]};
 f.e.push({name:'K1',id:'k1',type:'Kiriş',a:[0,0],b:[1,0],w:30,h:60,beamGrip:15});
 ensureFloorAxes(M);setup();fit();
 }""")
 p.locator('#analysisMenu').tap()
 p.locator('#audit33').tap()
 p.get_by_text('G ve Q katsayılarını karşılaştır').tap()
 action.tap()
 p.get_by_text('Kolon ve perde öz ağırlığını ekle').tap()
 p.get_by_label('Kiriş öz ağırlığını dahil et').check()
 p.get_by_text('Öz ağırlıkla hesapla').tap()
 p.get_by_text('Net kiriş yükü 25,20 kN',exact=False).wait_for()
 assert 'Taban tepkisi · G + Q 173,20 kN' in compare.inner_text()
 with p.expect_download() as download:
  p.get_by_text('Öz ağırlıklı CSV indir').tap()
 with open(download.value.path(),encoding='utf-8-sig',newline='') as file:
  data=list(csv.DictReader(file,delimiter=';'))
 assert abs(numeric(data[0],'Kat net kiriş G (kN)')-25.2)<1e-7
 assert not any('denge sağlanamadı' in r['Uyarılar'] for r in data)
 assert abs(sum(numeric(r,'Alt N (kN)') for r in data if r['Yük durumu']=='G + Q')-173.2)<1e-7
 print('mobile beam activation, base and CSV passed')
 p.get_by_text('Kiriş kesme ve moment ön hesabı').tap()
 p.get_by_text('Maksimum moment 20,16 kNm',exact=False).wait_for()
 slider=p.get_by_label('Kiriş kesiti')
 slider.fill('1000')
 assert 'V -12,60 kN · M 0,00 kNm' in compare.inner_text()
 print(p.evaluate("""()=>{
 const eq=(a,b)=>{if(Math.abs(a-b)>1e-6)throw Error(a+' vs '+b)};
 const ring=[[0,-10],[400,-10],[400,10],[0,10]];
 const input={a:[0,0],b:[400,0],kind:'Normal',slices:[{net:[[ring]],density:25}],W:20};
 let r=simple51(input);eq(r.A,10);eq(r.B,10);eq(r.peak.M,10);eq(r.at(1).M,7.5);
 const rotate=([x,y])=>[.6*x-.8*y,.8*x+.6*y];
 r=simple51({...input,b:[240,320],slices:[{net:[[ring.map(rotate).reverse()]],density:25}]});eq(r.peak.M,10);
 r=simple51({...input,b:[600,0]});eq(r.B,20/3);eq(r.peak.x,8/3);eq(r.peak.M,160/9);
 try{simple51({...input,kind:'Konsol'});throw Error('accepted')}catch(e){if(e.message==='accepted')throw e}
 return 'uniform, oblique, partial, cantilever exclusion and mobile shear passed'
 }"""))
 chart=p.get_by_label('Kiriş kesme ve moment diyagramları')
 dots=chart.locator('circle')
 assert dots.count()==2 and dots.first.get_attribute('cx')=='300'
 slider.fill('250')
 assert '6,75 kN' in chart.text_content() and '15,10 kNm' in chart.text_content(),chart.text_content()
 assert dots.first.get_attribute('cx')==dots.last.get_attribute('cx')=='90'
 chart.scroll_into_view_if_needed()
 box=chart.bounding_box()
 p.touchscreen.tap(box['x']+box['width']*.75,box['y']+box['height']*.75)
 assert 770<int(slider.input_value())<805
 p.get_by_text('Maksimum momente git').tap()
 assert '20,16 kNm' in chart.text_content() and '3,00 m' in chart.text_content()
 assert abs(float(dots.first.get_attribute('cy'))-78)<1e-6
 chart.screenshot(path='/tmp/beam52.png')
 print('synchronized charts, quarter span, touch and peak passed')
 p.get_by_label('Ek yayılı yük (kN/m)').fill('2')
 p.get_by_label('Tekil yük (kN)',exact=True).fill('30')
 assert 'Tekil yük konumu' in compare.inner_text()
 p.get_by_label('A ucundan konum (m)').fill('2')
 p.get_by_text('Tekil yüke git',exact=True).tap()
 assert 'V sol 26,50 kN · V sağ -3,50 kN' in compare.inner_text(),compare.inner_text()[-1000:]
 assert 'Maksimum moment 65,91 kNm' in compare.inner_text()
 assert '65,91 kNm' in chart.text_content()
 slider.fill('1000')
 assert 'V -28,60 kN · M 0,00 kNm' in compare.inner_text()
 chart.screenshot(path='/tmp/load53.png')
 print('combined UDL, point load jump, peak and end shear passed')
 save54=p.get_by_text('Kiriş ek yüklerini kaydet',exact=True)
 save54.tap()
 p.get_by_text('Her etkin kiriş yükü',exact=False).wait_for()
 p.get_by_label('Yayılı yük sınıfı').select_option('G')
 p.get_by_label('Tekil yük sınıfı').select_option('Q')
 save54.tap()
 p.get_by_text('Kayıtlı yük toplamı · 142,00 kN').wait_for()
 print(p.evaluate("""()=>{
 const m=validateProject(JSON.parse(JSON.stringify(M))),f=m.floors[0];
 const {floors}=audit33(m),t=factors35(floors,1.4,1.6);
 if(Math.abs(t.total-204.8)>1e-8||Math.abs(t.rows[0].x-(156.8*300+48*200)/204.8)>1e-7)throw Error('resultant');
 mgr.hidden=true;M=m;fi=0;view='form';tool='Kiriş';selected='k1';setup();fit();
 return 'saved G/Q and resultant passed'
 }"""))
 p.get_by_text('Kiriş yükleri',exact=True).tap()
 assert p.get_by_label('Tekil yük sınıfı').input_value()=='Q'
 p.get_by_label('A ucundan konum (m)').fill('8')
 save54.tap()
 assert p.evaluate('F().e.at(-1).beam54.d')==2
 p.get_by_label('A ucundan konum (m)').fill('3')
 save54.tap()
 assert p.evaluate('F().e.at(-1).beam54.d')==3
 p.locator('#analysisMenu').tap()
 p.locator('#axial19').tap()
 assert 'Bileşke 142.00 kN' in p.locator('#manager').inner_text()
 print('beam edit, invalid station and single inclusion passed')
