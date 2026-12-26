from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 assert p.evaluate("""()=>{
 const m=examples19()[0].m,f=m.floors[0],beam={type:'Kiriş',name:'K1',a:[0,0],b:[1,0],w:30,h:60};
 f.e.push(beam);
 const [a,b]=inventory57(m);
 if(a.nodes.length!==4||a.issues.length||b.nodes.some(n=>n.links.length))return false;
 f.e.push({...beam,a:beam.b,b:beam.a});
 if(!inventory57(m)[0].issues.length)return false;
 f.e=[beam];return inventory57(m)[0].issues.length===2
 }"""
 )
 print('G01.1 graph OK')
 result=p.evaluate("""async()=>{
 const m=examples19()[0].m;
 for(const f of m.floors){
  f.vertical30={E:30000,points:[{kind:'Q',P:100,x:300,y:200}]};
  f.e.push({id:'d',name:'D1',type:'Döşeme',a:[0,0],b:[1,1],w:16,h:16,kot:0,gravity29:{g:2,q:3,include:false}});
 }
 const r=await trace57(m,inventory57(m));
 if(r.issues.length)throw Error(r.issues.join());
 const bad=clone(m);bad.floors[0].vertical30.points[0].x=900;
 if(!(await trace57(bad,inventory57(bad))).issues.length)throw Error('orphan');
 const broken=clone(r.levels);broken[0].rows[0].N+=2;broken[0].rows[1].N-=2;
 if(balance45(r.floors[0],broken,0,[1,1]).ok)throw Error('moment');
 M=m;fi=0;
 return [r.total,r.levels[0].rows.map(x=>x.N)]
 }""")
 print(result)
 assert abs(result[0]-440)<1e-7 and all(abs(n-110)<1e-7 for n in result[1])
 print('G01.2 balance OK')
 p.locator('#analysisMenu').tap()
 p.locator('#trace57').tap()
 p.get_by_text('Düşey denge sağlandı · 440 kN').wait_for()
 assert 'S1 · 110 kN' in p.locator('#manager').inner_text()
 p.evaluate("()=>{$('trace57').click();M.floors[0].vertical30.points[0].P++}")
 p.get_by_text('Proje değişti. Denetimi yeniden açın.').wait_for()
 print('G01.3 UI + stale result OK')
