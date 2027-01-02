from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for name,axis,P,d,kind in [('R1',0,20,1.13,'Q'),('R2',1,11,1.71,'G')]:
  delta=p.evaluate("""([name,axis,P,d,kind])=>{
   M=validateProject(reference68a.project(name));fi=0;
   const beam=F().e.find(e=>e.type==='Kiriş'&&Math.abs(pt(e.a,M)[axis]-pt(e.b,M)[axis])>100*d);
   beam.beam54={q:0,P,d,pKind:kind};
   const raw={...reference68a.inputs(),points74:true},model=modal84(raw,true);
   const element=model.mesh89.d61.elements.find(e=>e.floor===0&&F().e[e.sourceIndex]===beam&&e.type==='Kiriş');
   const {frames}=gravity118(model);
   const c=chain120(frames.filter(f=>f.element===element.key).reverse());
   for(const bad of [[c.parts[0].f,c.parts[0].f],[c.parts[0].f,{...c.parts[1].f,element:"other"}],[c.parts[0].f,{...c.parts[1].f,from:"gap"}]]){let stopped=false;try{chain120(bad)}catch{stopped=true}if(!stopped)throw Error("chain")}
   const matches=c.joints.filter(j=>Math.abs(j.x-d)<1e-7);
   if(matches.length!==1||!(d<c.length))throw Error('Tekil yük istasyonu');
   const {right,left}=matches[0];
   const j=joint120(c,c.joints.indexOf(matches[0]));if(!j.ok||j.point!==P)throw Error(JSON.stringify(j));
   for(const key of ["My","Mz","Vy","Vz"]){const [lo,hi]=range120(c,key);for(const {f} of c.parts)for(const r of f.samples)if(r[key]<lo.value-1e-7||r[key]>hi.value+1e-7)throw Error("bounds")}
   const s=validate62lCases(model.mesh89.b61,{...model.mesh89.j62,trial:model.system90},model.mesh89.i62,[{name:'G+Q',g:1,q:1}]).results[0];
   const node=model.system90.stations.find(n=>n.id===c.parts[0].f.to);
   return [right.global.map((v,i)=>v-left.global[i]),node.dofs.map(i=>s.result.constraintReaction[i-1])];
  }""",[name,axis,P,d,kind])
  print(delta)
  np.testing.assert_allclose(np.sum(delta,axis=0),[0,0,P,0,0,0],rtol=1e-7,atol=1e-6)
  print(name,'global jump',delta)
 # Simply supported L=5 m, P=10 kN at 2 m. Reactions 6 and 4 kN.
 jump=p.evaluate("""()=>{
  const k=frame48([0,0,0],[200,0,0],30,50,[0,1,0],30000,.2);
  function piece(id,a,b,z,my){
   const L=b-a, F=[0,0,z,0,my,0,0,0,-z,0,-my-z*L,0];
   const extrema={};
   for(const [i,key] of metrics80.entries()){
    const vs=[{x:0,value:-F[i]},{x:L,value:F[i+6]}].sort((a,b)=>a.value-b.value);
    extrema[key]={min:vs[0],max:vs[1]};
   }
   return {id,element:'test',type:'Kiriş',from:a,to:b,start80:[a,0,0],end80:[b,0,0],lengthM:L,
    axes:k.axes,localUniform:[0,0,0],localEndForces:F,extrema,joint120:{reaction:Array(6).fill(0),point:10}};
  }
  const c=chain120([piece('b',2,5,-4,12),piece('a',0,2,6,0)]);
  const j=joint120(c,0),low=range120(c,'My')[0];
  if(!j.ok)throw Error('analytical');
  c.parts[0].f.joint120.point=9;
  if(joint120(c,0).ok)throw Error('unbalanced');
  return [...j.jump,low.distance,low.value]
 }""")
 np.testing.assert_allclose(jump,[0,0,10,0,0,0,2,-12],atol=1e-8)
 b.close()
