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
  group.locator('summary').filter(has_text=' · Kiriş · ').first.tap(timeout=5000)
  group.get_by_text('Kritik kesitler ve diyagram · '+load,exact=True).wait_for(timeout=5000)
  assert 'My · ' in group.inner_text()
  if load=='G+Q':
   f=next(f for f in static['R2'] if f['type']=='Kiriş')
   v=f['localEndForces']
   assert 'My · %.4f → %.4f'%(-v[4],v[10]) in group.inner_text()
  group.get_by_text('Kritik kesitler ve diyagram · '+load,exact=True).tap()
  group.get_by_text('Kiriş kritik değerleri',exact=True).tap()
  grid=group.get_by_role('table',name='Kiriş kritik değerleri')
  for i in range(16):
   tr=grid.locator('tbody tr').nth(i)
   cells=tr.evaluate('t=>Array.from(t.cells,c=>c.textContent)')
   left=grid.evaluate('t=>{const w=t.parentElement;w.scrollLeft=40;window.pos153=null;t.addEventListener("click",()=>window.pos153=w.scrollLeft,{once:true,capture:true});return w.scrollLeft}')
   if i==0:tr.locator('button').press('Enter')
   else:tr.locator('td').nth(3).tap(timeout=4000)
   if i==0:p.wait_for_timeout(650)
   info=p.evaluate('''()=>{
    const s=focusState125,v=s.peak147,labels=[],old=ctx.fillText;
    ctx.fillText=t=>labels.push(t);
    try{drawFocus125([])}finally{ctx.fillText=old}
    return [v.cells,v.name,v.label,labels,s.box.innerText]
   }''')
   assert info[0]==cells and info[1]==cells[2]
   assert info[2]+' · '+cells[5]+' m' in info[3],info
   assert cells[6] in info[4]
   p.get_by_text('Altı kesit bileşeni · G ve G+Q',exact=True).tap()
   expected=p.evaluate('''()=>{
    const v=focusState125.peak147;
    return report149(v,v.name,v.pair).split('Yerel | G | G+Q | Δ | Birim')[1].trim().split('\\n').filter(t=>!t.startsWith('Global')).map(t=>t.split(' | '))
   }''')
   for j in [0,1]:
    p.get_by_label('Kesit eksenleri').select_option(index=j)
    actual=p.get_by_role('table',name='Seçili kesit kuvvetleri').evaluate('t=>Array.from(t.tBodies[0].rows,r=>Array.from(r.cells,c=>c.textContent))')
    assert actual==expected[j*6:j*6+6]
   if i%2==0:p.get_by_label('Kesit eksenleri').select_option(index=0)
   save=p.get_by_text('Kesit raporunu indir (.txt)',exact=True)
   expected_text=p.evaluate('()=>{const v=focusState125.peak147;return report149(v,v.name,v.pair)}')
   old=save.element_handle()
   with p.expect_download() as event:save.tap()
   assert event.value.path().read_text()==expected_text
   assert cells[0] in event.value.suggested_filename and cells[2] in event.value.suggested_filename
   p.get_by_text('Sonuca dön',exact=True).tap()
   assert tr.evaluate('r=>r.matches("[aria-current]") && r.contains(document.activeElement)')
   assert grid.evaluate('t=>t.parentElement.scrollLeft')==p.evaluate('pos153'),(i,left,p.evaluate('pos153'),grid.evaluate('t=>t.parentElement.scrollLeft'))
   assert tr.is_visible() and p.evaluate('!focusState125&&!mgr.hidden')
 p.evaluate('''()=>{window.downloads155=0;HTMLAnchorElement.prototype.click=()=>window.downloads155++}''')
 old.evaluate('e=>e.click()')
 for failure in ['model','analysis']:
  tr.locator('button').press('Enter')
  p.get_by_text('Altı kesit bileşeni · G ve G+Q',exact=True).tap()
  p.get_by_role('table',name='Seçili kesit kuvvetleri').locator('tbody tr').first.wait_for()
  if failure=='model':
   save.evaluate('e=>{const title=M.title;M.title+="!";e.click();M.title=title;mgr.hidden=false}')
  else:
   save.evaluate('''e=>{Array.from(document.querySelectorAll('select')).find(s=>s.ariaLabel==='Etkin düşey yük durumu').dispatchEvent(new Event("change"));e.click()}''')
  assert p.evaluate('!focusState125&&downloads155===0')
 b.close()
