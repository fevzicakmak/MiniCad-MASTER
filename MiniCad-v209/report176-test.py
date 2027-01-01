from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 p.on("console",lambda msg: print(msg.text) if msg.text.startswith("[[") else None)
 for name in ['R1','R2']:
  result=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const m=modal84(reference68a.inputs(),true),r=gravity118(m);
   const soil=foundation133(m,'G+Q',r,()=>true),rows=soil.contacts(),totals=soil.totals(),balances=soil.balances();
   const txt=soilReport133(rows,totals,balances);
   const nodes=[...m.system90.stations,...m.system90.shellNodes];
   const {G,Q}=m.mesh89.b61.loads.loadVectors;
   return [pairs176(balances,M.floors),balances.map((b,i)=>[centers175(b,M.floors),txt,b.moments,report173(b,M.floors).every(s=>txt.includes(s)),nodes.map(n=>[b.types.find(t=>t.ids.includes(n.element)).floor,n.xyzM,n.dofs.map(d=>G[d-1]+i*Q[d-1])])])]
  }""",name)
  pairs,result=result
  for pair in pairs:
   a,end=[next(x for x in r[0] if x["floor"]==pair["floor"]) for r in result]
   diff=np.array([end["x"],end["y"]])-np.array([a["x"],a["y"]])
   np.testing.assert_allclose([pair["dx"],pair["dy"],pair["d"]],[*diff,np.linalg.norm(diff)],rtol=0,atol=1e-12)
   assert pair["text"] in result[0][1].splitlines()
  for centers,txt,data,shown,nodes in result:
   assert shown and data['ok']
   for row in data['rows']:
    ref=sum(np.cross(x,v[:3])+v[3:] for floor,x,v in nodes if floor==row['floor'])
    np.testing.assert_allclose(row['values'],ref,rtol=0,atol=1e-9)
    c=next(x for x in centers if x["floor"]==row["floor"])
    assert c["text"] in txt.splitlines()
    f=sum(v[2] for floor,x,v in nodes if floor==row["floor"])
    np.testing.assert_allclose([c["y"]*f,-c["x"]*f,c["mz"]],ref,atol=1e-9,rtol=0)
   print(name,max(map(abs,data['delta'])),max(map(abs,data['residual'])))
 b.close()
