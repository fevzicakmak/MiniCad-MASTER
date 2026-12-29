from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.evaluate("""m=>{
 M=validateProject(m||reference68a.project('R1'));fi=0;
 if(!m){
 const f=M.floors[0];ensureFloorAxes(M);
 M.floors.push({...clone(f),name:'Hedef',ground:false,e:[],axisKeys:[]});
 }
 view='3d';fi=1;setup();manager('copy')
 }""",json.load(open(sys.argv[1])) if len(sys.argv)>1 else None)
 p.locator('.copyFlow select').select_option('0')
 source=p.evaluate('M.floors[0].e')
 n=p.evaluate('M.floors[1].axisKeys.length')
 p.locator('.copyBox').nth(1).locator('input').first.check()
 if len(sys.argv)>1:
  excluded='Perde'
  p.locator('.copyTypes strong',has_text=excluded).click()
  p.locator('.copyFlow input').last.check()
 else:
  p.locator('.copyTypes strong',has_text='Akslar').click()
  p.locator('.copyGo').click()
  assert p.evaluate('!M.floors[1].e.length')
  p.locator('.copyTypes strong',has_text='Akslar').click()
 p.locator('.copyGo').click()
 print(p.locator('.copySummary').inner_text()[-170:],errors)
 target=p.evaluate('M.floors[1]')
 assert not errors and len(target['axisKeys'])>n
 types={'Kolon','Kiriş','Döşeme'}
 if len(sys.argv)==1:types.add('Perde')
 assert sorted(e['type'] for e in target['e'])==sorted(e['type'] for e in source if e['type'] in types)
 assert p.evaluate('M.floors[1].e.every(q=>!M.floors[0].e.some(e=>e.id===q.id))')
 p.evaluate('M.floors[1].e[0].a[0]=99')
 assert source==p.evaluate('M.floors[0].e')
 p.evaluate('mgr.hidden=true;document.getElementById("undo").click()')
 assert p.evaluate('M.floors[1].e.length===0 && M.floors[1].axisKeys.length')==n
 b.close()
