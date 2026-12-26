from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 print(p.evaluate("""()=>{
 F().e=[{id:'s1',type:'Kolon',name:'S1',a:[0,0],w:40,h:40,grid:5,rot:0}];
 const t=assembly59(30000,.2);
 if(t.rank.a.nullity!==6||t.rank.b.nullity!==6||!t.issues.length)throw Error(JSON.stringify(t.rank));
 const big=rank59({dofCount:241,zeroUnconstrainedDofs:[]});
 if(!big.issues.length)throw Error('size');
 return t.issues
 }"""))
 import numpy as np
 rng=np.random.default_rng(59)
 cases=[[[4,0,0],[0,0,-10,0,0,0]]]+[[rng.uniform(-6,6,3).tolist(),rng.uniform(-50,50,6).tolist()] for _ in range(40)]
 results=p.evaluate("""cases=>cases.map(([a,f])=>{
 const k=frame48([0,0,0],a.map(x=>100*x),30,60,[0,1,0],30000,.2,'euler');
 const r=tip59(k,a,f);
 for(let j=0;j<6;j++){
  const bad=[...r.reaction];bad[j]+=1;
  if(equilibrium59(a,f,bad)[j].ok)throw Error('imbalance');
 }
 return r
 })""",cases)
 for (a,f),r in zip(cases,results):
  np.testing.assert_allclose(r['reaction'],np.r_[-np.array(f[:3]),-np.cross(a,f[:3])-f[3:]],atol=1e-7)
 np.testing.assert_allclose(results[0]['tip'][2],-10*4**3/(3*30e6*(.3*.6**3/12)))
 print('41 cases, 246 imbalance injections, Euler deflection OK')
 p.locator('#analysisMenu').tap()
 p.locator('#stiff59').tap()
 p.get_by_label('E (MPa)',exact=True).fill('30000')
 p.get_by_label('Poisson oranı').fill('0,2')
 p.get_by_text('Global rijitliği denetle',exact=True).tap()
 mgr=p.locator('#manager')
 assert 'Olası mekanizma' in mgr.inner_text()
 p.get_by_label('Fz kN',exact=True).fill('-50')
 p.get_by_text('Uç yüküyle dene',exact=True).tap()
 assert 'Fz 50 kN' in mgr.inner_text()
 p.get_by_label('Fz kN',exact=True).fill('10')
 assert '6/6' not in mgr.inner_text()
 p.evaluate('F().h++')
 p.get_by_text('Uç yüküyle dene',exact=True).tap()
 assert 'Yeniden denetleyin' in mgr.inner_text()
 print('mobile + stale OK')
 print(p.evaluate("""()=>{
 F().e.push({id:'r',type:'Temel',kind:'radye',name:'RT1',a:[0,0],nodes:[[0,0],[1,0],[1,1],[0,1]],w:1,h:1,thickness:50});
 const t=assembly59(30000,.2);
 if(!t.k.stats.shell||!t.issues.length||t.rank.a.state!=='DEFERRED_SIZE')throw Error('raft');
 return [t.k.dofCount,t.k.stats.shell,t.rank.a.state]
 }"""))
