from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 print(p.evaluate("""()=>{
 const points=[[0,0,2],[4,0,4/3],[4,2,2],[0,1,2/3]].map(([x,y,area],i)=>({x,y,area,id:i,gap:i===1||i===3}));
 const [a,b,c,d]=points,faces=[[a,b,c],[d,c,a]];
 window.z71={points,faces};
 const r=tributary71(points,faces);
 if(Math.abs(r.total-6)>1e-9||r.open!==2)throw Error('area');
 b.area+=.1;d.area-=.1;
 let rejected=false;
 try{tributary71(points,faces)}catch{rejected=true}
 b.area-=.1;d.area+=.1;
 if(!rejected)throw Error('tamper');
 return r
 }"""))
 print(p.evaluate("""()=>{
 const {points,faces}=z71;
 const r=zones71(points,faces);
 if(r.zones.length!==2||r.zones[0].nodes[0].id!==1)throw Error('split');
 points[0].gap=true;
 if(zones71(points,faces).zones.length!==1)throw Error('merge');
 points.forEach(n=>n.gap=false);
 if(zones71(points,faces).open!==0)throw Error('full');
 return 'zones OK'
 }"""))
