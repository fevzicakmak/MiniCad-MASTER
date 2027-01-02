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
 const results=[];
 for(const kind of ['G','Q','G+Q'])results.push(await transfer62(foundation,kind));
 f.e.push({...f.e.at(-1),id:'r2'});
 try{await transfer62(foundation,'G');throw Error('duplicate')}catch(e){if(!e.message.includes('tek radye'))throw e}
 f.e.pop();
 return results
 }""")
 import numpy as np
 np.testing.assert_allclose(results,[[0,0,-120,0,0,0],[0,0,-80,0,120,0],[0,0,-200,0,120,0]],atol=1e-7)
 print(p.evaluate("""()=>{
 const nodes=[[-1,-1,0],[1,-1,0],[-1,1,0],[1,1,0]].map((xyzM,i)=>({meshNode:i+1,xyzM,areaM2:1,dofs:MC_DOF.map((_,j)=>i*6+j+1)}));
 const f={nodes,rows:[1,2,8].map(dof=>({terms:[{dof,coef:1}],rhs:0})),springs:nodes.map(n=>({meshNode:n.meshNode,dof:n.dofs[2],kKNperM:10000}))};
 const r=unilateral62(f,[0,0,-50,-30,30,0]);
 if(r.separated.length!==1||r.separated[0].node!==1||Math.abs(r.separated[0].u-.001)>1e-9||r.rows.some((row,i)=>Math.abs(row.force-[10,10,30][i])>1e-7))throw Error('gap');
 if(unilateral62(f,[0,0,-50,0,0,0]).separated.length)throw Error('center');
 let rejected=false;
 try{unilateral62(f,[0,0,-50,0,100,0])}catch{rejected=true}
 if(!rejected)throw Error('overturn');
 return ['1 mm gap',r.rows.map(t=>t.force)]
 }"""))
 p.evaluate("$('dof58').click()")
 mgr=p.locator('#manager')
 mgr.get_by_text('Rijit temel · Yatay ve düşey yük deneyi').tap()
 mgr.get_by_label('Temel yük kaynağı').select_option(label='G+Q')
 mgr.get_by_label('Zemin teması').select_option(index=1)
 mgr.get_by_text('Temel tepkilerini hesapla').tap()
 mgr.get_by_text('Ayrılan düğüm',exact=False).first.wait_for()
 assert 'Fz -200 kN' in mgr.inner_text()
 mgr.get_by_label('Temel yük kaynağı').select_option(label='Q')
 assert 'Fz -200 kN' not in mgr.inner_text()
 mgr.get_by_text('Temel tepkilerini hesapla').tap()
 mgr.get_by_text('En büyük açıklık',exact=False).wait_for()
 print('active G+Q and Q contact OK')
