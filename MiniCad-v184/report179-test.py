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
   const soil=foundation133(m,"G+Q",r,()=>true),rows=soil.contacts(),totals=soil.totals(),balances=soil.balances();
   const txt=soilReport133(rows,totals,balances);
   const nodes=[...m.system90.stations,...m.system90.shellNodes];
   return [balances[0].levels178,txt,nodes.map(n=>n.element),nodes.map(n=>[balances[0].types.find(t=>t.ids.includes(n.element)).floor,...n.xyzM,m.d.fullMassDiagonal[n.dofs[1]-1]])]
  }""",name)
  mass,txt,ids,nodes=result
  print(name,mass['info'])
  a=np.array(nodes)
  assert len(mass['rows'])==len(set(a[:,3]))
  for row in mass['rows']:
   f=a[a[:,3]==row['z']]
   ref={}
   for id,n in zip(ids,nodes):
    if n[3]==row["z"]:ref[id]=ref.get(id,0)+n[4]
   assert len(ref)==len(row["parts"])
   for part in row["parts"]:
    assert abs(ref.pop(part["id"])-part["t"])<1e-9 and part["text"] in txt.splitlines()
   if not sum(f[:,4]):
    assert row['t']==0 and row['reason'] and row['text'] in txt.splitlines()
    continue
   np.testing.assert_allclose([row['t'],row['x'],row['y']],[sum(f[:,4]),*np.average(f[:,1:3],weights=f[:,4],axis=0)],rtol=0,atol=1e-9)
   assert row['text'] in txt.splitlines()
 b.close()
