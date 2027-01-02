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
  group.get_by_text('Kat bazında kirişler',exact=True).tap()
  area=group.locator('[data-floor156]')
  floor=area.get_by_label('Kiriş katı')
  assert floor.locator('option').count()==2
  seen=set()
  for n in [0,1]:
   floor.select_option(index=n)
   area.get_by_label('Kat bileşeni').select_option('Mz')
   area.get_by_label('Kat sınırı').select_option('En küçük')
   cards=area.locator('[data-beam156]')
   assert cards.count()==4
   with p.expect_download() as dl:
    area.get_by_text("Kat kirişlerini indir · TXT").tap()
   assert dl.value.suggested_filename==f"MiniCad-kat-{n+1}-kirisler.txt"
   lines=[s for s in dl.value.path().read_text().splitlines() if " | " in s and not s.startswith("Yerel")]
   assert len(lines)==64
   buttons=area.locator('[data-limit158]')
   assert buttons.count()==2
   for k,case in enumerate(['G','G+Q']):
    btn=buttons.nth(k)
    assert btn.inner_text().startswith('Mz · Min · '+case+' · ')
    assert btn.inner_text() in dl.value.path().read_text().splitlines()
    btn.tap()
    assert p.evaluate('document.activeElement.dataset.beam156')==btn.get_attribute('data-limit158')
    plan=area.locator('[data-plan159]').nth(k)
    expected=btn.inner_text()
    plan.tap()
    assert p.evaluate('[fi,line158(focusState125.peak147)]')==[n,expected]
    p.get_by_text('Altı kesit bileşeni · G ve G+Q',exact=True).tap()
    txt=p.evaluate('()=>{const v=focusState125.peak147;return report149(v,v.name,v.pair)}')
    component=p.get_by_label('Aynı kesitte yerel bileşen')
    assert component.input_value()=='Mz'
    for i in range(6):
     component.select_option(index=i)
     key,g,q,d,u=p.get_by_role('table',name='Seçili kesit kuvvetleri').locator('tbody tr').nth(i).evaluate('r=>Array.from(r.cells,c=>c.textContent)')
     assert p.locator('[data-compare160]').inner_text()==f'{key} ({u}) · G {g} · G+Q {q} · Δ {d}'
     assert abs(float(q)-float(g)-float(d))<0.000151
     assert p.evaluate('line158(focusState125.peak147)')==expected
    with p.expect_download() as event:
     p.get_by_text('Kesit raporunu indir (.txt)',exact=True).tap()
    assert event.value.path().read_text()==txt
    p.get_by_text('Sonuca dön',exact=True).tap()
    assert plan.evaluate("e=>document.activeElement===e")
    assert floor.evaluate('e=>e.selectedIndex')==n
    assert btn.inner_text()==expected
   for i in range(4):
    card=cards.nth(i)
    ident=card.get_attribute('data-beam156')
    assert ident not in seen
    seen.add(ident)
    card.get_by_text('Kiriş kritik değerleri',exact=True).tap()
    rows=card.locator('tbody tr')
    assert rows.count()==16
    assert lines[i*16:i*16+16]==rows.evaluate_all("rs=>rs.map(r=>Array.from(r.cells,c=>c.textContent).join(' | '))")
    for j in [0,1]:
     data=rows.nth(4+j).evaluate('r=>Array.from(r.cells,c=>c.textContent)')
     assert card.locator('[data-load156]').nth(j).inner_text()==f'{data[2]} · Mz {data[3]} {data[4]} · {data[5]} m · {data[6]}'
    if i==0:
     rows.nth(4).locator('button').press('Enter')
     assert p.evaluate('[fi,String(focusState125.peak147.f.element)]')==[n,ident]
     p.get_by_text('Sonuca dön',exact=True).tap()
     assert rows.count()==16
    assert lines[i*16:i*16+16]==rows.evaluate_all("rs=>rs.map(r=>Array.from(r.cells,c=>c.textContent).join(' | '))")
    card.get_by_text('Kiriş kritik değerleri',exact=True).tap()
 p.evaluate("window.downloadCount=0;HTMLAnchorElement.prototype.click=()=>window.downloadCount++;void 0")
 p.evaluate('M.title+="!"')
 area.get_by_text("Kat kirişlerini indir · TXT").tap()
 assert p.evaluate("window.downloadCount")==0
 area.get_by_label('Kat bileşeni').select_option('Vy')
 assert area.locator('[data-beam156]').count()==0
 b.close()
