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
 const t=[[0,0],[0,-3],[6,0]],parts=[[t]];
 const field=field67(parts,96,3,24),loads=loads67(t,parts,field);
 if(loads.some((n,i)=>Math.abs(n-[27,33,36][i])>1e-8))throw Error('nodal forces');
 if(t.some((p,i)=>Math.abs(field.q(...p)-[4,12,16][i])>1e-8))throw Error('pressure');
 return loads
 }"""))
 print(p.evaluate("""()=>{
 const coarse={xyz:[[0,0,0],[4,0,0],[4,4,0],[0,4,0]],tri:[[0,1,2],[0,2,3]]};
 const pieces=[[[[50,40],[350,170],[330,220],[30,90]]]];
 const {A,x,y}=section18(pieces);
 for(const mesh of [coarse,refine64(coarse)])for(const [P,Mx,My] of [[0,5,-8],[100,-2,4],[-15,1,1]]){
  const point={name:'P',pieces,A,x:x/100,y:y/100,P,Mx,My};
  const r=plate64(mesh,{E:30000,nu:.2,h:45,k:5000},0,[point]);
  check64(mesh,r,0,[point]);
  const f=Array(mesh.xyz.length*3).fill(0);spread66(mesh,f,point);
  const actual=mesh.xyz.reduce(([z,a,b],[u,v],i)=>[z+f[3*i],a+v*f[3*i],b-u*f[3*i]],[0,0,0]);
  if(actual.some((v,i)=>Math.abs(v-[-P,Mx-P*y/100,My+P*x/100][i])>1e-7))throw Error('sign');
 }
 return '6 signed load cases OK'
 }"""))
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
 $('dof58').click();return true
 }""")
 mgr=p.locator('#manager')
 mgr.get_by_text('Esnek radye · Ağ karşılaştırması').tap()
 mgr.get_by_label('Radye E (MPa)').fill('30000')
 mgr.get_by_label('Radye Poisson oranı').fill('0,2')
 sel=mgr.get_by_label('Esnek radye yükü')
 sel.select_option(label='G+Q')
 mgr.get_by_text('Ek uç momentleri',exact=False).first.tap()
 mx=mgr.get_by_label('S1 Mx').filter(visible=True)
 mx.fill('4,5')
 mgr.get_by_text('İki ağı çöz').tap()
 mgr.get_by_text('Kesit yükleri · 4 mesnet').tap(timeout=15000)
 assert 'Mx 4,5' in mgr.inner_text() and 'Çekme tepkisi' in mgr.inner_text()
 sel.select_option(label='Q')
 assert mx.input_value()=='' and 'Kesit yükleri' not in mgr.inner_text()
 sel.select_option(label='G+Q')
 assert mx.input_value()=='4,5'
 print('case separation and UI OK')
