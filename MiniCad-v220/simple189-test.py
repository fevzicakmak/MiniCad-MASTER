import numpy as np
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--no-proxy-server'])
    page = b.new_page()
    page.goto('http://127.0.0.1:3000')
    page.wait_for_selector('#mcLaunch', state='detached')
    for L,w in [(4.,12.),(5.7,7.)]:
        theta=w*L**3/(24*.35*30e6*.5*.3**3/12)
        result=page.evaluate("""([L,w,t])=>{
          const a=[0,0,0], k=frame48(a,[100*L,0,0],30,50,[0,1,0],30000,.2,'timoshenko',[.35,1]);
          const f=recovery62mFrame(k,a,[L,0,0],[0,0,0,0,0,-t,0,0,0,0,0,t],[0,-w,0]);
          const p=critical119(f).Mz.max;
          return [p.x,p.values[5],p.values[1],cut80(f,0)[5],cut80(f,L)[5]];
        }""",[L,w,theta])
        print(result)
        np.testing.assert_allclose(result,[L/2,w*L**2/8,0,0,0],atol=1e-8,rtol=0)
    b.close()
