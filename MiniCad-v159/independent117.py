"""BA07. Recover known tip forces from closed-form cantilever deflections."""
from playwright.sync_api import sync_playwright
import numpy as np

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
                                 args=['--no-sandbox', '--no-proxy-server'])
    p = browser.new_page()
    p.goto('http://127.0.0.1:3000')
    p.wait_for_selector('#mcLaunch', state='detached')
    for name in ['R1', 'R2']:
        rows = p.evaluate("""name=>{
          M=validateProject(reference68a.project(name));fi=0;
          const raw=reference68a.inputs();
          return [false,true].flatMap(effective=>{
            const model=modal84(raw,effective),frames=frames117(model);
            const types=new Map(model.mesh89.d61.elements.map(e=>[e.key,e.type]));
            return (Array.isArray(frames)?frames:frames.members).map(f=>{
              const type=types.get(f.element);
              const ratio=effective?({'Kolon':.70,'Kiriş':.35})[type]:1;
              const {widthM:b,depthM:h}=f.section,L=f.lengthM;
              const E=f.material.eMPa*1000,G=E/(2*(1+f.material.nu)),GA=G*b*h*5/6;
              const N=-7,Y=11,Z=-13;
              // Free end displacement and slope under a point force.
              const tip=(P,I)=>[P*(L**3/(3*E*I*ratio)+L/GA),P*L**2/(2*E*I*ratio)];
              const [y,rz]=tip(Y,h*b**3/12),[z,negRy]=tip(Z,b*h**3/12);
              const global=v=>[0,1,2].map(i=>v.reduce((a,x,j)=>a+x*f.axes[j][i],0));
              const u=[...Array(6).fill(0),...global([N*L/(E*b*h),y,z]),...global([0,-negRy,rz])];
              return {type,effective,L,forces:ends108(f,u)};
            });
          });
        }""", name)
        assert {(r['type'],r['effective']) for r in rows} == {
            (t,e) for t in ('Kolon','Kiriş') for e in (False,True)}
        errors = []
        for row in rows:
            L = row['L']
            expected = [7,-11,13,0,-13*L,-11*L,-7,11,-13,0,0,0]
            np.testing.assert_allclose(row['forces'], expected, atol=1e-8, rtol=1e-9)
            errors.append(np.max(np.abs(np.subtract(row['forces'],expected))))
        print(name, len(rows), 'max absolute error (kN or kN m)', max(errors))
    browser.close()
