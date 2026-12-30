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
   const soil=foundation133(m,'G+Q',r,()=>true);
   const groups=floors156(amBuild().elements,r.frames);
   let count=0;
   for(const group of groups){
    const ref=group.beams.map(b=>summary152(b.parts[0],soil.peaks).data);
    const file=report157(group,soil.peaks);
    const all=group.beams.map(b=>rows152(b.parts[0],soil.peaks));
    const actual=file.text.split("\\n").filter(s=>s.includes(" · Parça "));
    if(actual.length!==16)throw Error('count '+actual.length);
    for(let i=0;i<16;i++){
     const col=all.map(rows=>rows[i]);
     const value=Math[i%4<2?'min':'max'](...col.map(p=>p.value));
     const j=col.findIndex(p=>p.value===value);
     const [key,side,load,v,u,d,id]=ref[j][i],b=group.beams[j];
     if(actual[i]!==[key,side,load,v+' '+u,b.name+' ('+b.element+')',d+' m','Parça '+id].join(' · '))throw Error(actual[i]);
    }
    const lines=file.text.split("\\n").filter(s=>s.includes(" | " )&&!s.startsWith("Yerel"));
    if(JSON.stringify(lines)!==JSON.stringify(ref.flat().map(r=>r.join(" | "))))throw Error("TXT");
    for(const key of ['My','Mz','Vy','Vz'])for(const side of ['min','max']){
     floorRows156(group,key,side,soil.peaks).forEach(({records,error},i)=>{
      if(error)throw Error(error);
      for(const p of records){
       if(!ref[i].some(row=>JSON.stringify(row)===JSON.stringify(p.cells)))throw Error('mismatch');
       count++;
      }
     });
    }
   }
   return [count,groups.length,new Set(r.frames.filter(f=>f.type==='Kiriş').map(f=>f.element)).size]
  }""",name)
  print(name,result)
  assert result[0]==16*result[2]>0
 b.close()
