from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 p.evaluate("""()=>{
 const nodes=[[0,0,0],[4,0,0],[4,2,0],[0,2,0]].map((xyzM,i)=>({meshNode:i+1,xyzM,areaM2:2,dofs:MC_DOF.map((_,j)=>6*i+j+1)}));
 const fix=dof=>({terms:[{dof,coef:1}],rhs:0});
 window.sample61={nodes,rows:[1,2,3,9,15,21].map(fix),springs:[{dof:8,kKNperM:10000}]};
 const t=raft61(sample61);
 if(t.center.join()!=='2,1,0'||t.a.diag[5]!==40000||global51Rank(t.a,true).nullity)throw Error('geometry');
 if(global51Rank(raft61({...sample61,springs:[]}).a,true).nullity!==1)throw Error('mechanism');
 }""")
 print('6 DOF and mechanism OK')
 import numpy as np
 r=p.evaluate('solveRaft61(sample61,[100,0,0,0,0,0])')
 np.testing.assert_allclose(r['fixed'],[-100,-25,0,0,0,-50],atol=1e-8)
 np.testing.assert_allclose(r['spring'],[0,25,0,0,0,50],atol=1e-8)
 np.testing.assert_allclose([r['rows'][0]['u'],r['q'][5]],[-.0025,-.000625])
 print('eccentric horizontal load OK')
 print(p.evaluate("""()=>{
 F().e.push({id:'r',type:'Temel',kind:'radye',name:'RT1',a:[0,0],nodes:[[0,0],[1,0],[1,1],[0,1]],w:1,h:1,thickness:50});
 const r=audit58();
 if(!r.link?.shellNodes.length||r.foundations.length||!r.issues.some(i=>i.code==='GROUND_PENDING'))throw Error(JSON.stringify(r.issues).slice(-350));
 return ['unassigned raft',r.link.shellNodes.length]
 }"""))
 print(p.evaluate("""()=>{
 const data=amBuild(),e=data.elements.find(x=>x.type==='Temel');
 const record={key:e.key,signature:acContext(data,e).signature,kind:'support',source:'test',distribution:{mode:'area-nodal-v1',beddingK:2000},dofs:['fixed','spring','unassigned','free','free','free'].map(type=>({type,k:type==='spring'?900:null}))};
 M.engineering??={}; M.engineering.connectionIntent={schema:1,records:[record]};
 const r=audit58(),f=r.foundations[0];
 const area=Math.abs((M.x[1]-M.x[0])*(M.y[1]-M.y[0]))/10000;
 if(!f||Math.abs(f.totalKNperM[2]-area*2000)>1e-6||Math.abs(f.totalKNperM[1]-900)>1e-6||f.rows.length!==f.nodes.length)throw Error(JSON.stringify(r.issues).slice(-350));
 $('dof58').click();
 return ['active raft',area,f.totalKNperM]
 }"""))
 mgr=p.locator('#manager')
 mgr.get_by_text('Rijit temel · Yatay ve düşey yük deneyi').tap()
 mgr.get_by_label('Fx kN',exact=True).fill('100')
 mgr.get_by_label('Fy kN',exact=True).fill('45')
 mgr.get_by_label('Fz kN',exact=True).fill('-210')
 mgr.get_by_text('Temel tepkilerini hesapla').tap()
 print(mgr.inner_text()[-550:])
 assert 'Fz kN ·' in mgr.inner_text()
 mgr.get_by_text('Yayları göster').tap()
 assert 'Sonraki yaylar' in mgr.inner_text()
 r=p.evaluate("solveRaft61(audit58().foundations[0],[100,45,-210,0,0,0])")
 np.testing.assert_allclose(r['fixed'],[-100,0,0,0,0,0],atol=1e-7)
 np.testing.assert_allclose(r['spring'],[0,-45,210,0,0,0],atol=1e-7)
 np.testing.assert_allclose(r['q'],[0,.05,-.005,0,0,0],atol=1e-8)
 mgr.get_by_label('Fz kN',exact=True).fill('210')
 assert 'denge kalanı' not in mgr.inner_text()
 mgr.get_by_text('Temel tepkilerini hesapla').tap()
 assert 'çekme var' in mgr.inner_text()
 print('3-axis reactions and tension warning OK')
