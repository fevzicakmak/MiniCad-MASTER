from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(has_touch=True)
 p.on("pageerror",lambda e:print('error',str(e)[:200]))
 p.goto('http://127.0.0.1:3000/')
 p.wait_for_selector('#mcLaunch',state='detached')
 print(p.evaluate(open('test.js').read()))
 p.set_default_timeout(2500)
 p.get_by_text('Planda aksa dokun',exact=True).tap()
 p.touchscreen.tap(*p.evaluate('()=>{let r=cv.getBoundingClientRect();return [r.left+ox+500*scale,r.top+oy+200*scale]}'))
 print(p.locator('[data-trim-status]').inner_text())
 p.on('dialog',lambda d:d.accept())
 print(p.locator('[data-axis-trim] button').all_text_contents())
 p.get_by_text('Trim uygula',exact=True).tap()
 assert p.evaluate('F().e[0].w')==20
 p.locator('#undo').tap()
 assert p.evaluate('F().e[0].w')==40
 p.evaluate("selected='s';setup()")
 p.get_by_text('Hizala / Açı',exact=True).tap()
 p.get_by_text('Planda aksa dokun',exact=True).tap()
 p.touchscreen.tap(*p.evaluate('()=>{let r=cv.getBoundingClientRect();return [r.left+ox+300*scale,r.top+oy+300*scale]}'))
 p.get_by_text('Uygula',exact=True).last.tap()
 print(p.evaluate('[F().e[0].rot,pt(F().e[0].a),$("status").textContent]'))
 print(p.evaluate("""()=>{tool='Perde';selected=null;setup();fit();click(...xy([0,420]));click(...xy([1000,420]));return [F().e.map(e=>e.name),$('status').textContent]}"""))
 p.get_by_text('Mesnet kontrolü',exact=True).tap()
 assert 'A ucu' in p.locator('body').inner_text()
 print('OK')
 p.set_viewport_size({'width':390,'height':844})
 print(p.evaluate(open('angled.js').read()))
 p.locator('[data-trim-keep]').select_option('1')
 p.get_by_text('Trim uygula',exact=True).tap()
 print(p.evaluate('rect(F().e[0])'))
 assert p.evaluate('rect(F().e[0]).length')==3
 p.evaluate("view='3d';render();view='form';render()")
 p.locator('#undo').tap()
 assert p.evaluate('rect(F().e[0]).length')==4
 p.set_viewport_size({'width':390,'height':850})
 p.reload()
 p.wait_for_selector('#mcLaunch',state='detached')
 x,y,u,v,s=p.evaluate("""()=>{
 M={x:[0,300,600],y:[0,300,600],floors:[{name:'Zemin',h:300,e:[{type:'Kolon',id:'s',name:'S',a:[1,1],w:40,h:60,grid:5}]}]};
 ensureFloorAxes(M);fi=0;view='plan';tool='Kolon';selected='s';setup();fit();
 const r=cv.getBoundingClientRect();return [r.left+ox+300*scale,r.top+oy+300*scale,r.left+ox+600*scale,r.top+oy+300*scale,scale]}""")
 session=p.context.new_cdp_session(p)
 def touch(t,*pts):
  session.send('Input.dispatchTouchEvent',dict(type='touch'+t,touchPoints=[dict(x=a,y=b,id=i+1) for i,(a,b) in enumerate(pts)]))
 def handles():
  return p.evaluate("""()=>{const r=cv.getBoundingClientRect();return columnHandles(handleColumn()).map(({p})=>[p[0]+r.left,p[1]+r.top])}""")
 center,*corners=handles()
 for corner in corners:
  cx,cy=center
  dx,dy=corner[0]-cx,corner[1]-cy
  touch('Start',corner)
  touch('Move',(cx-dy+1,cy+dx))
  touch('End')
  assert p.evaluate('F().e[0].rot===90&&F().e[0].a[0]===1')
  p.locator('#undo').tap()
  p.evaluate("selected='s';setup();fit()")
  center=handles()[0]
 touch('Start',center)
 touch('Move',(center[0]+p.evaluate('300*scale'),center[1]))
 touch('End')
 assert p.evaluate('F().e[0].a[0]===2')
 center=handles()[0]
 touch('Start',center,(center[0]-30,center[1]))
 assert p.evaluate('!turnState')
 touch('End')
 print('handles passed')
 print(p.evaluate(open('wall-test.js').read()))
 print(p.evaluate(open('corner-test.js').read()))
 p.locator('#jointWarning').tap()
 p.get_by_text('Vazgeç',exact=True).last.tap()
 assert p.evaluate('!F().e[0].cutProfile')
 p.locator('#jointWarning').tap()
 p.get_by_text('Çokgen kolona dönüştür',exact=True).tap()
 assert p.evaluate('!!F().e[0].cutProfile && $("jointWarning").hidden')
 p.locator('#undo').tap()
 assert p.evaluate('!F().e[0].cutProfile && !$("jointWarning").hidden')
 print('joint UI passed')
 p.evaluate("""()=>{M={x:[0,300,600],y:[0,300,600],floors:[{name:'Zemin',h:300,e:[{type:'Kolon',id:'s',name:'S',a:[1,1],w:40,h:60,grid:5}]}]};ensureFloorAxes(M);fi=0;view='plan';tool='Kolon';selected='s';setup();fit();render()}""")
 def tap(name):p.get_by_role('button',name=name,exact=True).last.tap()
 tap('Çokgen kolon')
 tap('L')
 tap('Kesiti uygula')
 assert p.evaluate('rect(F().e[0]).length===6 && Math.abs(signedArea(rect(F().e[0])))===1800')
 tap('Çokgen kolon')
 tap('T')
 tap('Kesiti uygula')
 assert p.evaluate('rect(F().e[0]).length===8')
 tap('Çokgen kolon')
 tap('Altıgen')
 tap('+ Köşe ekle')
 tap('Köşeyi sil')
 tap('Kesiti uygula')
 assert p.evaluate('rect(F().e[0]).length===6')
 tap('Çokgen kolon')
 tap('Dikdörtgen')
 tap('Kesiti uygula')
 assert p.evaluate('!F().e[0].cutProfile')
 assert p.evaluate('()=>{try{sectionDelta([[-1,-1],[1,1],[1,-1],[-1,1]]);return false}catch{return true}}')
 print('profile passed')
 tap('Çokgen kolon')
 tap('+ Köşe ekle')
 p.get_by_label('Y (cm)',exact=True).last.fill('-35')
 tap('Kesiti uygula')
 assert p.evaluate('F().e[0].h===65&&rect(F().e[0]).length===5')
 p.locator('#undo').tap()
 assert p.evaluate('!F().e[0].cutProfile')
 print(p.evaluate("""()=>{
 const e=F().e[0];Object.assign(e,sectionDelta([[-20,-30],[20,-30],[20,0],[0,0],[0,30],[-20,30]]));
 M.y.splice(2,0,315);F().axisKeys.push("y:3");
 const result=miniCadBeamChain.plan(M,{wall:true,floorIndex:0,start:[0,315],end:[600,315],dimensions:{w:25,h:60,wallHeight:300,grid:5},beamGrip:12.5,idFactory:()=>Math.random().toString()});
 if(result.spans.length!==2||result.spans[0][1][0]!==280||result.spans[1][0][0]!==300)throw Error(JSON.stringify(result.spans));
 return 'L section passed'
 }"""))
 p.evaluate("""()=>{
 const e=F().e[0];delete e.cutProfile;e.rot=30;e.w=40;e.h=60;e.grabX=20;e.grabY=30;
 M.oblique=[{nx:-.6,ny:.8,d:60},{nx:-.6,ny:.8,d:100}];F().axisKeys.push('o:0','o:1');
 selected=e.id;setup();editColumnProfile(e)
 }""")
 print(p.locator('[data-profile-axis]').all_text_contents())
 assert p.locator('[data-profile-axis]').count()==3
 assert p.locator('[data-profile-axis="E2"]').count()==0
 p.locator('[data-profile-axis="E1"]').tap()
 tap('Kesiti uygula')
 assert p.evaluate('()=>{let e=F().e[0],q=rect(e)[0];return e.rot===30&&Math.abs(-.6*q[0]+.8*q[1]-60)<1e-6}')
 print('axis projection passed')
 p.evaluate("""()=>{const e=F().e[0];delete e.cutProfile;Object.assign(e,{w:40,h:60,rot:0,grabX:20,grabY:30});editColumnProfile(e)}""")
 box=p.locator('canvas:visible').last.bounding_box()
 def point(px,py):return (box['x']+px*box['width']/640,box['y']+py*box['height']/424)
 touch('Start',point(320-20*280/60,72))
 touch('Move',point(315,72))
 touch('End')
 assert abs(float(p.get_by_label('X (cm)',exact=True).last.input_value()))<1e-6
 print('drag snap passed')
 print(p.evaluate(open('axis-test.js').read()))
 print(p.evaluate("""()=>{
 mgr.hidden=true;fi=0;tool='Kolon';selected=pending=null;view='form';
 M={x:[0,300,600],y:[0,300,600],floors:[{name:'Zemin',h:300,e:[],axisKeys:['x:1']}]};
 ensureFloorAxes(M);setup();fit();
 const count=history.length;
 click(...xy([300,300]));
 if(F().e.length||history.length!==count||$('status').textContent!==columnAxisMessage)throw Error('one axis');
 const col={id:'s',name:'S',type:'Kolon',w:30,h:60,a:[1,1]};
 if(change(()=>{F().axisKeys.push('y:1');F().e.push(col)}))throw Error('generated axis');
 if(columnIntersection([{nx:1,ny:0,d:300},{nx:-1,ny:0,d:-300}],[300,300]))throw Error('coincident');
 F().axisKeys.push('y:1');setup();fit();click(...xy([300,300]));
 if(F().e.length!==1)throw Error('XY intersection '+$('status').textContent);
 F().e=[];selected=null;F().axisKeys=['o:0','o:1'];
 M.oblique=[{nx:0.6,ny:0.8,d:420},{nx:-0.8,ny:0.6,d:-60}];
 setup();fit();click(...xy([300,300]));
 if(F().e.length!==1||F().e[0].a[0]!=='ob')throw Error('oblique intersection');
 return 'column intersection passed'
 }"""))
 print(p.evaluate(open('beam-test.js').read()))
 print(p.evaluate(open('station-test.js').read()))
