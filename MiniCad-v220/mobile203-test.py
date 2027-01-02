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
 p.evaluate("""()=>{const solve=gravity118;window.runs183=0;gravity118=(...args)=>{runs183++;return solve(...args)}}""")
 p.get_by_text('Statik ön incelemeyi başlat',exact=False).tap()
 area=p.locator('[data-batch181]')
 area.wait_for(timeout=30000)
 assert '85 temel yayı' in area.inner_text()
 area.get_by_text('Temel teması · G ve G+Q',exact=True).tap()
 text=area.locator('[data-connection]').inner_text()
 assert text.count('Denge tolerans içinde')==2
 with p.expect_download() as dl:
  area.get_by_text('Raporu indir (.txt)').tap()
 assert dl.value.path().read_text()==text
 area.get_by_text('Kirişlerden kolon alt düğümüne katkılar',exact=True).tap()
 pick=area.get_by_label('Katkı alınan kolon')
 rows=area.locator('[data-source199]')
 assert rows.count()==16
 assert all("Dengede 8" in s for s in area.locator("[data-joint200]").all_inner_texts())
 assert all('Kot oranı uyumlu' in line and line in text for line in rows.all_inner_texts())
 assert all('Proje kotları uyumlu' in s for s in rows.all_inner_texts())
 p.evaluate("""()=>{
 const host=make('div',undefined,document.body);host.id='fixture203';
 const part={id:'0:1:B',name:'K1',node:'n',force:8,value:-2,factor:-.25,
 balance:{ok:true,factor:-.75,value:-6,tol:1e-8,residual:0,lower:'a',upper:'b'}};
 const parts=[0,.01].map(d=>({...part,geometry:geometry202({xyzM:[0,0,d]},{xyzM:[0,0,3+d]},{xyzM:[0,0,4+d]},-.25,-.75)}));
 const columns=[{id:'0:0:C',parts}];
 project203({floors:[{h:400,e:[{id:'C',type:'Kolon'},{id:'B',type:'Kiriş',h:200}]}]},columns);
 panel199(host,[{name:'G',sources199:columns}],{},()=>false);
 }""")
 fixture=p.locator('#fixture203')
 assert 'Dengede 1 · Hatalı 1 · Kontrol dışı 0' in fixture.text_content()
 fixture.get_by_label('Bağlantı durumu').evaluate('e=>{e.selectedIndex=1;e.onchange()}')
 assert fixture.locator('[data-source199]').count()==1
 assert 'Kot oranı uyumlu' in fixture.text_content() and 'proje kotu uyuşmuyor' in fixture.text_content()
 b.close()
