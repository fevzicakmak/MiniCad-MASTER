from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for name,depth in [('R2',65)]:
  data=p.evaluate("""([name,h])=>{
   const m=reference68a.project(name);
   m.floors[0].e.find(e=>e.type==='Kiriş').h=h;
   M=validateProject(m);fi=0;
   const raw=reference68a.inputs();window.test68={raw};
   const model=modal84(raw,true);
   const {G,Q}=model.mesh89.b61.loads.loadVectors;
   window.ref172=[G,Q].map(v=>[...model.system90.stations,...model.system90.shellNodes].reduce((s,n)=>s+v[n.dofs[2]-1],0));
   return [0,1].map(q=>{
    const g=gravity118(model,{name:q?'G+Q':'G',g:1,q}),r=g.supports121();
    const result=contributions124(g.frames,r);
    const bad=contributions124(g.frames,r.map(x=>({...x,other:x.other.map((v,i)=>i===4?v+1:v)})));
    if(bad.some(x=>x.ok||x.axes))throw Error('balance');
    return result;
   });
  }""",[name,depth])
  for rows in data:
   assert len(rows)==(8 if name=='R2' else 4)
   for g in rows:
    assert g['ok'] and not g['realDesignAllowed']
    for a in g['axes']:
     assert len(a['rows'])==2
     np.testing.assert_allclose(sum(r['direct']+r['added'] for r in a['rows']),a['net'],atol=1e-8)
     np.testing.assert_allclose(a['net']+a['other']+a['point'],a['total'],atol=1e-7)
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
 texts=[]
 for load in ['G','G+Q']:
  choice.select_option(load)
  assert group.locator('[data-connection]').count()==0
  group.get_by_text('Düşey kuvvetleri hesapla').tap()
  group.get_by_text("Kat yükleri ve düşey denge").tap()
  screen=group.locator("[data-balance161]").inner_text()
  group.get_by_text('Temel teması · G ve G+Q',exact=True).tap()
  text=group.locator('[data-connection]').inner_text()
  summary=group.locator("[data-balance]").inner_text()
  assert summary in text and summary.count("Denge tolerans içinde")==2
  assert summary.count("Bileşke X/Y")==2 and summary.count("ΣFz")==2
  assert '85 yay' in text
  with p.expect_download() as download:
   group.get_by_text('Raporu indir (.txt)').tap()
  assert download.value.path().read_text()==text
  assert screen in text
  table=group.get_by_role("table",name="Kat yükleri (kN)")
  rows=table.locator("tbody tr").evaluate_all("rows=>rows.map(r=>Array.from(r.cells,c=>c.textContent))")
  for label,g,q in rows:
   if label=="Toplam":label="Toplam yük"
   assert label+" · "+(g if load=="G" else q)+" kN" in screen
  group.get_by_text('Kat bazında yük bileşenleri',exact=True).tap()
  tables=group.locator('[data-floor171]')
  assert tables.count()==len(rows)-2
  for i,t in enumerate(tables.all()):
   label=t.get_attribute('data-floor171')
   data=t.locator('tbody tr').evaluate_all('rs=>rs.map(r=>Array.from(r.cells,c=>c.textContent))')
   assert len(data)==5 and data[-1][0]=='Toplam'
   for row in data:
    assert ' | '.join([label]+row) in text.splitlines()
   for j in [1,2,3]:
    assert abs(sum(float(r[j]) for r in data[:4])-float(data[-1][j]))<0.0001
   assert [label,data[-1][1],data[-1][3]]==rows[i]
  box=group.locator('[data-building172="ok"]')
  data=box.locator('tr').evaluate_all('rs=>rs.map(r=>Array.from(r.cells,c=>c.textContent))')
  assert len(data)==9
  for row in data:assert ' | '.join(row) in text.splitlines()
  for note in box.locator('div').all_inner_texts():assert note in text.splitlines()
  for j in [1,2,3]:
   assert abs(sum(float(r[j]) for r in data[1:5])-float(data[5][j]))<0.0001
   assert abs(float(data[7][j]))<=float(data[8][j])
  g,q=p.evaluate("window.ref172")
  assert np.allclose(list(map(float,data[5][1:])),[g,q,g+q],rtol=0,atol=1e-6)
  assert abs(q+92.36)<1e-8 and abs(g+626.33+4.5)<1e-8
  group.get_by_text('Kat momentleri ve bina dengesi',exact=True).tap()
  sections=group.locator('[data-moment173]')
  assert sections.count()==2
  for s in sections.all():
   assert 'Kontrol geçti' in s.inner_text()
   lines=s.locator('tr').evaluate_all('rows=>rows.map(r=>Array.from(r.cells,c=>c.textContent).join(" | "))')
   assert len(lines)==10 and all(line in text.splitlines() for line in lines)
   assert max(abs(float(x)) for x in lines[-1].split(' | ')[1:])<1e-6
  group.get_by_text("Düğüm kotlarına göre kütle",exact=True).tap()
  levels=group.locator("[data-level178]")
  z=[float(el.get_attribute("data-level178")) for el in levels.all()]
  assert len(z)>=3 and z==sorted(set(z))
  assert levels.all_inner_texts()==[s for s in text.splitlines() if s.startswith("Z ") and " t | " in s]
  levels.first.tap()
  assert levels.first.locator("..").locator("[data-part179]").first.is_visible()
  parts=group.locator("[data-part179]").all_text_contents()
  assert parts and parts==[s for s in text.splitlines() if s.startswith("Katkı | ")]
  card=levels.first.locator("..").locator("[data-part179]").first
  card.tap()
  p.wait_for_timeout(650)
  assert card.evaluate("e=>focusState125?.visible165 && focusState125.host===e && fi===focusState125.plan.floor && focusState125.box.innerText.includes(e.textContent)")
  p.get_by_text("Sonuca dön",exact=True).tap()
  assert card.evaluate("e=>document.activeElement===e")
  levels.first.tap()
  group.get_by_text('Eleman katına göre kütle merkezleri',exact=True).tap()
  buttons=group.locator('[data-mass177]')
  assert buttons.count()==2
  for button in buttons.all():
   expected=button.inner_text()
   assert expected in text.splitlines()
   button.tap()
   p.wait_for_timeout(550)
   assert p.evaluate("""expected=>{
    const s=focusState125,c=s.center175,[u,v]=s.marker175;
    return fi===c.floor&&c.text===expected&&u>=0&&v>=0&&u<=W&&v<=H&&u===ox+100*c.x*scale&&v===oy+100*c.y*scale
   }""",expected)
   p.get_by_text('Sonuca dön',exact=True).tap()
   assert button.evaluate('e=>document.activeElement===e')
  texts.append(text)
 assert texts[0]==texts[1]
 b.close()
