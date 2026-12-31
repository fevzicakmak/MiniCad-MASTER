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
  group.get_by_text("Eleman türüne göre yükler",exact=True).tap()
  parts=group.get_by_role("table",name="Eleman yükleri (kN)").locator("tbody")
  assert parts.count()==len(rows)-2
  for part in parts.all():
   lines=part.locator("tr").evaluate_all("rs=>rs.map(r=>Array.from(r.cells,c=>c.textContent))")
   assert len(lines)>1
   for values in lines[1:]:
    assert " · ".join(lines[0]+values)+" · " in text
   for btn in part.get_by_role('button').all():
    kind=btn.inner_text()
    count=int(btn.locator('xpath=../..').locator('td').first.inner_text())
    btn.tap()
    cards=part.locator('[data-member164]')
    assert cards.count()==count
    for card in cards.all():
     name,ident,values=card.evaluate('e=>Array.from(e.children,c=>c.textContent)')
     ident=ident.removeprefix('Kimlik · ')
     prefix=' · '.join(lines[0]+[kind,name,ident])+' · '
     found=[s for s in text.splitlines() if s.startswith(prefix)]
     assert len(found)==1
     g,q,total=found[0][len(prefix):].split(' · ')
     assert values==f'G {g} · Q {q} · G+Q {total} kN'
     refs=cards.evaluate_all("els=>els.map(e=>[e.dataset.member164,e.lastElementChild.textContent])")
     card.tap()
     assert p.evaluate('id=>focusState125?.member165?.id===id && focusState125.visible165',ident),(kind,ident,p.evaluate('focusState125?.visible165'))
     if ident==refs[0][0]:
      prev=p.get_by_text('Önceki',exact=True).filter(visible=True)
      nxt=p.get_by_text('Sonraki',exact=True).filter(visible=True)
      assert prev.is_disabled()
      for j in range(1,count):
       nxt.tap()
       target=refs[j]
       assert p.evaluate('focusState125.member165.id')==target[0]
       assert p.evaluate('focusState125.visible165')
       assert p.evaluate('focusState125.box.querySelector("[aria-live]").textContent')==target[1]
      assert nxt.is_disabled()
      if count>1:prev.tap()
     p.get_by_text('Sonuca dön',exact=True).tap()
     expected=max(0,count-2) if ident==refs[0][0] else [r[0] for r in refs].index(ident)
     assert cards.nth(expected).evaluate("e=>e===document.activeElement")
    btn.tap()
    assert cards.count()==0
  texts.append(text)
 assert texts[0]==texts[1]
 b.close()
