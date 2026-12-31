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
          function solve(d){
           const f={...recovery62mFrame(k,a,[L,0,0],d,[0,-w,0]),start80:a,end80:[L,0,0],element:"e",id:1,type:"Kiriş",from:1,to:2};
           return {frames:[f],signature:"test"};
          }
          const g=solve(u.map(()=>0)),q=solve(u);
          const sel={key:"Mz",side:"max",f:g.frames[0]};
          const peaks=peaks150(g,q,"G",sel),reverse=peaks150(q,g,"G+Q",sel);
          if(JSON.stringify(peaks)!==JSON.stringify(reverse))throw Error("order");
          return report151(peaks)
        }""", [L,w,dy,rz])
        rows=result.split('\n\n')[0].splitlines()[-2:]
        for line,x in zip(rows,[L/2,L/2-P/w]):
            m=-w*L**2/12+w*L*x/2-w*x*x/2
            np.testing.assert_allclose([float(v) for v in line.split(' | ')[2:]],[x,m,m+P*(L-x),P*(L-x)],atol=5.01e-5,rtol=0)
        assert ('aynı parça ve kesit' in result)==(P==0)
    b.close()
