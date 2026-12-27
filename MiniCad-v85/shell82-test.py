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
 M=validateProject(reference68a.project('W2'));fi=0;
 const raw=reference68a.inputs(),{a}=wallTrial69(raw);
 window.test68={raw,a};
 for(const c of a.solutions){
 const ss=shells82(a,c);
 if(ss.length!==8||ss.filter(s=>s.type==='Perde').length!==4)throw Error('count '+ss.length);
 for(const s of ss)for(const n of s.points){
 const nd=a.audit.nodes.find(v=>v.meshNode===n.id);
 const ref=Math.sqrt(nd.dofs.slice(0,3).reduce((sum,id)=>sum+c.result.displacements[id-1]**2,0))*1000;
 if(Math.abs(n.mm-ref)>1e-9||n.mm>s.peak.mm)throw Error('mm');
 }
 }
 return 'W2 OK'
 }"""))
 print(p.evaluate("""()=>{
 const {a,raw}=test68;
 const parts=frames80(a,raw)[0].parts;
 for(const real of [false,true]){
 const scene=scene81(parts,-1,real,shells82(a,a.solutions[0]));
 for(const s of scene.shells)for(const n of s.points)
 if(Math.abs(miDist(n.p,n.draw)*1000-n.mm*scene.factor)>1e-8)throw Error('scale');
 }
 const ids=a.audit.shell82.find(s=>a.rows.find(r=>r.key===s.element).type==='Perde').triangles[0];
 const prev=ids[0];ids[0]=-1;
 try{shells82(a,a.solutions[0])}catch{return 'scales + invalid node OK'}finally{ids[0]=prev}
 throw Error('invalid mesh')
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
 p.get_by_text('Perdeli modeli radyeye aktar · deney').tap()
 p.get_by_text('Kiriş ve kolon kesit kuvvetleri').wait_for(timeout=15000)
 mesh=p.locator('[data-shell]')
 assert mesh.count()==8
 sel=p.get_by_label('Kabuk görünümü',exact=True)
 idx=sel.evaluate('(s)=>[...s.options].findIndex(o=>o.text.includes("Perde ·"))')
 sel.select_option(index=idx)
 assert mesh.count()==1
 key=sel.input_value()
 p.get_by_label('Yük birleşimi',exact=True).select_option(index=1)
 assert sel.input_value()==key and 'Global Ux' in p.locator('#manager').inner_text()
 sel.select_option(index=1)
 assert mesh.count()==0
 print('W2 UI OK')
