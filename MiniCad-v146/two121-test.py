"""G02. Three-moment theorem vs Euler frame assembly, constant EI, no settlements."""
import numpy as np
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--no-proxy-server'])
    page = browser.new_page()
    page.goto('http://127.0.0.1:3000')
    page.wait_for_selector('#mcLaunch', state='detached')
    for a,b,w,v in [(6,6,10,10),(4,7,15,0),(7,3,2,12)]:
        spans = page.evaluate("""rows=>rows.map(([x,L,q])=>{
          const A=[x,0,0],B=[x+L,0,0],Q=[0,0,-q],cm=p=>p.map(t=>100*t);
          const f=frame48(cm(A),cm(B),30,50,[0,1,0],30000,.2,'euler',[.35,1]);
          return {A,B,Q,f,F:load52Line(A,B,Q).nodal.flat()};
        })""", [[0,a,w],[a,b,v]])
        K,F = np.zeros((3,3)),np.zeros(3)
        for j,s in enumerate(spans):
            K[j:j+2,j:j+2] += np.array(s['f']['Kglobal'])[4::6,4::6]
            F[j:j+2] += np.array(s['F'])[4::6]
        theta = np.linalg.solve(K,F)
        ends,net = page.evaluate("""([spans,t])=>{
          const ends=spans.map(({A,B,Q,f},i)=>{
            const u=Array(12).fill(0); u[4]=t[i]; u[10]=t[i+1];
            return recovery62mFrame(f,A,B,u,Q).localEndForces;
          });
          // Axes coincide with global XYZ. Reverse element reactions for nodal actions.
          return [ends,sum121([ends[0].slice(6),ends[1].slice(0,6)].map(r=>r.map(x=>-x)))];
        }""", [spans,theta.tolist()])
        hog = (w*a**3+v*b**3)/(8*(a+b))
        ra,rc = w*a/2-hog/a, v*b/2-hog/b
        rb = w*a+v*b-ra-rc
        np.testing.assert_allclose(net,[0,0,-rb,0,0,0],atol=1e-8,rtol=1e-9)
        np.testing.assert_allclose(np.array(ends)[:,[2,4,8,10]],
                                   [[ra,0,w*a-ra,hog],[v*b-rc,-hog,rc,0]],atol=1e-8,rtol=1e-9)
        print(a,b,w,v,'RB kN',-net[2],'M kNm',-ends[0][10])
    browser.close()
