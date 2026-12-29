"""G02. Signed beam moments at the common column reference point."""
import numpy as np
from playwright.sync_api import sync_playwright

origin = np.array([2., -1., 3.5])
cases = [
    [('A', [1., .5, -.25], [3, -7, 5, 3, 2, -1]),
     ('B', [-.5, 1., -.5], [-2, 4, 8, -5, -9, 1]),
     ('A', [0, -.5, -.25], [1, 4, -8, -2, 3, -4])],
    # After grouping, A = (+6, -2, 0), B = (-6, +3, 0).
    [('A', [0, 0, 0], [0, 0, 0, 10, -2, 4]),
     ('B', [0, 0, 0], [0, 0, 0, -6, 3, 0]),
     ('A', [0, 0, 0], [0, 0, 0, -4, 0, -4])],
]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium',
                                 args=['--no-sandbox', '--no-proxy-server'])
    page = browser.new_page()
    page.goto('http://127.0.0.1:3000')
    page.wait_for_selector('#mcLaunch', state='detached')
    for case in cases:
        for sign in [1, -1]:
            ends, totals = [], {}
            for key, arm, vector in case:
                a = sign*np.array(vector, dtype=float)
                totals.setdefault(key, np.zeros(3))
                totals[key] += a[3:] + np.cross(arm, a[:3])
                ends.append(dict(element=key, name='K1', xyz=(origin+arm).tolist(),
                                 action=a.tolist()))
            result = page.evaluate('args=>rank124(...args)', [origin.tolist(), ends])
            assert len(result) == 3
            for i, row in enumerate(result):
                for beam in row["rows"]:
                    parts=beam["parts"]
                    terms=page.evaluate("r=>cross130(r.axis,r.parts,r.added)",beam)
                    ref=[np.cross(p["arm"],p["action"][:3])[i] for p in parts]
                    np.testing.assert_allclose([t["value"] for t in terms],ref,atol=1e-10,rtol=1e-10)
                    np.testing.assert_allclose(sum(ref),beam["added"],atol=1e-10,rtol=1e-10)
                values = np.array(list(totals.values()))[:, i]
                expected = [values.clip(min=0).sum(), values.clip(max=0).sum(), values.sum()]
                np.testing.assert_allclose([row[k] for k in ['positive','negative','net']],
                                           expected, atol=1e-9, rtol=1e-10)
                peak = abs(values).max()
                leaders = [k for k,v in totals.items() if peak and abs(v[i]) == peak]
                assert sorted(row['leaders']) == sorted(leaders)
    browser.close()
