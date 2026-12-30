"""G02 · Fixed beam, then superpose a known tip displacement and rotation."""
import numpy as np
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--no-proxy-server'])
    page = b.new_page()
    page.goto('http://127.0.0.1:3000')
    page.wait_for_selector('#mcLaunch', state='detached')
    for end in [[3.,4.,0.],[-3.,-4.,0.],[0.,0.,-5.]]:
        r=page.evaluate("""end=>{
          const a=[1,2,3],b=a.map((v,i)=>v+end[i]),cm=t=>t.map(v=>100*v);
          const k=frame48(cm(a),cm(b),30,50,[0,1,0],30000,.2,'timoshenko',[.35,1]);
          const f={...recovery62mFrame(k,a,b,Array(12).fill(0),[2,-5,-12]),start80:a,end80:b};
          for(const fn of [()=>section119(f,-1),()=>section119({...f,end80:a},1),()=>critical119({...f,localEndForces:f.localEndForces.map((v,i)=>i===6?v+1:v)})]){
           let rejected=false;try{fn()}catch{rejected=true}if(!rejected)throw Error('guard');
          }
          return section119(f,1.3)
        }""",end)
        q=np.array([2,-5,-12])
        np.testing.assert_allclose(r['xyz'],np.array([1,2,3])+1.3*np.array(end)/5,atol=1e-9)
        np.testing.assert_allclose(r['global'][:3],q*(2.5-1.3),atol=1e-8)
        np.testing.assert_allclose(r['global'][3:],np.cross(np.array(end)/5,q)*(25/12-5*1.3/2+1.3**2/2),atol=1e-8)
        assert not r['realDesignAllowed']
    b.close()
