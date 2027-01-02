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
  const ids=amBuild().elements.filter(e=>e.type==='Döşeme'&&e.floor===1).map(e=>e.key);
  if(ids.length!==2)throw Error('Döşeme kapsamı');
  return [0,1].map(q=>{
   const raw=reference68a.inputs();raw.h=h;
   for(const e of raw.elements)if(ids.includes(e.key))e.q+=q;
   const t=wallTrial69(raw,true);
   wallReport69(t,raw);
   const rows=mixed211(t.a,amBuild());
   const out=document.createElement("div");panel211(out,rows,M.floors);
   return rows;
  });
  }""",h)
  assert len(rows[0])==len(rows[1])==2
  def forces(r):
   assert r['ok']
   return {e['id']:(e['type'],e['value']) for g in r['boundary']['groups'] for e in g['elements'] if e['floor']==1}
  for a,c in zip(*rows):
   expected=2*3.7**2*{'G+Q':1,'1.4G+1.6Q':1.6}[a['name']]
   assert a['name']==c['name'] and abs(c['demand']-a['demand']-expected)<1e-7
   x,y=forces(a),forces(c)
   assert x.keys()==y.keys() and len(x)==4
   delta={k:y[k][1]-v for k,(kind,v) in x.items()}
   assert abs(sum(delta.values())-expected)<1e-7
   print(h,a["name"],expected,delta,flush=True)
   for kind in ['Kolon','Perde']:
    l,r=[delta[k] for k,(t,v) in x.items() if t==kind]
    assert min(l,r)>0
    if abs(l-r)>1e-6*max(l,r): failures.append((h,a["name"],kind,abs(l-r)))
   assert all(w['slabs'] for w in a['links'])
  assert not p.evaluate('cap214Enabled')
 print("Symmetry exceptions",failures)
 assert not failures, failures
