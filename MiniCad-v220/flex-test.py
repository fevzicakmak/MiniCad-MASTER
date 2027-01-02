from playwright.sync_api import sync_playwright
import numpy as np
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
 window.mat64={E:30000,nu:.2,h:50,k:2000};
 const a=plate64(mesh64(foundation),mat64,10);
 if(a.w.some(x=>Math.abs(x-.005)>1e-8)||Math.abs(a.reaction-480)>1e-5)throw Error('uniform');
 return [a.peak,a.reaction]
 }""")
 print(results)
 print(p.evaluate("""async()=>{
 const points=await transfer62(f63,'G+Q',true);
 const a=mesh64(f63),b=refine64(a);
 const results=[a,b].map(mesh=>{
  const r=plate64(mesh,mat64,0,points);
  check64(mesh,r,0,points);
  if(Math.abs(r.reaction-200)>1e-5||r.pressure.max.q<=200/48)throw Error('load');
  return [mesh.tri.length,r.peak,r.pressure.max.q]
 });
 const F=Array(a.xyz.length*3).fill(0);
 apply64(a,F,{x:1.23,y:2.34,P:100});
 const m=a.xyz.reduce((s,p,i)=>s+F[i*3]*p[0],0);
 if(Math.abs(m+123)>1e-8)throw Error('moment');
 let rejected=false;try{apply64(a,F,{x:100,y:100,P:20})}catch{rejected=true}
 if(!rejected)throw Error('outside');
 return results
 }"""))
 p.evaluate("$('dof58').click()")
 mgr=p.locator('#manager')
 mgr.get_by_text('Esnek radye · Ağ karşılaştırması').tap()
 mgr.get_by_label('Radye E (MPa)').fill('30000')
 mgr.get_by_label('Radye Poisson oranı').fill('0,2')
 mgr.get_by_label('Esnek radye yükü').select_option(label='G+Q')
 mgr.get_by_text('İki ağı çöz').tap()
 mgr.get_by_text('Oturma farkı',exact=False).wait_for()
 assert '768 üçgen' in mgr.inner_text() and '200 kN' in mgr.inner_text()
 mgr.get_by_label('Radye E (MPa)').fill('0')
 assert 'Oturma farkı' not in mgr.inner_text()
 print('mobile G+Q and reset OK')
 print(p.evaluate("""()=>{
 const mesh=mesh64(f63);
 const points=[mesh.xyz[3],mesh.xyz[15]].map(([x,y])=>({x,y,P:100}));
 const [a,b]=points.map(t=>plate64(mesh,mat64,0,[t]));
 if(Math.abs(a.w[15]-b.w[3])>1e-10||a.w[3]<=a.w[15])throw Error('reciprocity');
 const soft=plate64(mesh,{...mat64,E:15000},0,[points[0]]);
 if(soft.w[3]<=a.w[3])throw Error('stiffness');
 return 'reciprocity and stiffness sensitivity OK'
 }"""))
 print(p.evaluate("""async()=>{
 const mesh=mesh64(f63),points=await transfer62(f63,'Q',true);
 const a=plate64(mesh,mat64,0,points,false),b=plate64(mesh,mat64,0,points,true);
 check64(mesh,b,0,points);
 if(a.pressure.min.q>=0||b.pressure.min.q!==0||!b.separated.length||b.steps<2)throw Error('contact');
 const uniform=plate64(mesh,mat64,10,[],true);
 if(uniform.steps!==1||uniform.separated.length)throw Error('uniform');
 return [b.steps,b.separated.length,b.reaction]
 }"""))
 patch=p.evaluate("""()=>{
 const mesh={xyz:[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]],tri:[[0,1,2],[0,2,3]]};
 const points=[1,2,3].map(i=>({x:mesh.xyz[i][0],y:mesh.xyz[i][1],P:i===2?6:1}));
 const r=plate64(mesh,{...mat64,k:1500},0,points,true);
 check64(mesh,r,0,points);
 return [r.w,r.pressure.points.map(p=>p.q),r.contact.gapMM]
 }""")
 np.testing.assert_allclose(patch[0],[-.001,.001,.003,.001],atol=1e-9)
 np.testing.assert_allclose(patch[1],[0,1.5,4.5,1.5],atol=1e-7)
 assert abs(patch[2]-1)<1e-6
 print('manufactured lift OK')
 mgr.get_by_label('Radye E (MPa)').fill('30000')
 mgr.get_by_label('Esnek radye yükü').select_option(label='Q')
 mgr.get_by_label('Esnek radye teması').select_option(index=1)
 mgr.get_by_text('İki ağı çöz').tap()
 mgr.get_by_text('Açıklık farkı',exact=False).wait_for(timeout=15000)
 assert mgr.get_by_label('Temel basınç haritası').locator('path[fill="#526171"]').count()==1
 mgr.get_by_label('Esnek radye teması').select_option(index=0)
 assert 'Açıklık farkı' not in mgr.inner_text()
 print('contact UI OK')
