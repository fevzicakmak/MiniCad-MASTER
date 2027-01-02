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
   const soil=foundation133(m,'G+Q',r,()=>true),rows=soil.contacts(),totals=soil.totals(),balances=soil.balances();
   const txt=soilReport133(rows,totals,balances);
   const types=balances[0].types;
   for(const t of types)for(const [i,k] of ['g','combined'].entries()){
    const max=Math.max(...t.members.map(x=>Math.abs(x[k])));
    const hits=t.members.filter(x=>Math.abs(x[k])===max);
    const p=peaks167(t)[i];
    if(p.member!==hits[0]||p.count!==hits.length||p.value!==hits[0][k]||!txt.includes(line167(t,p,M.floors)))throw Error("peak");
   }
   const {G,Q}=m.mesh89.b61.loads.loadVectors;
   const nodes=[...m.system90.stations,...m.system90.shellNodes];
   const members=types.flatMap(t=>t.members);
   if(members.length!==new Set(nodes.map(n=>n.element)).size)throw Error("count");
   for(const item of members){
    const dofs=nodes.filter(n=>n.element===item.id).map(n=>n.dofs[2]-1);
    const g=dofs.reduce((a,i)=>a+G[i],0),q=dofs.reduce((a,i)=>a+Q[i],0);
    if(!dofs.length||Math.abs(g-item.g)>1e-9||Math.abs(q-item.q)>1e-9||
       !txt.includes(memberCells164(item).join(" · ")))throw Error("member");
   }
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
