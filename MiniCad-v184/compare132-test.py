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
 for load in ['G','G+Q']:
  choice.select_option(load)
  assert group.locator('details').count()==0
  group.get_by_text('Düşey kuvvetleri hesapla').tap()
  group.get_by_text('Kiriş mesnetleri ve düğüm dengesi · '+load,exact=True).tap()
  title=group.get_by_text('Kirişlerin moment katkıları · '+load,exact=True)
  title.tap(timeout=4000)
  for index in [0,7]:
   item=title.locator('..').locator('details').nth(index)
   item.locator('summary').tap()
   g=data[int(load=='G+Q')][index]
   for a in g['axes']:
    item.get_by_label('Moment ekseni').select_option(a['axis'])
    p.evaluate("()=>{window.labels127=[];if(!window.old127){window.old127=ctx.fillText;ctx.fillText=function(t,...args){labels127.push(t);return old127.call(this,t,...args)}}}")
    table=item.inner_text()
    item.get_by_text('Kalıp planında göster').tap()
    assert p.evaluate("""([g,a,load])=>{
     const s=focusState125,refs=amBuild().elements;
     const src=k=>refs.find(e=>e.key===k);
     return mgr.hidden&&fi===src(g.id).floor&&s.plan.column.id===src(g.id).id&&
       s.box.innerText.includes(load+' · '+a.axis)&&
       JSON.stringify(s.plan.beams.map(e=>e.id).sort())===JSON.stringify(a.leaders.map(k=>src(k).id).sort())
    }""",[g,a,load]),(index,load,a['axis'])
    for row in a["rows"]:
     if row["element"] in a["leaders"]:
      v=row["value"]
      num="0" if abs(v)<1e-9 else ("%.2e"%v).replace("e-0","e-") if abs(v)<1e-4 else "%.4f"%v
      assert row["name"]+" · "+num+" kN·m" in table
      label=row["name"]+" "+("+" if v>=1e-9 else "")+num+" kN·m"
      assert label in p.locator("#panel").inner_text()
      assert label in p.evaluate("labels127"),label
    nxt=g['axes'][(g['axes'].index(a)+1)%3]
    p.get_by_label('Planda moment ekseni',exact=True).select_option(nxt['axis'])
    assert p.evaluate('a=>focusState125.plan.beams.map(e=>e.id).sort().join()===a.leaders.map(k=>amBuild().elements.find(r=>r.key===k).id).sort().join()',nxt)
    p.get_by_label("Kiriş katkısı",exact=True).select_option(index=2)
    assert p.evaluate("""k=>{const s=focusState125,t=s.labels[0];return s.labels.length===1&&t.beam.id===amBuild().elements.find(e=>e.key===k).id&&t.rect.l>=6&&t.rect.r<=W-6&&t.rect.t>=6&&t.rect.b<=H-6}""",nxt["rows"][1]["element"])
    row=nxt["rows"][1]
    def fmt(v):return "0" if abs(v)<1e-9 else ("%+.2e"%v).replace("e-0","e-") if abs(v)<1e-4 else "%+.4f"%v
    direct,added,total=[fmt(row[k]) for k in ("direct","added","value")]
    assert p.locator("#panel [data-parts]").inner_text()==f"Uç momenti {direct} · Kuvvet kolundan {added} · Toplam {total} kN·m"
    box=p.locator("#panel [data-cross]")
    box.locator("summary").tap()
    assert box.get_attribute("data-cross")==nxt["axis"]
    assert box.locator("[data-term]").count()==len(row["parts"])
    assert "Kuvvet kolu toplamı "+added.lstrip("+")+" kN·m" in box.inner_text()
    box.locator("summary").tap()
    for i,part in [(1," Uç "+direct),(2," Kol "+added),(0," "+total)]:
     p.evaluate("window.labels127=[]")
     p.get_by_label("Plan etiketi",exact=True).select_option(index=i)
     assert row["name"]+part+" kN·m" in p.evaluate("labels127")
    p.get_by_text('Sonuca dön',exact=True).tap()
    assert "Uç momenti "+direct.lstrip("+")+" · Kuvvet kolundan "+added.lstrip("+") in item.inner_text()
    item.get_by_text("G ve G+Q karşılaştır",exact=True).tap()
    report=item.locator("[data-connection]")
    text=report.inner_text()
    assert row["element"] in text and g["id"] in text and nxt["axis"] in text
    def beam(case):
     axis=next(t for t in case[index]['axes'] if t['axis']==nxt['axis'])
     return next(t for t in axis['rows'] if t['element']==row['element'])
    left,right=map(beam,data)
    for k,title132 in [('value','Toplam'),('direct','Uç momenti'),('added','Kuvvet kolu')]:
     assert ' | '.join([title132]+[fmt(v).lstrip('+') for v in [left[k],right[k],right[k]-left[k]]]) in text
    save=item.get_by_text("Raporu indir (.txt)",exact=True).element_handle()
    if index==0 and a==g["axes"][0]:
     with p.expect_download() as event:save.click()
     assert event.value.path().read_text()==text
    assert item.get_by_label("Planda vurgula").evaluate("e=>e.selectedIndex")==2
    item.get_by_label("Planda vurgula").select_option(index=0)
    assert report.count()==0 and not save.evaluate("e=>e.isConnected")
    save.evaluate("e=>e.click()")
    assert item.get_by_label('Moment ekseni').input_value()==nxt['axis']
   item.locator('summary').tap()
 item.locator("summary").tap()
 item.get_by_label("Planda vurgula").select_option(index=2)
 p.evaluate("window.labels127=[]")
 old=item.get_by_text("Kalıp planında göster").element_handle()
 old.evaluate("el=>el.click()")
 assert p.evaluate("!!focusState125")
 assert p.evaluate("focusState125.tags.length===1 && labels127.includes(focusState125.tags[0].text)")
 choice.evaluate("s=>{s.value='G';s.dispatchEvent(new Event('change'))}")
 p.get_by_text("Sonuca dön",exact=True).tap()
 assert p.evaluate("mgr.hidden && !focusState125")
 assert p.evaluate("""()=>{mgr.hidden=false;const area=make("div",undefined,mgr);review131(area,()=>"test");area.querySelector("button").click();F().h++;return !!area.querySelector("pre")}""")
 p.wait_for_selector("[data-connection]",state="detached")
 b.close()
