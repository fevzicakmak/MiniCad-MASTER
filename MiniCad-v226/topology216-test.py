from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 failures=[]
 for h in [200,150,100]:
  rows=p.evaluate("""h=>{
 
  const m=reference68a.project('W2');
  for(const f of m.floors){
  const [l,r]=f.e.filter(e=>e.type==='Perde');
  l.a=[1,1];l.b=[1,2];r.a=[3,2];r.b=[3,1];
  }
  M=validateProject(m);fi=0;
  const d=amBuild(),mesh=meshBuild(d,h),key=(i,r)=>mesh.nodes[i-1].xyz.map((x,j)=>Math.round((r&&j<2?[800,400][j]-x:x)*1e5)).join(',');
  const raw=reference68a.inputs();raw.h=h;
  const x=live65dMesh(h,live65d.input(raw)),v=x.b61.loads.loadVectors;
  const sums=new Map();
  for(const n of x.j62.trial.shellNodes){
   const k=n.xyzM.map(t=>Math.round(t*1e6)).join(",");
   if(!sums.has(k))sums.set(k,[0,0]);
   const f=sums.get(k);f[0]+=v.G[n.dofs[2]-1];f[1]+=v.Q[n.dofs[2]-1];
  }
  for(const [k,f] of sums){
   const [a,b,z]=k.split(",").map(Number),g=sums.get([8000000-a,4000000-b,z].join(","));
   if(!g||f.some((t,i)=>Math.abs(t-g[i])>1e-6))throw Error("Düğüm yükü "+k);
  }
  const tri=(t,r)=>t.map(i=>key(i,r)).sort().join('|');
  const all=new Set(mesh.surfaces.flatMap(s=>s.triangles.map(t=>tri(t,false))));
  return mesh.surfaces.map(s=>[s.element,s.triangles.length,s.triangles.filter(t=>!all.has(tri(t,true))).length])
  }""",h)
  print(h,rows)
  assert len(rows)==9 and all(total>0 and missing==0 for _,total,missing in rows)
