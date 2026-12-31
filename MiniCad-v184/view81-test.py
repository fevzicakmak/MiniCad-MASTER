from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 print(p.evaluate("""()=>{
 const f={method:'timoshenko',lengthM:4,axes:[[1,0,0],[0,1,0],[0,0,1]],phiY:.1,phiZ:.2,start80:[0,0,0],end80:[4,0,0],u81:[0,0,0,0,.002,0,0,0,0,0,-.002,0]};
 for(const t of [0,.25,.5,.75,1])if(Math.abs(shape81(f,t).u[2]+.008*t*(1-t))>1e-10)throw Error('curvature');
 M=validateProject(reference68a.project('R2'));fi=0;
 const raw=reference68a.inputs(),a=live65d.run(raw,()=>{},true),cases=frames80(a,raw);
 window.test68={raw,cases};
 for(const [i,c] of cases.entries())for(const {f} of c.parts)for(const t of [0,1]){
 const {p,u}=shape81(f,t),n=a.audit.nodes.find(n=>n.element===f.element&&miDist(p,n.xyzM)<1e-7);
 if(!n||u.some((v,j)=>Math.abs(v-a.solutions[i].result.displacements[n.dofs[j]-1])>1e-10))throw Error('endpoint');
 }
 return 'R2 endpoints + curvature OK'
 }"""))
 print(p.evaluate("""()=>{
 for(const {parts} of test68.cases){
 const scene=scene81(parts,-1,true);
 if(scene.factor!==1||!scene.peak)throw Error('scale');
 for(let k=0;k<6;k++){
 const r=scene81(parts,k,false);
 const ref=Math.max(...parts.flatMap(({f})=>Object.values(f.extrema[metrics80[k]]).map(p=>Math.abs(p.value))));
 if(Math.abs(ref-r.peak)>1e-7)throw Error('peak');
 }
 }
 return 'all scales OK'
 }"""))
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
 p.get_by_text('3B çöz ve çubuk kuvvetlerini incele').tap()
 p.get_by_text('Kiriş ve kolon kesit kuvvetleri').wait_for(timeout=15000)
 mode=p.get_by_label('3B çerçeve',exact=False)
 mode.select_option(index=1)
 assert 'Görsel büyütme ×1 ·' in p.locator('#manager').inner_text()
 mode.select_option(index=2)
 svg=p.get_by_label('3B çubuk modeli',exact=True)
 svg.scroll_into_view_if_needed()
 x,y,target=svg.evaluate('''s=>{
 const paths=[...s.querySelectorAll('[data-member]')];
 for(const p of paths.slice(0,-1)){
 const pt=p.getPointAtLength(p.getTotalLength()*.23).matrixTransform(p.getScreenCTM());
 if(document.elementFromPoint(pt.x,pt.y)===p)return [pt.x,pt.y,p.dataset.member]
 }
 }''')
 p.touchscreen.tap(x,y)
 assert target in p.get_by_label('Analiz parçası',exact=True).evaluate('(el)=>el.selectedOptions[0].text')
 before=svg.locator('path').first.get_attribute('d')
 p.mouse.move(x,y)
 p.mouse.down()
 p.mouse.move(x+60,y,steps=6)
 p.mouse.up()
 assert before!=svg.locator('path').first.get_attribute('d')
 assert 'Diyagram ölçeği' in p.locator('#manager').inner_text()
 p.get_by_label('Ortak E (MPa)').fill('29000')
 assert svg.count()==0
 print('UI OK')
