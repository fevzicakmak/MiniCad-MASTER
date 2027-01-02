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
   const m=modal84(reference68a.inputs(),true),r=gravity118(m);
   const soil=foundation133(m,'G+Q',r,()=>true),rows=soil.contacts(),totals=soil.totals(),balances=soil.balances();
   const txt=soilReport133(rows,totals,balances);
   const types=balances[0].types;
   const breakdown=floors171(balances);
   const {G,Q}=m.mesh89.b61.loads.loadVectors;
   const nodes=[...m.system90.stations,...m.system90.shellNodes];
   const all=building172(balances);
   const ref=[G,Q].map(v=>nodes.reduce((s,n)=>s+v[n.dofs[2]-1],0));
   ref.push(ref[0]+ref[1]);
   if(!all.loadsOK||!all.balanceOK||ref.some((v,i)=>Math.abs(v-all.totals[i])>1e-9))throw Error("building");
   if(!summary172(balances).lines.every(l=>txt.includes(l)))throw Error("summary");
   console.log(JSON.stringify([all.totals,all.difference,all.residual]));
   for(const {floor,parts} of breakdown){
    const ids=new Set(types.filter(t=>t.floor===floor).flatMap(t=>t.ids));
    const sums=[G,Q].map(v=>nodes.filter(n=>ids.has(n.element)).reduce((s,n)=>s+v[n.dofs[2]-1],0));
    if(sums.some((s,i)=>Math.abs(s-parts[4][i])>1e-9))throw Error("vector");
   }
   for(const {label,data} of rows171(balances,M.floors)){
    for(const row of data)if(!txt.includes([label,...row].join(" | ")))throw Error("TXT");
   }
   console.log(breakdown.length);
   for(const b of balances)for(const r of b.rows){
    const sum=types.filter(t=>t.floor===r.floor).reduce((s,t)=>s+(b.name==="G"?t.g:t.combined),0);
    if(Math.abs(sum-r.value)>1e-8)throw Error("sum");
   }
   if(!types.every(t=>txt.includes(t.ids.join(", "))))throw Error("id");
   const changed=structuredClone(balances);changed[1].types[0].g++;
   try{soilReport133(rows,totals,changed);return false}catch(e){if(!e.message.includes("dağılımları"))throw e}
   const bad=[...balances].reverse();
   try{soilReport133(rows,totals,bad);return false}catch(e){if(!e.message.includes('uyuşmuyor'))throw e}
   return balances.every(b=>txt.includes(balanceText162(b,M.floors))&&b.ok);
  }""",name)
  assert result
 b.close()
