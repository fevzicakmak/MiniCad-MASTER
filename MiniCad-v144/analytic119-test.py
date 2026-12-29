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
          return critical119(recovery62mFrame(k,a,[L,0,0],u,[0,-w,0]));
        }""", [L,w,dy,rz])
        x = L/2-P/w
        M = w*L**2/24 + P*L/2 + P**2/(2*w)
        peak = result['Mz']['max']
        np.testing.assert_allclose([peak['x'], *peak['values']], [x,0,0,0,0,0,M], atol=1e-8, rtol=1e-9)
        for bound, pos in [('min',0.),('max',L)]:
            v = result['Vy'][bound]
            np.testing.assert_allclose([v['x'],v['values'][1]], [pos,w*(pos-x)], atol=1e-8, rtol=1e-9)
    b.close()
