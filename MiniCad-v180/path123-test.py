"""G02. Compare direct and two-step moment transport at two beam elevations."""
import numpy as np
from playwright.sync_api import sync_playwright

origin = np.array([2., -1., 3.5])
stations = np.array([[2., -1., .4], [2., -1., 3.5]])
links, expected = [], np.zeros(6)
for z, sign in [(3.15, 1.), (3.30, -.65)]:
    xyz = np.array([2.1, -.95, z])
    a = sign*np.array([[5., -8., 11., 3., 2., -1.], [-1., 4., -6., -3., 5., 2.]])
    local = a.sum(axis=0)
    local[3:] += np.cross(stations-xyz, a[:, :3]).sum(axis=0)
    links.append(dict(xyz=xyz.tolist(), action=(-local).tolist(), stations=[
        dict(xyz=p.tolist(), action=v.tolist()) for p,v in zip(stations,a)]))
    expected += a.sum(axis=0)
    expected[3:] += np.cross(stations-origin, a[:, :3]).sum(axis=0)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--no-proxy-server'])
    page = browser.new_page()
    page.goto('http://127.0.0.1:3000')
    page.wait_for_selector('#mcLaunch', state='detached')
    def solve():
        return page.evaluate('args=>common123(...args)', [origin.tolist(), links])
    r = solve()
    assert r['ok']
    for key, value in [('beam',-expected), ('column',expected), ('via',expected), ('balance',np.zeros(6))]:
        np.testing.assert_allclose(r[key], value, atol=1e-9, rtol=1e-10)
    links[0]['xyz'][2] += .1
    assert not solve()['ok']
    browser.close()
