from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 p.wait_for_timeout(300)
 print(p.evaluate("""()=>{
 const r=cv.getBoundingClientRect();
 function send(type,id,x,y){cv.dispatchEvent(new PointerEvent(type,{pointerId:id,clientX:x+r.left,clientY:y+r.top,pointerType:'touch',isPrimary:id===2,bubbles:true}))}
 const results=[];
 for(const lost of [false,true]){
  pointers.clear();clearGesture();view='plan';tool='Kiriş';scale=1.483;ox=-1174;oy=-407;
  if(lost){send('pointerdown',1,352.3,199.7);send('lostpointercapture',1,352.3,199.7)}
  send('pointerdown',2,211,247);send('pointermove',2,333,193);send('pointerup',2,333,193);
  results.push({lost,scale,ox,oy,remaining:pointers.size})
 }
 return results
}"""))
 p.evaluate("pointers.clear();clearGesture();tool='Seç';setup();scale=2.96;ox=-1572;oy=-1822")
 p.wait_for_timeout(220)
 print(p.evaluate('[scale,ox,oy,H]'))
 p.evaluate("tool='Kiriş';setup()")
 p.wait_for_timeout(220)
 print(p.evaluate('[scale,ox,oy,H]'))
 assert p.evaluate('scale===2.96&&ox===-1572&&oy===-1822')
 print(p.evaluate("""()=>{
 const r=cv.getBoundingClientRect();
 function send(type,id,x,y){cv.dispatchEvent(new PointerEvent(type,{pointerId:id,clientX:x+r.left,clientY:y+r.top,pointerType:'touch',isPrimary:id===1,bubbles:true}))}
 for(const interruption of ['lostpointercapture','pointercancel','blur','missing']){
  scale=1.483;ox=-1174;oy=-407;view='plan';
  send('pointerdown',2,352,199);
  if(interruption==='blur')window.dispatchEvent(new Event('blur'));
  else if(interruption!=='missing')send(interruption,2,352,199);
  send('pointerdown',1,211,247);send('pointermove',1,333,193);send('pointerup',1,333,193);
  if(pointers.size||scale!==1.483||ox!==-1052||oy!==-461)throw Error(interruption)
 }
 send('pointerdown',1,100,100);send('pointerdown',2,200,100);send('pointermove',2,300,100);
 send('pointerup',2,300,100);send('pointerup',1,100,100);
 if(scale!==2.966||pointers.size)throw Error('pinch');
 view='3d';const a=az;
 send('pointerdown',1,100,100);send('pointermove',1,150,100);send('pointerup',1,150,100);
 if(az===a||scale!==2.966||pointers.size)throw Error('rotation');
 return 'gesture checks passed'
}"""))
