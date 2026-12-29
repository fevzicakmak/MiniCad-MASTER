from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 print(p.evaluate("""async()=>{
 const eq=(x,y)=>{if(!(Math.abs(x-y)<1e-6))throw Error([x,y].join(' != '))};
 const section=section18([[[[0,0],[40,0],[40,60],[0,60]]]]);
 eq(section.A,2400);eq(section.Ix,720000);eq(section.Iy,320000);eq(section.Ixy,0);
 const tri=section18([[[[0,0],[30,0],[0,60]]]]);
 eq(tri.A,900);eq(tri.x,10);eq(tri.y,20);eq(tri.Ixy,-45000);
 const support=(x,y)=>({pieces:[[[[x-10,y-10],[x+10,y-10],[x+10,y+10],[x-10,y+10]]]]});
 const supports=[support(0,0),support(400,0),support(0,400),support(400,400)];
 const data={supports,E:30000,H:300,x:200,y:200,P:400};
 const r=await run18(data);
 for(const q of r.rows){eq(q.N,100);eq(q.mm,.25)}
 const t=await run18({...data,x:100,y:100,supports:supports.slice(0,3)});
 eq(t.rows[0].N,200);eq(t.rows[1].N,100);eq(t.rows[2].N,100);
 try{await run18({...data,supports:[support(0,0),support(200,0),support(400,0)]});throw Error('singular accepted')}catch(e){if(!e.message.includes('kararsız'))throw e}
 return 'analytical tests passed'
 }"""))
 if len(sys.argv)>1:
  p.evaluate("""m=>{M=m;fi=0;ensureFloorAxes(M);M=reducedGrid(M,cleanupStations(M));setup();fit()}""",json.load(open(sys.argv[1])))
 else:
  p.evaluate("""()=>{F().e=[[0,0],[1,0],[0,1],[1,1]].map((a,i)=>({type:'Kolon',a,id:'s'+i,name:'S'+i,w:40,h:60,rot:0,cutProfile:[[0,0],[1,0],[1,.5],[.5,.5],[.5,1],[0,1]]}));setup();fit()}""")
 p.locator('#analysisMenu').tap()
 p.locator('#axial18').tap()
 p.get_by_text('Örnek değerleri doldur').tap()
 p.get_by_text('Yükü dağıt').tap()
 p.wait_for_timeout(700)
 print(p.locator('#manager').inner_text()[:950])
 assert p.locator('#manager td').count()>0
 p.locator('#manager input').nth(1).fill('200')
 assert p.locator('#manager td').count()==0
