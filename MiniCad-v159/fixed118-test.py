"""G02. Uniform loading on fixed and cantilever Timoshenko members."""
from playwright.sync_api import sync_playwright
import numpy as np

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
                                 args=['--no-sandbox', '--no-proxy-server'])
    p = browser.new_page()
    p.goto('http://127.0.0.1:3000')
    p.wait_for_selector('#mcLaunch', state='detached')
    peak = 0
    for L, angle, factor, qy, qz in [(4., 0., .35, 0., -12.),
                                      (5.5, .78, .35, 2., -8.),
                                      (3.2, 2.6, .70, -7., 3.)]:
        x = np.array([np.cos(angle), np.sin(angle), 0.])
        z = np.array([0., 0., 1.])
        y = np.cross(z, x)
        a = np.array([1.5, -2., 3.])
        b = a + L*x
        E, w, h = 30000e3, .3, .5
        GA = E/(2*1.2)*5/6*w*h
        EIy = E*factor*w*h**3/12
        EIz = E*factor*h*w**3/12
        for fixed in (True, False):
            u = np.zeros(12)
            if not fixed:
                u[6:9] = (qy*(L**4/(8*EIz)+L**2/(2*GA))*y
                          + qz*(L**4/(8*EIy)+L**2/(2*GA))*z)
                u[9:] = L**3/6*(qy/EIz*z - qz/EIy*y)
            r = p.evaluate("""([a,b,y,q,u,factor])=>{
                const cm=v=>v.map(x=>100*x);
                const f=frame48(cm(a),cm(b),30,50,y,30000,.2,'timoshenko',[factor,1]);
                return recovery62mFrame(f,a,b,u,q)
            }""", [a.tolist(), b.tolist(), y.tolist(), (qy*y+qz*z).tolist(),
                   u.tolist(), factor])
            F = L/2 if fixed else L
            M = L**2/12 if fixed else L**2/2
            expected = [0,-qy*F,-qz*F,0,qz*M,-qy*M]
            expected += [0,-qy*F,-qz*F,0,-qz*M,qy*M] if fixed else [0]*6
            got = np.array(r['localEndForces'])
            np.testing.assert_allclose(got, expected, atol=1e-8, rtol=1e-9)
            peak = max(peak, np.max(np.abs(got-expected)))
            mid = r['samples'][10]
            C = L**2/24 if fixed else -L**2/8
            np.testing.assert_allclose([mid['My'], mid['Mz']], [qz*C, -qy*C],
                                       atol=1e-8, rtol=1e-9)
    print('6 uniform-load cases, peak end error (kN or kN m)', peak)
    browser.close()
