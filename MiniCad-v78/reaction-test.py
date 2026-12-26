from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 print(p.evaluate("""async()=>{
 const m=examples19()[0].m;
 for(const f of m.floors){
  f.vertical30={E:30000,points:[{kind:'Q',P:80,x:450,y:200}]};
  f.e.push({id:'d',name:'D1',type:'Döşeme',a:[0,0],b:[1,1],w:16,h:16,kot:0,gravity29:{g:5,q:0,include:false}});
 }
 const r=await trace57(m,inventory57(m));
 if(r.issues.length)throw Error(r.issues.join());
 const {G,Q}=r.split;
 for(const [i,row] of G.levels[0].rows.entries()){
  if(Math.abs(row.N-60)>1e-7||Math.abs(Q.levels[0].rows[i].N-[20,60,20,60][i])>1e-7)throw Error('asymmetric');
 }
 M=m;fi=0;return [G.total,Q.total,r.split.max]
 }"""))
 print(p.evaluate("""async()=>{
 const m=clone(M);
 const r=await trace57(m,inventory57(m));
 const v=r.base['G+Q'].map(c=>c.applied);
 if(v.some((x,i)=>Math.abs(x-[-400,-800,1440][i])>1e-7))throw Error(v.join());
 const bad=clone(r.levels);bad[0].rows[0].N++;bad[0].rows[1].N--;
 try{base60(r.floors,bad,1,1);throw Error('missed')}catch(e){if(!e.message.includes('My'))throw e}
 for(const f of m.floors)f.vertical30.points=[];
 const pure=await trace57(m,inventory57(m));
 if(pure.split.Q.levels.some(l=>l.rows.some(row=>row.N!==0)))throw Error('zero');
 m.floors[1].vertical30.points=[{kind:'Q',P:80,x:525,y:350}];
 const pull=await trace57(m,inventory57(m));
 if(Math.abs(pull.split.Q.levels[0].rows[0].N+10)>1e-7)throw Error('tension');
 return v
 }"""))
 p.locator('#analysisMenu').tap()
 p.locator('#trace57').tap()
 pick=p.get_by_label('Taban yük durumu')
 pick.select_option(label='Q')
 assert 'My (kN·m) · 720 / -720' in p.locator('#manager').inner_text()
 pick.select_option(label='G')
 assert 'Fz (kN) · -240 / 240' in p.locator('#manager').inner_text()
 assert 'S1 · 80 kN · G 60 · Q 20' in p.locator('#manager').inner_text()
 print('G/Q panel OK')
