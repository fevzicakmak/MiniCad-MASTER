from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for name,depth in [('R1',50),('R2',65),('R1',70)]:
  data=p.evaluate("""([name,h])=>{
   const m=reference68a.project(name);
   m.floors[0].e.find(e=>e.type==='Kiriş').h=h;
   M=validateProject(m);fi=0;
   const raw=reference68a.inputs();window.test68={raw};
   const model=modal84(raw,true);
   return [0,1].map(q=>{
    const g=gravity118(model,{name:q?'G+Q':'G',g:1,q}),r=g.supports121();
    const result=levels123(g.frames,r);
    if(result.length){
     const node=result[0].links[0].node;
     const failed=levels123(g.frames,r.map(x=>x.id===node?{...x,ok:false}:x));
     if(failed[0].ok||failed[0].column)throw Error('invalid total');
    }
    return result;
   });
  }""",[name,depth])
  for rows in data:
   assert len(rows)==(0 if depth==50 else 2)
   for row in rows:
    assert row['ok'] and not row['realDesignAllowed']
    assert len(row['links'])==2
    np.testing.assert_allclose(row['links'][1]['xyz'][2]-row['links'][0]['xyz'][2],(depth-50)/200,atol=1e-9)
    np.testing.assert_allclose(row['balance'],0,atol=1e-7)
    np.testing.assert_allclose(row['via'],row['column'],atol=1e-8,rtol=1e-10)
    print(name,depth,row['id'],max(abs(t) for t in row['balance']))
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
  title=group.get_by_text('Farklı kotlardan kolon aktarımı · '+load+' · 2 kolon',exact=True)
  title.tap(timeout=5000)
  item=title.locator('..').locator('summary').filter(has_text='2 düğüm · Dengede').first
  item.tap()
  row=item.locator('..')
  row.get_by_text('Kolona aktarılan toplam',exact=True).wait_for(timeout=4000)
  assert '2.6500 m' in row.inner_text() and '2.7500 m' in row.inner_text()
  expected=data[int(load=='G+Q')][0]['column']
  assert ' / '.join('%.4f'%x for x in expected[:3]) in row.inner_text()
  row.locator('summary').filter(has_text='2.6500 m').tap()
  assert 'Ortak noktadaki kolon katkısı' in row.inner_text()
 b.close()
