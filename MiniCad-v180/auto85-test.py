from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 p.set_default_timeout(30000)
 for model in ['R1','R2']:
  result=p.evaluate("""async name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs(),model=modal84(raw);
   window.test68={raw};
   const reply=await new Promise(done=>modes63fAuto(model.d,.95,[0,1],done));
   const {shape,quality}=assess85(model,reply);
   for(const bad of [{...reply,error:'failed'},{...reply,complete:!reply.complete},{...reply,history:[{requested:3}]}]){
    let rejected=false;try{assess85(model,bad)}catch{rejected=true}
    if(!rejected)throw Error('invalid accepted')
   }
   return [shape.modes.length,quality.passed,reply.result.cumulativeRatio]
  }""",model)
  print(model,result)
  assert result[1]==(min(result[2][:2])>=.95)
 for nodes,expected in [(3,8),(6,16),(10,16)]:
  data=p.evaluate("""async nodes=>{
   const n=3*nodes,a=Array.from({length:n},(_,i)=>i);
   const d={fullDofs:n,reducedDofs:n,fullMassDiagonal:a.map(()=>1),translationAxes:a.map(i=>i%3),
    K:a.map(i=>[i+1,i+1,(i+1)**2]),M:a.map(i=>[i+1,i+1,1]),T:a.map(i=>[[i,1]]),
    realDesignAllowed:false,dynamicDesignAllowed:false};
   const g={nodes:Array.from({length:nodes},(_,i)=>({xyz:[i,0,0],dofs:[3*i+1,3*i+2,3*i+3]})),edges:[]};
   const steps=[],reply=await search85({d,g},()=>true,n=>steps.push(n));
   return [steps,reply.complete,reply.result.cumulativeRatio]
  }""",nodes)
  print(nodes,data)
  assert data[0][-1]==expected and data[1]==(nodes==3)
  np.testing.assert_allclose(data[2],[(expected+2-i)//3/nodes for i in range(3)],atol=1e-6)
 p.locator('#analysisMenu').tap()
 p.locator('#base68').tap()
 p.evaluate("""()=>{
 const {raw}=test68;
 const m=raw.elements[0],f=raw.foundations[0];
 const vals=['sentetik',30000,.2,25,f.ks,f.kx,f.ky,raw.psi,raw.h,...raw.elements.flatMap(e=>[e.g,e.q])];
 const fields=document.querySelectorAll('#manager input');
 vals.forEach((x,i)=>fields[i].value=x);
 fields[vals.length].checked=true;
 }""")
 p.get_by_text('Modal analiz · Otomatik').tap()
 p.get_by_label('Titreşim modu').select_option('4')
 assert 'X ve Y için %95 hedefine ulaşıldı.' in p.locator('#manager').inner_text()
 p.get_by_text('Animasyonu durdur').tap()
 p.get_by_label('Ortak E (MPa)').fill('29000')
 assert 'Doğal titreşim' not in p.locator('#manager').inner_text()
