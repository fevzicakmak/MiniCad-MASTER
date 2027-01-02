from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for n in [2,3]:
  rows=p.evaluate("""n=>{
   M=validateProject(reference68c.project('W'+n+'-200'));fi=0;
   const raw=reference68a.inputs(),t=wallTrial69(raw);
   wallReport69(t,raw);
   const rows=mixed211(t.a,amBuild()),out=document.createElement("div");
   panel211(out,rows,M.floors);
   if(out.querySelectorAll("[data-balance219]").length!==rows.length||!out.textContent.includes("FX · kN")||!out.textContent.includes("Taşıma farkı"))throw Error("Kat paneli");
   if(out.querySelectorAll("[data-moment218]").length!==rows.length||!out.textContent.includes("MZ · Dengede"))throw Error("Moment paneli");
   if(out.querySelectorAll("details details").length!==rows.length||!out.textContent.includes("583.815 kN"))throw Error("Panel");
   const c=t.a.solutions[0],node=t.a.audit.nodes.find(x=>x.element===rows[0].elements[0].id);
   c.result.constraintReaction[node.dofs[2]-1]+=2;
   if(mixed211(t.a,amBuild())[0].ok)throw Error("2 kN");
   return rows
  }""",n)
  # Six posts, seven beams, two full-height walls and two clear slab panels.
  # Synthetic fixture loads both wall and slab surfaces.
  area=2*4*3+2*3.7**2
  G=25*(6*.4**2*3+7*4*.3*.5+2*4*3*.25+2*3.7**2*.15)+area
  Q=2*area
  cases={'G+Q':G+Q,'1.4G+1.6Q':1.4*G+1.6*Q}
  assert len(rows)==2*(n-1)
  assert {(r['name'],r['floor']) for r in rows}=={(k,i) for k in cases for i in range(1,n)}
  for r in rows:
   local=r["local"]
   assert local["ok"] and len(local["forces"])==3
   assert abs(local["origin"][2]-(3.2+3*(r["floor"]-1)))<1e-7
   print("error",max(abs(m["residual"]) for m in local["forces"]),max(abs(m["residual"]) for m in local["moments"]),max(m["shiftError"] for m in local["moments"]))
   expected=(n-r['floor'])*cases[r['name']]
   assert r['ok'] and len(r['elements'])==17*(n-r['floor'])
   for v in [r['demand'],r['net'],sum(x['value'] for x in r['elements'])]:
    assert abs(expected-v)<1e-7
   print(n,r['name'],r['floor'],expected,abs(expected-r['net']))
