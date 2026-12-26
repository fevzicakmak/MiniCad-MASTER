from playwright.sync_api import sync_playwright
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 print(p.evaluate("""async()=>{
 const m={x:[0,500],y:[0,420],oblique:[{nx:.6,ny:.8,d:300}],floors:[{name:'Zemin',h:300,e:[{name:'P1',type:'Perde',a:['station','o',0,30],b:['ob','x',0,'o',0]},{name:'K1',type:'Kiriş',a:[0,0],b:['station','y',0,435]}]}]};
 const report=await checkNodeTransfer(m);
 if(report.count!==4||report.stations!==2)throw Error('count');
 return report;
 }"""))
 if len(sys.argv)>1:
  print(p.evaluate("""async m=>{M=m;fi=0;ensureFloorAxes(M);M=reducedGrid(M,cleanupStations(M));return await checkNodeTransfer(M)}""",json.load(open(sys.argv[1]))))
 else:p.evaluate("F().e.push({name:'K1',type:'Kiriş',a:[0,0],b:[1,0],w:30,h:60})")
 p.locator('#analysisMenu').tap()
 p.locator('#geometryCheck').tap()
 p.get_by_text('Koordinatlar eşleşti').wait_for()
 print(p.locator('#manager').inner_text()[:150])
