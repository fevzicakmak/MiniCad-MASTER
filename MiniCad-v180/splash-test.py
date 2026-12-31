from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 for w,h in [(390,699),(1280,800),(320,560)]:
  p=b.new_page(viewport={'width':w,'height':h},has_touch=True)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:3000/')
  p.wait_for_function('document.querySelector("#mcLaunch img")?.naturalWidth===512',timeout=2500)
  assert p.evaluate('document.querySelector("#mcLaunch img").naturalWidth===512')
  p.screenshot(path='/tmp/start%d.png'%w)
  if w==320:p.touchscreen.tap(80,80)
  p.wait_for_selector('#mcLaunch',state='detached',timeout=1800)
  print(w,p.evaluate('[document.title,document.body.scrollWidth,document.querySelector("header").offsetHeight]'),errors)
  assert not errors
  p.close()
