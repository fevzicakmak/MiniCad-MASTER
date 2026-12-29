from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for name,heavy in [('R1',False),('R2',False),('R1',True)]:
  rows,results,c=p.evaluate("""([name,heavy])=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs();
   if(heavy)raw.elements.find(t=>t.label.includes(' / K')).q=500;
   const m=modal84(raw,true),r=gravity118(m),s=foundation133(m,'G+Q',r,()=>true);
   const rows=s.contacts(),t=s.totals();
   document.body.replaceChildren();
   soilMap134(document.body,rows,m.mesh89.d61.foundations,()=>true,t);
   return [rows,t,compare141(rows,t)]
  }""",[name,heavy])
  save=p.get_by_text('Seçili grubu indir (.txt)',exact=True)
  for key in ['all','opened','changed','closed','open','compressed']:
   p.get_by_label('Temas grubu').select_option(key)
   ids=p.locator('[data-dof]:visible').evaluate_all('ds=>ds.map(d=>+d.dataset.dof)')
   if not ids:
    assert save.is_disabled()
    continue
   with p.expect_download() as dl:save.tap()
   text=dl.value.path().read_text()
   assert p.locator('[data-subtotal]').inner_text() in text
   lines=[l.split('\t') for l in text.splitlines() if l.split('\t')[0].isdigit()]
   assert [int(l[0]) for l in lines]==ids
   for l in lines:
    r=next(r for r in rows if r['dof']==int(l[0]))
    g,q=r['g'],r['q']
    f=g['area']*(q['pressureKPa']-g['pressureKPa'])
    center=results[0]['center']
    np.testing.assert_allclose(list(map(float,l[-4:])),[g['area']*((q['pressureKPa']>0)-(g['pressureKPa']>0)),f,(g['y']-center['y'])*f,(center['x']-g['x'])*f],atol=1e-8,rtol=1e-10)
  p.evaluate('''()=>{window.oldClick143=HTMLAnchorElement.prototype.click;window.downloads143=0;HTMLAnchorElement.prototype.click=()=>window.downloads143++;M.title+="!"}''')
  save.tap()
  assert p.evaluate('downloads143')==0 and 'Model değişti' in p.locator('body').inner_text()
  p.evaluate("()=>{HTMLAnchorElement.prototype.click=window.oldClick143}")
 b.close()
