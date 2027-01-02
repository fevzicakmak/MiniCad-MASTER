"""Independent discrete DKMT/Winkler pressure check. Not a continuum benchmark."""
from itertools import product
import numpy as np
from playwright.sync_api import sync_playwright


def element(xy, E, nu, h):
    # Global slopes, linear rotations plus quadratic edge bubbles.
    jac = np.column_stack((np.ones(3), xy))
    area = np.linalg.det(jac) / 2
    assert area > 0
    grad = np.linalg.inv(jac)[1:].T
    D = E*h**3/(12*(1-nu**2))
    C = D*np.array([[1,nu,0],[nu,1,0],[0,0,(1-nu)/2]])
    shear = 5*E*h/(12*(1+nu))
    unit = np.eye(9).reshape(3,3,9)
    w, slopes = unit[:,0], unit[:,1:]
    K = np.zeros((9,9))
    # Mid-edge rule, exact for quadratic energy densities.
    for N in (1-np.eye(3))/2:
        H = np.einsum('ni,njk->ijk',grad,slopes)
        Q = np.zeros((2,9))
        for i,j in [(0,1),(1,2),(2,0)]:
            d = xy[j]-xy[i]
            beta = 12*D/shear
            delta = w[j]-w[i]-d @ ((slopes[i]+slopes[j])/2)
            corr = delta/(d@d+beta)
            H += 6*np.einsum('i,j,k->ijk',N[i]*grad[j]+N[j]*grad[i],d,corr)
            Q += beta*np.outer(N[i]*grad[j]-N[j]*grad[i],corr)
        B = np.array([H[0,0], H[1,1], H[1,0]+H[0,1]])
        K += (B.T@C@B + shear*Q.T@Q)*area/3
    return K, area


def reference(xy, tri, mat, uniform, point, unilateral):
    n = len(xy)
    area = np.zeros(n)
    K = np.zeros((3*n,3*n))
    F = np.zeros(3*n)
    for t in tri:
        part, A = element(xy[t],mat['E']*1000,mat['nu'],mat['h']/100)
        area[t] += A/3
        ids = (3*t[:,None]+np.arange(3)).ravel()
        K[np.ix_(ids,ids)] += part
    F[::3] = uniform*area
    for t in tri:
        bary = np.linalg.solve(np.column_stack((xy[t],np.ones(3))).T,
                               [point['x'],point['y'],1])
        if min(bary) >= -1e-10:
            F[3*t] += point['P']*bary
            break
    else:
        raise ValueError('outside')
    # Exhaustively test contact sets rather than iteration.
    for mask in product([True,False] if unilateral else [True],repeat=n):
        active = np.array(mask)
        if sum(active)<3:
            continue
        A = K.copy()
        A[::3,::3] += np.diag(area*mat['k']*active)
        disp = np.linalg.solve(A,F)[::3]
        if not unilateral or np.all(disp[active]>=-1e-12) and np.all(disp[~active]<=1e-12):
            q = mat['k']*disp*active
            np.testing.assert_allclose(q@area,F.sum(),atol=1e-7)
            return q, disp
    raise AssertionError('no contact set')


with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--no-proxy-server'])
    page = b.new_page()
    page.goto('http://127.0.0.1:3000')
    page.wait_for_selector('#mcLaunch',state='detached')
    tri = np.array([[0,1,4],[1,2,4],[2,3,4],[3,0,4]])
    for coords, h, k in [([[0,0],[6,0],[6,4],[0,4],[3,2]],30,18000),
                         ([[0,0],[5,.4],[4.7,3.5],[-.2,3],[2.2,1.8]],44,9500)]:
        xy = np.array(coords,float)
        mesh = dict(xyz=np.column_stack((xy,np.zeros(len(xy)))).tolist(),tri=tri.tolist())
        mat = dict(E=28500,nu=.21,h=h,k=k)
        for u,x,y,unilateral in [(12,2.1,1.7,True),(1,1,.9,False),(1,1,.9,True)]:
            point = dict(x=x,y=y,P=240)
            q,w = reference(xy,tri,mat,u,point,unilateral)
            actual,settlement = page.evaluate("""([mesh,mat,u,p,a])=>{
                const r=plate64(mesh,mat,u,[p],a);
                return [r.pressure.points.map(x=>x.q),r.w];
            }""",[mesh,mat,u,point,unilateral])
            np.testing.assert_allclose(actual,q,rtol=1e-7,atol=1e-7)
            np.testing.assert_allclose(settlement,w,rtol=1e-7,atol=1e-11)
            if u==1:
                assert (min(q)==0 if unilateral else min(q)<0)
            else:
                assert min(q)>0
            print(h,u,unilateral,'max absolute pressure difference (kPa)',np.max(np.abs(q-actual)))
    b.close()
