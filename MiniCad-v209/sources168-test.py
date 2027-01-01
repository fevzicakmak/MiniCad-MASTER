from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for name in ['R1','R2']:
  result=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const m=modal84(reference68a.inputs(),true),r=gravity118(m);
   const {sources168,loadVectors,records}=m.mesh89.b61.loads;
   const nodes=[...m.system90.stations,...m.system90.shellNodes];
   const bare=load52Build(m.mesh89.d61,m.mesh89.m61,25,0,[],true,new Map(m.mesh89.b61.stiffness.material.byElement.map(e=>[e.element,e])));
   for(const {id,self,extra} of sources168){
    const sum=nodes.filter(n=>n.element===id).reduce((s,n)=>s+loadVectors.G[n.dofs[2]-1],0);
    const own=nodes.filter(n=>n.element===id).reduce((s,n)=>s+bare.loadVectors.G[n.dofs[2]-1],0);
    if(Math.abs(own-self)>1e-9)throw Error("self");
    if(!Number.isFinite(self+extra)||Math.abs(sum-self-extra)>1e-9)throw Error("G");
   }
   return [sources168.length,sources168.reduce((a,s)=>a+s.extra,0),records.filter(x=>x.case==="G").length]
  }""",name)
  print(name,result)
  assert result[0]>0
 b.close()
