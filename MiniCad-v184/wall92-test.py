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
 assert p.evaluate("""()=>{
  const n=(id,x,y,z)=>({element:'w',xyzM:[x,y,z],dofs:[id,id+1,id+2]});
  const nodes=[n(1,1,2,3),n(4,4,6,3),n(7,4,6,6),n(10,1,2,6)];
  const d61={elements:[{key:'w',type:'Perde',z:[300,600]}],surfaces:[{element:'w',kind:'wall-midplane',ring:nodes.map(n=>n.xyzM.map(v=>100*v))}]};
  const pairs=a=>wallEnds92({mesh89:{d61},system90:{shellNodes:a}});
  for(const a of [nodes.slice(1),[...nodes,nodes[0]]]){
   let rejected=false;try{pairs(a)}catch{rejected=true}
   if(!rejected)return false;
  }
  return pairs([...nodes].reverse()).map(p=>p.hi.dofs[0]).join()==='10,7';
 }""")
 for floors in [1,2]:
  info=p.evaluate("""async count=>{
   M=validateProject(reference68a.project('W2'));fi=0;M.floors.length=count;
   const raw=reference68a.inputs(),model=count===2?wall91(raw):modal84(raw);
   window.test68={raw};
   const reply=await search85(model,()=>true,()=>{}),r=horizontal86(model,reply,inputs86('1','0.5','ZA'));
   const pairs=model.mesh89.d61.surfaces.filter(s=>s.kind==='wall-midplane').flatMap(s=>[[0,3],[1,2]].map(([l,h],i)=>{
    const node=j=>model.system90.shellNodes.find(n=>n.element===s.element&&n.xyzM.every((x,k)=>Math.abs(x-s.ring[j][k]/100)<1e-6));
    return [s.element,'AB'[i],node(l).dofs,node(h).dofs,(s.ring[h][2]-s.ring[l][2])/100]
   }));
   return [0,1].map(i=>[wallDrift92(model,reply,r,i,{R:4,D:2,I:1}),pairs,r.correlation,reply.result.modes.map(m=>[m.periodS,m.participation[i],m.fullVector])]);
  }""",floors)
  for i,(rows,pairs,rho,modes) in enumerate(info):
   assert pairs and len(rows)==len(pairs)
   for key,end,lo,hi,h in pairs:
    row=next(a for a in rows if a['key']==key and a['end']==end)
    v=np.array([(u[hi[i]-1]-u[lo[i]-1])*g*9.80665*min(.8,.4/t)*(t/(2*np.pi))**2/min(4,2+4*t) for t,g,u in modes])
    d=np.sqrt(v@rho@v)
    np.testing.assert_allclose([row['mm'],row['ratio']],[1000*d,d/h],rtol=1e-6,atol=1e-10)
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
 p.get_by_text('Modal analiz · Katlar arası perde deneyi').tap()
 p.get_by_label('Titreşim modu').select_option('4')
 assert 'X ve Y için %95 hedefine ulaşıldı.' in p.locator('#manager').inner_text()
 p.get_by_text('Animasyonu durdur').tap()
 p.get_by_text('Yatay elastik spektrum · CQC / SRSS').tap()
 p.get_by_label('Ss',exact=True).fill('1')
 p.get_by_label('S1',exact=True).fill('0,5')
 p.get_by_label('Zemin sınıfı',exact=True).select_option('ZA')
 p.get_by_text('Spektrumu hesapla').tap()
 p.get_by_text('Azaltılmış spektrum ve taban',exact=False).first.tap()
 for label,v in [('Davranış katsayısı R','4'),('Dayanım fazlalığı D','2'),('Önem katsayısı I','1')]:
  p.get_by_label(label,exact=True).fill(v)
 p.get_by_text('Azaltılmış spektrumu hesapla').tap()
 for i in range(2):
  if i:
   p.get_by_label('Deprem yönü',exact=True).select_option('Y')
   p.get_by_text('Azaltılmış spektrumu hesapla').tap()
  body=p.locator('#manager').inner_text()
  assert 'XY'[i]+' · Perde uçlarında göreli öteleme' in body
  groups=p.locator('#manager details').filter(has=p.locator('summary').filter(has_text='ucu ·')).all()
  groups=[g for g in groups if 'ucu ·' in g.locator(':scope > summary').first.inner_text()]
  assert len(groups)==2
  for group in groups:
   group.locator(':scope > summary').tap()
   assert all(s in group.inner_text() for s in ['A ucu','B ucu',' m · Y '])
  for row in info[i][0]:
   assert '%.4f mm'%row['mm'] in p.locator('#manager').inner_text()
 p.get_by_label('Önem katsayısı I',exact=True).fill('1,2')
 assert 'Perde uçlarında göreli öteleme' not in p.locator('#manager').inner_text()
