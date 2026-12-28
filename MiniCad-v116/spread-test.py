from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 print(p.evaluate("""()=>{
 const mesh={xyz:[[0,0,0],[6,0,0],[0,3,0]],tri:[[0,1,2]]};
 const ring=[[100,50],[300,50],[100,150]];
 for(const reverse of [false,true]){
  if(reverse){ring.reverse();mesh.tri[0].reverse()}
  const F=Array(9).fill(0);
  spread66(mesh,F,{name:'S',pieces:[[ring]],x:5/3,y:5/6,P:18,A:10000});
  if([8,5,5].some((n,i)=>Math.abs(F[3*i]+n)>1e-9))throw Error('shape integral');
 }
 return '8/5/5 and reversed winding OK'
 }"""))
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
 const points=await transfer62(foundation,'G+Q','area');
 const mesh=mesh64(foundation);
 const tests=[];
 for(const grid of [mesh,refine64(mesh)]){
  const r=plate64(grid,{E:30000,nu:.2,h:50,k:2000},0,points,true);
  check64(grid,r,0,points);
  if(r.transfers.length!==4||Math.abs(r.reaction-200)>1e-6)throw Error('base');
  tests.push(r.transfers.map(q=>q.count));
  for(const ring of [
   [[0,0],[400,200],[390,220],[-10,20]],
   [[0,0],[60,0],[60,30],[30,30],[30,60],[0,60]]
  ]){
   const pieces=[[ring]],{A,x,y}=section18(pieces);
   const F=Array(grid.xyz.length*3).fill(0);
   spread66(grid,F,{name:'P',pieces,A,x:x/100,y:y/100,P:100});
   if(Math.abs(F.reduce((a,b)=>a+b,0)+100)>1e-7)throw Error('sum');
  }
 }
 const hole=[[[[0,0],[200,0],[200,200],[0,200]],[[50,50],[150,50],[150,150],[50,150]]]];
 const vector=Array(mesh.xyz.length*3).fill(0);
 spread66(mesh,vector,{name:'hole',pieces:hole,A:30000,x:1,y:1,P:30});
 let blocked=false;
 try{spread66(mesh,vector,{...points[0],x:9})}catch{blocked=true}
 if(!blocked)throw Error('centroid');
 return tests
 }""")
 print(results)
 p.evaluate("$('dof58').click()")
 mgr=p.locator('#manager')
 mgr.get_by_text('Esnek radye · Ağ karşılaştırması').tap()
 mgr.get_by_label('Radye E (MPa)').fill('30000')
 mgr.get_by_label('Radye Poisson oranı').fill('0,2')
 mgr.get_by_label('Esnek radye yükü').select_option(label='G+Q')
 mgr.get_by_text('İki ağı çöz').tap()
 mgr.get_by_text('Kesit yükleri · 4 mesnet').tap(timeout=15000)
 assert '0,16 m²' in mgr.inner_text() and '200 kN' in mgr.inner_text()
 mgr.get_by_label('Kesit yük aktarımı').select_option(index=1)
 assert '200 kN' not in mgr.inner_text()
 mgr.get_by_text('İki ağı çöz').tap()
 mgr.get_by_text('Oturma farkı',exact=False).wait_for(timeout=15000)
 assert 'Kesit yükleri' not in mgr.inner_text()
 print('UI selection and invalidation OK')
