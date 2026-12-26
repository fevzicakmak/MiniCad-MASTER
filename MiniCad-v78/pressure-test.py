from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 results=p.evaluate("""async()=>{
 M.x=[-100,0,600,700];M.y=[-100,0,400,500];
 const f=F();
 f.e=examples19()[0].m.floors[0].e;
 for(const s of f.e)s.a=s.a.map(i=>i+1);
 f.vertical30={E:30000,points:[{kind:'Q',P:80,x:450,y:200}]};
 f.e.push({id:'d',name:'D1',type:'Döşeme',a:[1,1],b:[2,2],w:16,h:16,kot:0,gravity29:{g:5,q:0,include:false}});
 f.e.push({id:'r',type:'Temel',kind:'radye',name:'RT1',a:[0,0],nodes:[[0,0],[3,0],[3,3],[0,3]],w:1,h:1,thickness:50});
 const data=amBuild(),e=data.elements.find(x=>x.type==='Temel');
 const record={key:e.key,signature:acContext(data,e).signature,kind:'support',source:'test',distribution:{mode:'area-nodal-v1',beddingK:2000},dofs:['fixed','spring','unassigned','free','free','free'].map(type=>({type,k:type==='spring'?900:null}))};
 M.engineering??={}; M.engineering.connectionIntent={schema:1,records:[record]};
 const r=audit58();
 const foundation=r.foundations[0];
 if(!foundation)throw Error(JSON.stringify(r.issues).slice(-220));
 window.f63=foundation;
 const r1=solveRaft61(foundation,[0,0,-480,0,0,0]),p1=pressure63(foundation,r1);
 if(!foundation.faces63.length||p1.points.some(n=>Math.abs(n.q-10)>1e-8))throw Error('uniform');
 r1.rows=r1.rows.filter(t=>t.axis!==2);
 let blocked=false;try{pressure63(foundation,r1)}catch{blocked=true}
 if(!blocked)throw Error('missing reaction');
 const p2=pressure63(foundation,unilateral62(foundation,[0,0,-80,0,120,0]));
 if(!p2.points.some(n=>n.gap&&n.q===0)||Math.abs(p2.mean-80/48)>1e-8)throw Error('partial');
 return [p1.mean,p2.mean]
 }""")
 print(results)
 p.evaluate("$('dof58').click()")
 mgr=p.locator('#manager')
 mgr.get_by_text('Rijit temel · Yatay ve düşey yük deneyi').tap()
 mgr.get_by_label('Fz kN',exact=True).fill('-480')
 mgr.get_by_text('Temel tepkilerini hesapla').tap()
 chart=mgr.get_by_label('Temel basınç haritası')
 assert chart.locator('path').count()==1
 marker=chart.locator('circle')
 before=marker.get_attribute('cx')
 chart.tap(position={'x':48,'y':50})
 assert before!=marker.get_attribute('cx') or float(marker.get_attribute('cx'))<90
 print('mobile map OK')
 limit=mgr.get_by_label('Karşılaştırma sınırı (kPa)')
 for v,msg in [('0','Pozitif'),('10','Sınırda'),('9,5','Sınırı aşan'),('11','Sınırın altında')]:
  limit.fill(v)
  assert msg in mgr.inner_text()
 mgr.get_by_label('Fz kN',exact=True).fill('-80')
 assert chart.count()==0
 mgr.get_by_label('My kN·m',exact=True).fill('120')
 mgr.get_by_text('Temel tepkilerini hesapla').tap()
 limit.fill('10')
 assert 'Çekme var' in mgr.inner_text()
 mgr.get_by_label('Zemin teması').select_option(index=1)
 mgr.get_by_text('Temel tepkilerini hesapla').tap()
 assert chart.locator('path[fill="#526171"]').count()==1
 assert limit.input_value()==''
 print('comparison thresholds, tension block and separation OK')
 zones=mgr.get_by_label('Ayrılma bölgesi',exact=True)
 zones.select_option(index=1)
 assert chart.locator('g circle').count()>0 and 'Ayrıldı' in mgr.inner_text()
 zones.select_option(index=0)
 assert chart.locator('g circle').count()==0
 print('zone selection OK')
