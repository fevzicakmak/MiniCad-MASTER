"""G02 · Fixed beam, then superpose a known tip displacement and rotation."""
import numpy as np
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--no-proxy-server'])
    page = b.new_page()
    page.goto('http://127.0.0.1:3000')
    page.wait_for_selector('#mcLaunch', state='detached')
    for L, w, ratio in [(4., 12., 0.), (5.7, 7., .137)]:
        # Upward cantilever tip force P superposed on fixed-fixed gravity solution.
        P = ratio*w*L
        EI = .35*30e6*.5*.3**3/12
        GA = (5/6)*12.5e6*.3*.5
        dy = P*(L**3/(3*EI)+L/GA)
        rz = P*L**2/(2*EI)
        result = page.evaluate("""([L,w,dy,rz])=>{
          const a=[0,0,0], k=frame48(a,[100*L,0,0],30,50,[0,1,0],30000,.2,'timoshenko',[.35,1]);
          const u=[0,0,0,0,0,0,0,dy,0,0,0,rz];
          const f={...recovery62mFrame(k,a,[L,0,0],u,[0,-w,0]),start80:a,end80:[L,0,0],element:"e",id:1,type:"Kiriş",from:1,to:2};const c=chain120([f]);const peak=peak147(c,"Mz","max");
          return {...peak,text:report148({...peak,key:"Mz",side:"max",text:"test"},"G")};
        }""", [L,w,dy,rz])
        x = L/2-P/w
        M = w*L**2/24 + P*L/2 + P**2/(2*w)
        np.testing.assert_allclose([result['distance'],result['value'],*result['xyz']], [x,M,x,0,0],atol=1e-8,rtol=1e-9)
        rows=[line.split(' | ') for line in result['text'].splitlines() if line.endswith((' | kN',' | kN·m'))]
        for col in [1,3]:
            np.testing.assert_allclose([float(r[col]) for r in rows],[0,0,0,0,0,M],rtol=0,atol=5.01e-5)
    b.close()
