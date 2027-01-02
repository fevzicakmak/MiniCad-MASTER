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
  for typ in ['Kiriş','Kolon']:
   row=group.locator('details').filter(has=p.locator('summary',has_text=' · '+typ+' · ')).last
   row.locator('summary').first.tap()
   row.get_by_text('Uç kuvvetlerini karşılaştır').tap()
   report=row.locator('[data-connection]').inner_text()
   rows=[l.split(' | ') for l in report.splitlines() if '(kN' in l and ' | ' in l]
   assert len(rows)==12
   row.get_by_text('Uçları kalıp planında göster').tap()
   p.wait_for_function('!!focusState125?.ends')
   ends=p.evaluate('focusState125.ends')
   assert (ends[0]==ends[1])==(typ=='Kolon')
   for k in range(6):
    p.get_by_label('Yerel uç bileşeni').select_option(index=k+1)
    for col in range(3):
     p.get_by_label('Plandaki yük').select_option(index=col)
     assert p.get_by_label('Plandaki yük').evaluate('s=>s.closest("div").querySelector("strong").textContent.endsWith(" · "+s.value)')
     expected=[]
     for idx in range(2):
      line=rows[6*idx+k]
      key,unit=line[0].split(' ')
      expected.append('AB'[idx]+' · '+key+' '+line[col+1]+' '+unit[1:-1])
     labels=p.evaluate('''()=>{
      const labels=[],old=ctx.fillText;
      ctx.fillText=function(t,...args){labels.push(t);old.call(this,t,...args)};
      try{drawFocus125([])}finally{ctx.fillText=old}
      return labels
     }''')
     assert labels==expected,(typ,load,labels,expected)
   p.get_by_text('Sonuca dön',exact=True).tap()
   assert p.evaluate('!mgr.hidden&&!focusState125')
 row.get_by_text('Uçları kalıp planında göster').tap()
 choice.evaluate("s=>s.dispatchEvent(new Event('change'))")
 p.evaluate('render()')
 assert p.evaluate('!focusState125')
 b.close()
