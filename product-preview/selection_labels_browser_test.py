"""Real mobile canvas acceptance of selection and readable slab/radye labels."""
from pathlib import Path
import os
import shutil
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
FIXTURE="""()=>{
 M=validateProject({title:'Etiket sentetik',x:[0,400,800,1200],y:[0,300,600,900],floors:[
 {name:'Alt',h:300,ground:true,e:[
  {id:'r',name:'RT1',type:'Temel',kind:'radye',a:[0,0],nodes:[[0,0],[2,0],[2,2],[0,2]],w:1,h:1,thickness:60},
  {id:'d',name:'D1',type:'Döşeme',a:[0,0],b:[2,2],w:1,h:15,kot:0,openings:[{id:'h1',name:'B1',p:[[150,150],[250,150],[250,250],[150,250]]}]},
  {id:'c',name:'S1',type:'Kolon',a:[1,1],w:50,h:50,anchor:4,rot:0},
  {id:'k',name:'K1',type:'Kiriş',a:[0,0],b:[2,0],w:30,h:55,beamGrip:15}]},
 {name:'Üst',h:300,e:[{id:'other',name:'S2',type:'Kolon',a:[3,3],w:40,h:40,anchor:4,rot:0}]}
 ]});activeId=null;fi=0;tool='Seç';view='form';selected=null;pending=null;setup();fit()
}"""
RECORD="""()=>{
 const labels=[],strokes=[],old=ctx.fillText,stroke=ctx.stroke;
 ctx.fillText=function(t,x,y,...p){labels.push([t,x,y]);return old.call(this,t,x,y,...p)};
 ctx.stroke=function(...a){strokes.push([this.strokeStyle,this.lineWidth]);return stroke.apply(this,a)};
 try{render()}finally{ctx.fillText=old;ctx.stroke=stroke}
 return {labels,strokes,w:W,h:H,selected};
}"""
def settle(page):
    page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
def pick(page,x,y):
    page.locator('#tools').get_by_role('button',name='Seç',exact=True).click()
    settle(page);page.locator('#fit').click();settle(page)
    p=page.evaluate("q=>{let p=xy(q);return {x:p[0],y:p[1]}}",[x,y])
    page.locator('#c').click(position=p);settle(page)
def main():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1200,'height':850},has_touch=True)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.evaluate("""()=>Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}})""")
        page.set_content((ROOT/'product-preview/index.html').read_text());page.evaluate(FIXTURE);settle(page)
        state=page.evaluate(RECORD);labels=[p[0] for p in state['labels']]
        for t in ['D1','h=15 cm','RT1','Radye · h=60 cm']: assert t in labels,state
        assert 'S2' not in labels
        pick(page,550,450)
        expect(page.locator('#propertyTitle')).to_contain_text('Seçili: Döşeme · D1')
        state=page.evaluate(RECORD);assert ['#10222e',6] in state['strokes'] and ['#75ffdb',3] in state['strokes']
        page.locator('#views [data-view="plan"]').click();settle(page)
        assert page.evaluate("()=>selected") is None
        pick(page,400,300);expect(page.locator('#propertyTitle')).to_contain_text('Seçili: Kolon · S1')
        state=page.evaluate(RECORD);assert ['#75ffdb',3] in state['strokes']
        page.set_viewport_size({'width':390,'height':844});settle(page)
        page.locator('#fit').click();settle(page)
        state=page.evaluate(RECORD);assert ['#75ffdb',3] in state['strokes']
        assert not errors,errors
        browser.close()
        print('Canvas selection/hidden reset and area tags (wide/mobile): accepted')
if __name__=='__main__':main()
