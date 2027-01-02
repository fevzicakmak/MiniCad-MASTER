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
   const r=static181(reference68a.inputs(),()=>true);
   return [r.spans,r.text]
  }""",name)
  beams,text=result
  print(name,len(beams))
  assert len(beams)==(4 if name=='R1' else 8)
  for beam in beams:
   assert not beam.get('error'),beam.get('error')
   assert beam['text'] in text and len(beam['lines'])==16
   for row in beam['lines']:
    key,side,load,v,*_=row['cells']
    values=dict((part.split()[0],float(part.split()[1])) for part in row['detail'].split(' · '))
    assert len(values)==6 and abs(values[key]-float(v))<.0001
  for floor in set(b['floor'] for b in beams):
   for key in ['My','Mz','Vy','Vz']:
    for side in ['min','max']:
     winners=[]
     for load in ['G','G+Q']:
      choices=[(b,r) for b in beams if b['floor']==floor for r in b['lines'] if [r['peak'][k] for k in ['key','side','name']]==[key,side,load]]
      beam,row=(min if side=='min' else max)(choices,key=lambda x:x[1]['peak']['value'])
      assert any(s.startswith(str(floor+1)+' · ') and s.endswith(' | '.join([str(beam['element']),*row['cells']])) for s in text.splitlines())
      winners.append((beam,row))
     rows=[s for s in text.splitlines() if s.startswith(str(floor+1)+' · ') and ' · '+key+' '+side+' · ' in s]
     assert len(rows)==1,rows
     for load,(winner,winrow) in zip(["G","G+Q"],winners):
      extreme=winrow["peak"]["value"]
      expected=[b["element"] for b in beams if b["floor"]==floor for r in b["lines"] if [r["peak"][k] for k in ["key","side","name"]]==[key,side,load] and 0<abs(r["peak"]["value"]-extreme)<=1e-12*max(1,abs(extreme))]
      assert rows[0].count("≈ "+load+" ")==len(expected)
      for element in expected: assert "(#"+str(element)+")" in rows[0]
      if name=="R1" and key=="Vz" and side=="max" and load=="G":
       assert len(expected)==3 and abs(extreme-7.5)<1e-10
     for beam,row in winners:
      assert f"(#{beam['element']}) "+' '.join(row['cells'][3:5])+' @ '+row['cells'][5]+' m' in rows[0]
 b.close()
