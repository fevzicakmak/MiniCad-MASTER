"""G02. Check eccentric transfer against independent NumPy moments in global axes."""
import numpy as np
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--no-proxy-server'])
    page = browser.new_page()
    page.goto('http://127.0.0.1:3000')
    page.wait_for_selector('#mcLaunch', state='detached')
    origin = np.array([2.1, -3.4, 5.7])
    arms = np.array([[-.15, .3, -2.8], [.12, -.2, .25]])
    for sign in (1, -1):
        actions = sign*np.array([[6., -9., 22., 3., 2., -1.], [-2., 5., -7., -1., 4., 3.]])
        added = np.cross(arms, actions[:, :3]).sum(axis=0)
        total = actions.sum(axis=0)
        total[3:] += added
        stations = [dict(xyz=(origin+r).tolist(), action=a.tolist()) for r,a in zip(arms, actions)]
        args = [origin.tolist(), (-total).tolist(), stations]
        result = page.evaluate('args=>transfer122(...args)', args)
        assert result['ok']
        for field, expected in [('balance', np.zeros(6)), ('added', added), ('total', total)]:
            np.testing.assert_allclose(result[field], expected, atol=1e-9, rtol=1e-10)
        stations[0]['xyz'][2] += .1
        assert not page.evaluate('args=>transfer122(...args).ok', args)
    browser.close()
