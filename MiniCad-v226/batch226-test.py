from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 cases=p.evaluate("""async()=>{
  const m=reference68a.project('L1');
  const upper=JSON.parse(JSON.stringify(m.floors[0]).replaceAll('L1-0-','L1-1-'));
  upper.name='Üst';upper.ground=false;upper.e=upper.e.filter(e=>e.type!=='Temel');
  m.floors.push(upper);
  const roof=reference68a.project('R3').floors[2];
  m.floors.push(roof);
  M=validateProject(m);fi=0;
  const r=static181(reference68a.inputs(),()=>true);
  const loads=[2,5],offset=.25;
  const all=await solve226(r,offset,loads,()=>true,()=>{});
  const singles=['+X','+Y','−X','−Y'].map((d,i)=>[d,r.lateral220(i%2,offset,loads,i<2?1:-1)]);
  return [all,Object.fromEntries(singles)];
 }""")
 summary,singles=cases
 assert len(summary)==2 and len(singles)==4
 errors=[]
 for i,row in enumerate(summary):
  assert len(row['components'])==5
  for j,c in enumerate(row['components']):
   ref={}
   for d,series in singles.items():
    r=series[i]
    ref[d]=(r['forces'][:2]+r['moments'])[j]['reaction']
   assert len(c['values'])==4
   errors.extend(abs(v['value']-ref[v['direction']]) for v in c['values'])
   assert c['min']['value']==min(ref.values()) and c['max']['value']==max(ref.values())
   assert {v['direction'] for v in c['critical']}=={d for d,x in ref.items() if max(map(abs,ref.values()))-abs(x)<=1e-6}
 print(len(errors),max(errors))
 assert max(errors)<1e-6
