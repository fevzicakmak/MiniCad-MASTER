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
   const station=m.system90.stations[0],element=station.element;
   const record={case:'G',source:'Sentetik',mass:false};
   const mixed=load52Build(m.mesh89.d61,m.mesh89.m61,25,0,[...records,
    {...record,kind:'point',case:'Q',nodeType:'frame',node:station.id,q:[0,0,4]},
    {...record,kind:'point',nodeType:'frame',node:station.id,q:[0,0,3]},
    {...record,kind:'line',element,q:[0,0,-2]},
    {...record,kind:'line',case:'Q',element,q:[0,0,-7]}],true,new Map(m.mesh89.b61.stiffness.material.byElement.map(e=>[e.element,e])));
   if(!mixed.sources168.some(s=>s.surface<0))throw Error("surface");
   const target=mixed.sources168.find(s=>s.id===element);
   const pts=m.system90.stations.filter(s=>s.element===element).map(s=>s.xyzM);
   const length=Math.max(...pts.flatMap(a=>pts.map(b=>Math.hypot(...a.map((v,i)=>v-b[i])))));
   if(target.live.point!==4||Math.abs(target.live.line+7*length)>1e-9||target.live.surface!==0)throw Error("point/line");
   if(!mixed.sources168.some(s=>s.live.surface<0))throw Error("surface");
   for(const {id,live} of mixed.sources168){
    const total=nodes.filter(n=>n.element===id).reduce((s,n)=>s+mixed.loadVectors.Q[n.dofs[2]-1],0);
    if(!(Math.abs(total-live.point-live.line-live.surface)<1e-9))throw Error("Q");
   }
   if(!length||target.point!==3||Math.abs(target.line+2*length)>1e-9||target.surface!==0)throw Error(JSON.stringify(target));
   for(const s of mixed.sources168)if(Math.abs(s.extra-s.line-s.point-s.surface)>1e-9)throw Error('sum');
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
