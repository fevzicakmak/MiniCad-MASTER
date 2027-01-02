from playwright.sync_api import sync_playwright
import numpy as np
import json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(viewport={'width':390,'height':699},has_touch=True)
 p.set_default_timeout(5000)
 p.goto('http://127.0.0.1:3000')
 p.wait_for_selector('#mcLaunch',state='detached')
 p.evaluate("""()=>{
 const host=make('div',undefined,document.body);host.id='demo136';
 const rows=[1,2,3].map(dof=>{
  const g={element:'RT',x:dof,y:0,state:'COMPRESSION',area:1,reactionKN:5,pressureKPa:5,downM:.001};
  return {dof,g,q:{...g,state:'OPEN',reactionKN:0,pressureKPa:0,downM:0},change:'opened',deltaKN:-5};
 });
 soilMap134(host,rows,[],()=>true);
 }""")
 box=p.locator('#demo136')
 mode=box.get_by_label('Temel görünümü')
 mode.select_option(index=1)
 assert box.locator('[data-peak]').count()==3
 for i in ['2','3','1']:
  box.get_by_text('Sonraki maksimum').evaluate('b=>b.click()')
  assert box.get_by_label('Temas düğümü').input_value()==i
 mode.select_option(index=2)
 assert box.locator('[data-peak]').count()==0
 assert 'Pozitif basınç yok' in box.inner_text()
 b.close()
