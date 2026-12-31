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
          return peaks.map(p=>[p.x,p.pair])
        }""", [L,w,dy,rz])
        for (x,pair),expected in zip(result,[L/2,L/2-P/w]):
            np.testing.assert_allclose(x,expected,atol=1e-8)
            for group in ['values','global']:
                for key,extra in [('g',0),('q',P)]:
                    moment=-w*L**2/12+w*L*x/2-w*x*x/2+extra*(L-x)
                    np.testing.assert_allclose([r[key] for r in pair[group]],[0,w*(x-L/2)+extra,0,0,0,moment],atol=1e-8,rtol=1e-9)
    b.close()
