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
   const raw=reference68a.inputs(),r=static181(raw,()=>true);
   const m=modal84(raw,true);
   const ref=[gravity118(m,{name:"G",g:1,q:0}),gravity118(m)];
   return [r.text,recovery62mKeys.map((_,j)=>peak187(r.frames,j)),r.frames,ref.map(s=>s.frames.map(f=>[f.id,Array.from(f.localEndForces)]))];
  }""",name)
  text,peaks,frames,refs=result
  assert {f['type'] for f in frames}=={'Kiriş','Kolon'}
  for key,records in zip(['g','q'],refs):
   ref=dict(records)
   assert len(frames)==len(ref)==len(records)
   for f in frames:
    forces=np.array(ref[f['id']])
    forces[:6]*=-1
    np.testing.assert_allclose([x[key] for x in f['values']],forces,atol=1e-9,rtol=0)
  assert text.count("En büyük |")==6
  for j,pick in enumerate(peaks):
   choices=[(id,end,key,np.array(dict(records)[id][end*6:end*6+6])*(1 if end else -1)) for id in [f["id"] for f in frames] for end in [0,1] for key,records in zip(["g","q"],refs)]
   id,end,key,v=max(choices,key=lambda r:abs(r[3][j]))
   assert (id,end,key)==(pick["entry"]["id"],pick["end"],pick["key"])
   np.testing.assert_allclose(v,pick["vector"],rtol=0,atol=1e-9)
  print(name,len(frames))
 b.close()
