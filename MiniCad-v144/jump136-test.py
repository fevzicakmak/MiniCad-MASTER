from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 for name in ['R1']:
  runs=p.evaluate("""name=>{
   M=validateProject(reference68a.project(name));fi=0;
   const raw=reference68a.inputs();raw.elements.find(t=>t.label.includes(' / K')).q=500;const model=modal84(raw,true);
   const res=gravity118(model,{name:'G',g:1,q:0});
   const rows=foundation133(model,'G',res,()=>true).contacts();
   const host=document.createElement('div');
   soilMap134(host,rows,model.mesh89.d61.foundations,()=>true);
   const mode=host.querySelector("select");
   for(const [i,key] of [[1,"g"],[2,"q"]]){
    mode.selectedIndex=i;mode.onchange();
    const nodes=host.querySelectorAll("[data-kpa]");
    const expected=rows.filter(r=>r[key].pressureKPa===Math.max(...rows.map(t=>t[key].pressureKPa)));
    const marks=[...host.querySelectorAll("[data-peak]")];
    if(!marks.length||!expected.every(r=>marks.some(m=>+m.dataset.peak===r.dof)))throw Error("peak");
    host.querySelectorAll("button")[1].click();
    if(!marks.some(m=>m.dataset.peak===host.querySelectorAll("select")[1].value))throw Error("jump");
    if(nodes.length!==85)throw Error("count");
    for(const n of nodes){
     const r=rows.find(t=>t.dof===+n.dataset.dof)[key];
     if(+n.dataset.kpa!==r.reactionKN/r.area)throw Error("pressure");
    }
   }
   if(Array.from(host.querySelectorAll('circle[data-kpa]')).filter(n=>+n.dataset.kpa===0).length!==39)throw Error("open");
   const dots=[...host.querySelectorAll('circle[data-kind=opened]')];
   host.querySelector("button").click();
   const list=host.querySelector('select[aria-label="Temas düğümü"]');
   if(list.options.length!==39)throw Error("filter");
   list.selectedIndex=38;list.onchange();
   const row=rows.find(r=>r.dof===+list.value);
   const text=host.querySelector("[aria-live]").textContent;
   if(!text.includes(Number(row.deltaKN.toPrecision(6))+" kN")||!text.includes("Açılan"))throw Error("detail");
   return [host.querySelectorAll('polygon').length,dots.map(d=>+d.dataset.dof),rows.filter(r=>r.q.state==='OPEN'&&r.g.state==='COMPRESSION').map(r=>r.dof)];
  }""",name)
  assert runs[0]==1 and runs[1]==runs[2] and len(runs[1])==39,runs
 b.close()
