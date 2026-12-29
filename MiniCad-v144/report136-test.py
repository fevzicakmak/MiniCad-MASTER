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
  group.get_by_text('Temel teması · G ve G+Q',exact=True).tap()
  dots=group.locator("circle[data-dof]")
  assert dots.count()==85
  mode=group.get_by_label("Temel görünümü")
  values=[]
  for name in ["G basıncı","G+Q basıncı"]:
   mode.select_option(name)
   values.append(dots.evaluate_all("nodes=>Object.fromEntries(nodes.map(n=>[n.dataset.dof,+n.dataset.kpa]))"))
  assert all(len(v)==85 for v in values)
  last=dots.last
  last.tap()
  assert group.get_by_label("Temas düğümü").input_value()==last.get_attribute("data-dof")
  group.get_by_text("Yalnız değişenler",exact=False).tap()
  assert group.get_by_label("Temas düğümü").is_disabled()
  group.get_by_text("Tümünü göster",exact=True).tap()
  text=group.locator('[data-connection]').inner_text()
  for name,loadValues in zip(["G","G+Q"],values):
   top=max(loadValues.values())
   ids={d for d,v in loadValues.items() if top-v<=top*1e-9}
   section=text.split(name+" maksimumu · ")[1].split("\n\n")[0]
   assert {line.split(" · ")[2] for line in section.splitlines() if line.startswith("Tepe · ")}==ids
  assert '85 yay' in text
  lines=[l.split(" · ") for l in text.splitlines() if len(l.split(" · "))==8 and l.split(" · ")[1].isdigit()]
  assert len(lines)==85
  for line in lines:
   numbers=list(map(float,line[-1].split(" → ")))
   np.testing.assert_allclose(numbers,[v[line[1]] for v in values],rtol=1e-6,atol=1e-9)
   np.testing.assert_allclose(numbers,np.array(list(map(float,line[4].split(" → "))))/float(line[-2]),rtol=3e-6,atol=1e-9)
  with p.expect_download() as download:
   group.get_by_text('Raporu indir (.txt)').tap()
  assert download.value.path().read_text()==text
  texts.append(text)
 assert texts[0]==texts[1]
 b.close()
