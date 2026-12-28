"""R2 combined saved loads, direct vertical solve and support replay."""
import numpy as np
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
    page = b.new_page()
    page.goto('http://127.0.0.1:3000')
    page.wait_for_selector('#mcLaunch',state='detached')
    results = page.evaluate("""()=>{
      M=validateProject(reference68a.project('R2'));fi=0;
      M.floors.forEach((f,i)=>{
        f.e.find(e=>e.type==='Döşeme').gravity29={include:true,gamma:25,g:3-i,q:5-i};
        f.e.filter(e=>e.type==='Kiriş')[i].beam54=i?
          {q:3,qKind:'Q',P:12,d:2,pKind:'G'}:{q:2,qKind:'G',P:15,d:1,pKind:'Q'};
        f.vertical30={E:30000,points:[i?{x:310,y:110,P:7,kind:'Q'}:{x:140,y:220,P:10,kind:'G'}]};
      });
      return [false,true].map(use=>{
        const raw={...reference68a.inputs(),points74:use,floor75:use};
        if(use){
          const loads=[...slabs72(raw,25),...beams73(raw,true)];
          if(loads.length!==4)throw Error('missing distributed loads');
          for(const {i,g,q} of loads)Object.assign(raw.elements[i],{g,q});
        }
        const a=live65d.run(raw,()=>{},true);
        return a.solutions.map(c=>{
          const {points,result}=replay68(a,c,raw);
          const sum=f=>points.reduce((s,p)=>s+f(p),0);
          return [c.result.totalReactionKN,result.reaction,sum(p=>p.P),
            sum(p=>p.P*p.x+p.My),sum(p=>p.P*p.y-p.Mx)];
        });
      });
    }""")
    b.close()

# Additional loads above reference68a.inputs(), which already has slab g=1, q=2.
# x,y are the resultant positions in m from the SW corner. Ignore the unchanged raft.
area = (4-.30)*(3.5-.30)
loads = np.array([
    [3*area, 5*area, 2, 1.75],    # two slabs
    [2*4, 0, 2, 0], [0, 3*3.5, 4, 1.75],  # two beam lines
    [0, 15, 1, 0], [12, 0, 4, 2],        # two beam points
    [10, 0, 1.4, 2.2], [0, 7, 3.1, 1.1]  # two slab points
])
for delta, factors in zip(np.subtract(results[1],results[0]),[(1,1),(1.4,1.6)],strict=True):
    F = loads[:,:2] @ factors
    expected = [F.sum()]*3 + list(F @ loads[:,2:])
    print(factors,'3D, replay, supports, first moments',delta,'expected',expected)
    np.testing.assert_allclose(delta,expected,rtol=0,atol=1e-5)
