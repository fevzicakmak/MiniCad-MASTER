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
  for key,item in c['groups'].items():
   p.get_by_label('Temas grubu').select_option(key)
   summary=p.locator('[data-subtotal]').inner_text()
   assert str(item['count'])+' yay' in summary
   if item['count']:
    report=p.evaluate('([r,t])=>describe141(r,t)',[rows,results])
    values=report[2+list(c['groups']).index(key)].split(' | ')[2:]
    for label,value in zip(['ΔA','ΔR','ΔMx','ΔMy'],values):
     assert label+' '+value+' ' in summary
   else:assert 'veri yok' in summary
   dots=p.locator('[data-dof]:visible')
   assert dots.count()==item['count']==p.get_by_label('Temas düğümü').locator('option').count()
   assert dots.evaluate_all('(ds,k)=>ds.every(d=>d.dataset.kind===k)',key)
  p.get_by_label('Temas grubu').select_option('all')
  assert p.locator('[data-dof]:visible').count()==len(rows)
 b.close()
