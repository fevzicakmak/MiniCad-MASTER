from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 def solve(side,h):
  return p.evaluate("""([side,h])=>{
   const m=reference68a.project('W2');
   m.x[2]=side?450:350;
   for(const f of m.floors){
    const [l,r]=f.e.filter(e=>e.type==='Perde');
    l.a=[1,1];l.b=[1,2];r.a=[3,2];r.b=[3,1];
   }
   M=validateProject(m);fi=0;
   const ids=amBuild().elements.filter(e=>e.type==='Döşeme'&&e.floor===1).map(e=>e.key);
   return [0,1].map(q=>{
    const raw=reference68a.inputs();raw.h=h;
    raw.elements.find(e=>e.key===ids[side]).q+=q;
    const t=wallTrial69(raw,true);
    wallReport69(t,raw);
    return mixed211(t.a,amBuild());
   });
  }""",[side,h])
 def extract(rows):
  result={}
  for r in rows:
   assert r['ok']
   result[r['name']]={e['name']:e['value'] for g in r['boundary']['groups'] for e in g['elements'] if e['floor']==1}
  assert set(result)=={'G+Q','1.4G+1.6Q'}
  return result
 for h in [200,150]:
  increments=[]
  for side in [0,1]:
   pair=solve(side,h)
   for low,high in zip(*pair):
    F=3.2*3.7*{"G+Q":1,"1.4G+1.6Q":1.6}[low["name"]]
    assert len(low["moments"])==len(high["moments"])==3
    for x,y,m in zip(low["moments"],high["moments"],[-2*F,(6.25 if side else 1.75)*F,0]):
     error=max(abs(y["load"]-x["load"]-m),abs(y["reaction"]-x["reaction"]+m))
     print(h,side,x["axis"],error,flush=True)
     assert x["ok"] and y["ok"] and error<1e-6,(x,y)
   base,loaded=map(extract,pair)
   inc={}
   for name,coef in [('G+Q',1),('1.4G+1.6Q',1.6)]:
    values={id:v-base[name][id] for id,v in loaded[name].items()}
    print(h,side,name,values,flush=True)
    assert abs(sum(values.values())-3.2*3.7*coef)<1e-7
    inc[name]=values
   increments.append(inc)
  for name,x in increments[0].items():
   for i,j in [('S2','S2'),('S3','S3'),('P14','P15'),('P15','P14')]:
    y=increments[1][name][j]
    assert abs(x[i]-y)<=1e-6*max(abs(x[i]),abs(y))
